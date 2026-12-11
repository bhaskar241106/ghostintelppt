export type AuthClassification =
  | "OPEN"
  | "ENHANCED_OPEN"
  | "PROTECTED"
  | "UNKNOWN";

export interface ClassificationResult {
  classification: AuthClassification;
  reason: string;
  deprecatedCrypto: boolean;
  deprecatedCryptoDetails: string | null;
}

/**
 * Conservative Wi-Fi authentication classifier matching ghostesp/Ghost:
 * - [ESS] alone is UNKNOWN (never automatically OPEN).
 * - OWE (without conflicting protected markers) -> ENHANCED_OPEN.
 * - Explicit WPA/WPA2/WPA3/RSN/SAE/PSK/EAP/WEP/FT/SUITEB/CCMP/TKIP -> PROTECTED.
 * - Explicit OPEN/OPN/NONE/UNENCRYPTED -> OPEN.
 * - Blank, malformed, ambiguous, or unrecognized -> UNKNOWN.
 */
export function classifyAuthMode(
  rawAuthMode: string | null | undefined
): ClassificationResult {
  const raw = (rawAuthMode ?? "").trim();
  if (!raw) {
    return {
      classification: "UNKNOWN",
      reason:
        "AuthMode field is blank; passive telemetry lacks authentication evidence.",
      deprecatedCrypto: false,
      deprecatedCryptoDetails: null,
    };
  }

  const upper = raw.toUpperCase();
  const bracketTokens = Array.from(upper.matchAll(/\[([^\]]+)\]/g)).map((m) =>
    m[1].trim()
  );
  const flatTokens = upper
    .replace(/\[|\]/g, " ")
    .split(/[\s,;/|+_-]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const allTokens = new Set([...bracketTokens, ...flatTokens]);

  const hasWep = allTokens.has("WEP");
  const hasWpa1Only =
    (allTokens.has("WPA") || bracketTokens.some((t) => /^WPA-/.test(t))) &&
    !allTokens.has("WPA2") &&
    !allTokens.has("WPA3") &&
    !allTokens.has("RSN") &&
    !allTokens.has("SAE");

  const deprecatedCrypto = hasWep || hasWpa1Only;
  const deprecatedCryptoDetails = hasWep
    ? "WEP (deprecated, cryptographically broken)"
    : hasWpa1Only
    ? "WPA1/TKIP-era configuration (deprecated)"
    : null;

  const protectedMarkers = [
    "WPA3",
    "WPA2",
    "WPA",
    "RSN",
    "SAE",
    "PSK",
    "EAP",
    "WEP",
    "FT",
    "SUITEB",
    "CCMP",
    "TKIP",
  ];
  const matchedProtected = protectedMarkers.filter(
    (marker) =>
      allTokens.has(marker) || bracketTokens.some((bt) => bt.includes(marker))
  );

  const hasOwe =
    allTokens.has("OWE") || bracketTokens.some((bt) => bt.includes("OWE"));

  if (hasOwe && matchedProtected.length === 0) {
    return {
      classification: "ENHANCED_OPEN",
      reason: `Opportunistic Wireless Encryption (OWE) detected in "${raw}".`,
      deprecatedCrypto: false,
      deprecatedCryptoDetails: null,
    };
  }

  if (matchedProtected.length > 0) {
    return {
      classification: "PROTECTED",
      reason: `Explicit protection indicators (${matchedProtected.join(", ")}) in "${raw}".`,
      deprecatedCrypto,
      deprecatedCryptoDetails,
    };
  }

  const openMarkers = ["OPEN", "OPN", "NONE", "UNENCRYPTED"];
  const matchedOpen = openMarkers.filter((m) => allTokens.has(m));
  if (matchedOpen.length > 0) {
    return {
      classification: "OPEN",
      reason: `Explicit unauthenticated indicator (${matchedOpen.join(", ")}) in "${raw}".`,
      deprecatedCrypto: false,
      deprecatedCryptoDetails: null,
    };
  }

  const capabilityOnly = ["ESS", "IBSS", "WPS", "BLE", "BT"];
  const onlyCapabilities =
    bracketTokens.length > 0 &&
    bracketTokens.every((t) => capabilityOnly.includes(t));

  if (onlyCapabilities) {
    return {
      classification: "UNKNOWN",
      reason: `Capability-only flag "${raw}" (e.g. [ESS]) does not confirm open authentication.`,
      deprecatedCrypto: false,
      deprecatedCryptoDetails: null,
    };
  }

  return {
    classification: "UNKNOWN",
    reason: `Unrecognized or ambiguous AuthMode "${raw}"; classified conservatively as UNKNOWN.`,
    deprecatedCrypto: false,
    deprecatedCryptoDetails: null,
  };
}

export function normalizeBssid(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/[^a-fA-F0-9]/g, "")
    .toUpperCase();
  if (cleaned.length !== 12) return null;
  if (/^0{12}$/.test(cleaned) || /^F{12}$/.test(cleaned)) return null;
  return cleaned.match(/.{2}/g)?.join(":") ?? null;
}

export function normalizeSsid(raw: string | null | undefined): {
  ssid: string | null;
  isHidden: boolean;
} {
  if (raw == null) return { ssid: null, isHidden: true };
  const trimmed = raw.replace(/\0/g, "").trim();
  if (
    !trimmed ||
    trimmed === "<hidden>" ||
    trimmed === "<HIDDEN>" ||
    trimmed === "(hidden)"
  ) {
    return { ssid: null, isHidden: true };
  }
  return { ssid: trimmed, isHidden: false };
}

export function validateGpsCoordinates(
  lat: number | null,
  lon: number | null,
  accuracy: number | null
): { hasValidGps: boolean; warning: string | null } {
  if (lat === null || lon === null) {
    return { hasValidGps: false, warning: "Missing GPS coordinates" };
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return { hasValidGps: false, warning: "GPS coordinates out of WGS84 bounds" };
  }
  if (lat === 0 && lon === 0) {
    return { hasValidGps: false, warning: "Null Island (0, 0) GPS fix rejected" };
  }
  if (accuracy === null || accuracy <= 0) {
    return {
      hasValidGps: true,
      warning: "Missing or non-positive GPS accuracy (AccuracyMeters)",
    };
  }
  if (accuracy > 100) {
    return {
      hasValidGps: true,
      warning: `Low GPS accuracy (${accuracy.toFixed(1)}m > 100m)`,
    };
  }
  return { hasValidGps: true, warning: null };
}

const EARTH_RADIUS_METERS = 6371000;

export function projectLatLonToMeters(
  lat: number,
  lon: number,
  originLat: number,
  originLon: number
): { xMeters: number; zMeters: number } {
  const latRad = (originLat * Math.PI) / 180;
  const dLat = ((lat - originLat) * Math.PI) / 180;
  const dLon = ((lon - originLon) * Math.PI) / 180;
  return {
    xMeters: EARTH_RADIUS_METERS * dLon * Math.cos(latRad),
    zMeters: -EARTH_RADIUS_METERS * dLat,
  };
}

/**
 * Normalize peak RSSI (-100..-30 dBm) into 3D CAD visualization scale (1.5m..18m).
 * Strictly a signal-strength visualization scale — never router height or security score.
 */
export function rssiToCadHeight(rssi: number | null): number {
  if (rssi === null) return 2.0;
  const clamped = Math.max(-100, Math.min(-30, rssi));
  const norm = (clamped + 100) / 70;
  return Number((1.5 + norm * 16.5).toFixed(2));
}

export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") {
        fields.push(current);
        current = "";
      } else current += ch;
    }
  }
  fields.push(current);
  return fields;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
