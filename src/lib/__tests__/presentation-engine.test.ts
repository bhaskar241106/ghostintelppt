import { describe, expect, it } from "vitest";
import {
  classifyAuthMode,
  normalizeBssid,
  normalizeSsid,
  projectLatLonToMeters,
  rssiToCadHeight,
  sha256Hex,
  splitCsvLine,
  validateGpsCoordinates,
} from "@/lib/ghost-engine";
import {
  DEMO_SPATIAL_NODES,
  EVIDENCE_MATRIX,
  PIPELINE_STAGES,
  SLIDES,
  VERIFIED_SCHEMA_TABLES,
} from "@/data/presentation-data";
import { answerOfflineQuestion } from "@/lib/offline-qa";

describe("GHOST INTEL Conservative Classifier & Normalizers", () => {
  it("classifies [ESS] alone and blank/malformed values as UNKNOWN (never OPEN)", () => {
    expect(classifyAuthMode("[ESS]").classification).toBe("UNKNOWN");
    expect(classifyAuthMode("").classification).toBe("UNKNOWN");
    expect(classifyAuthMode(null).classification).toBe("UNKNOWN");
    expect(classifyAuthMode("??UNRECOGNIZED??").classification).toBe("UNKNOWN");
  });

  it("classifies OWE, explicit OPEN, and PROTECTED (with deprecated flags)", () => {
    expect(classifyAuthMode("[OWE][ESS]").classification).toBe("ENHANCED_OPEN");
    expect(classifyAuthMode("[OPEN][ESS]").classification).toBe("OPEN");
    expect(classifyAuthMode("NONE").classification).toBe("OPEN");

    const wpa2 = classifyAuthMode("[WPA2-PSK-CCMP][ESS]");
    expect(wpa2.classification).toBe("PROTECTED");
    expect(wpa2.deprecatedCrypto).toBe(false);

    const wep = classifyAuthMode("[WEP][ESS]");
    expect(wep.classification).toBe("PROTECTED");
    expect(wep.deprecatedCrypto).toBe(true);

    const wpa1 = classifyAuthMode("[WPA-PSK-TKIP][ESS]");
    expect(wpa1.classification).toBe("PROTECTED");
    expect(wpa1.deprecatedCrypto).toBe(true);
  });

  it("normalizes MAC/BSSIDs and preserves hidden SSIDs", () => {
    expect(normalizeBssid("aa-bb-cc-dd-ee-ff")).toBe("AA:BB:CC:DD:EE:FF");
    expect(normalizeBssid("00:00:00:00:00:00")).toBeNull();
    expect(normalizeBssid("ff:ff:ff:ff:ff:ff")).toBeNull();
    expect(normalizeBssid("bad-mac")).toBeNull();

    expect(normalizeSsid("")).toEqual({ ssid: null, isHidden: true });
    expect(normalizeSsid("<hidden>")).toEqual({ ssid: null, isHidden: true });
    expect(normalizeSsid("Campus-Main")).toEqual({
      ssid: "Campus-Main",
      isHidden: false,
    });
  });

  it("parses RFC-4180 CSV lines with quoted commas and escaped quotes", () => {
    const fields = splitCsvLine('aa:bb:cc:dd:ee:01,"Cafe, ""North""",[WPA2-PSK-CCMP][ESS],-62');
    expect(fields).toEqual([
      "aa:bb:cc:dd:ee:01",
      'Cafe, "North"',
      "[WPA2-PSK-CCMP][ESS]",
      "-62",
    ]);
  });

  it("rejects Null Island (0,0) and out-of-bounds GPS while preserving valid fixes", () => {
    expect(validateGpsCoordinates(0, 0, 10).hasValidGps).toBe(false);
    expect(validateGpsCoordinates(95, 10, 5).hasValidGps).toBe(false);
    expect(validateGpsCoordinates(null, null, null).hasValidGps).toBe(false);

    const valid = validateGpsCoordinates(16.4952, 80.5008, 6);
    expect(valid.hasValidGps).toBe(true);
    expect(valid.warning).toBeNull();
  });

  it("projects local coordinates and maps RSSI strictly to visualization scale", () => {
    const p = projectLatLonToMeters(16.4952, 80.5008, 16.4952, 80.5008);
    expect(p.xMeters).toBeCloseTo(0, 6);
    expect(p.zMeters).toBeCloseTo(0, 6);
    expect(rssiToCadHeight(-40)).toBeGreaterThan(rssiToCadHeight(-85));
    expect(rssiToCadHeight(null)).toBe(2.0);
  });

  it("produces deterministic SHA-256 hashes", async () => {
    const h1 = await sha256Hex("test-file-content");
    const h2 = await sha256Hex("test-file-content");
    const h3 = await sha256Hex("different-content");
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });
});

describe("Presentation Content & Truth Integrity", () => {
  it("contains 10 slides with Tech Stack at Slide 03, 6 pipeline stages, and 10 SQL tables", () => {
    expect(SLIDES).toHaveLength(10);
    expect(SLIDES[2].id).toBe("techstack");
    expect(PIPELINE_STAGES).toHaveLength(6);
    expect(VERIFIED_SCHEMA_TABLES).toHaveLength(10);
    expect(DEMO_SPATIAL_NODES.length).toBeGreaterThanOrEqual(8);
    expect(EVIDENCE_MATRIX.length).toBeGreaterThanOrEqual(8);
  });

  it("answers key Q&A questions conservatively in offline fallback mode", () => {
    expect(answerOfflineQuestion("Why is [ESS] UNKNOWN?", "06")).toContain("UNKNOWN");
    expect(answerOfflineQuestion("Explain PostgreSQL and RLS", "08")).toContain("10 verified tables");
    expect(answerOfflineQuestion("What is RSSI?", "07")).toContain("never a security score");
  });
});
