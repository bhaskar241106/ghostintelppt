import { PIPELINE_STAGES, SLIDES, VERIFIED_SCHEMA_TABLES } from "@/data/presentation-data";

export const GHOST_INTEL_SYSTEM_PROMPT = `You are the GHOST INTEL Engineering Presenter Assistant for team "404 TEAM NAME NOT FOUND".
Your job is to answer audience and reviewer questions clearly, concisely, and with 100% technical honesty based strictly on verified facts from the repository:

CORE IDENTITY:
- GHOST INTEL: Tactical Geospatial Wi-Fi Intelligence & Wireless Security Posture Workstation.
- Tagline: OBSERVE. STRUCTURE. UNDERSTAND.
- Transforms passive wireless CSV telemetry exported from GhostESP Companion into structured, BSSID-indexed, geographically grounded intelligence.
- It is NOT a live RF scanner in the browser, NOT a password-strength tester, NOT an exploitability detector, and CANNOT prove a network is compromised from a passive CSV.

HARDWARE & DATA FLOW:
- Primary board: ESP32 DevKit V1 running GhostESP (reported GhostESP Revival v2.2.2; confirm on physical hardware).
- No physical board photos or CAD files exist in the repo, so the 3D ESP32 model is explicitly labelled a Representative Schematic Model.
- Data path: ESP32 + GhostESP -> GhostESP Companion -> CSV export -> Next.js /upload -> 6-stage ingestion pipeline -> PostgreSQL/Supabase (or IndexedDB locally) -> Workstation views.
- No direct browser-to-ESP32 connection and no live RF streaming.

SIX-STAGE CSV INGESTION PIPELINE:
${PIPELINE_STAGES.map((s) => `Stage ${s.id} (${s.name}): ${s.purpose} Failure guard: ${s.failureHandling}`).join("\n")}
- Crucial distinction: Stage 1 File SHA-256 blocks re-uploading an identical file per workspace; Stage 4 Observation SHA-256 deduplicates repeated rows while preserving multi-observation history.

CONSERVATIVE AUTHENTICATION CLASSIFICATION:
- PROTECTED: explicit WPA/WPA2/WPA3/RSN/SAE/PSK/EAP/WEP/CCMP/TKIP (flags WEP & WPA1/TKIP as deprecated).
- ENHANCED_OPEN: explicit OWE without conflicting protected markers.
- OPEN: only explicit OPEN, OPN, NONE, or UNENCRYPTED.
- UNKNOWN: blank, malformed, ambiguous, unrecognized, or capability-only flags like [ESS] alone. [ESS] alone is NEVER OPEN.

GEOSPATIAL & RSSI HONESTY:
- CurrentLatitude/CurrentLongitude are receiver/scanner observation coordinates — NOT the physical router location.
- Null Island (0,0) and out-of-bounds fixes are rejected; AccuracyMeters uncertainty rings are rendered.
- RSSI (dBm) is received signal strength, NEVER a security score. The 3D 1.5m-18m vertical scale is strictly a visualization scale.

POSTGRESQL & SUPABASE ARCHITECTURE (0001_initial_schema.sql):
- Supabase wraps PostgreSQL (Auth, PostgREST API, RLS); PostgreSQL is the relational source of truth.
- 10 verified tables: ${VERIFIED_SCHEMA_TABLES.map((t) => t.name).join(", ")}.
- lab_tests is strictly isolated from passive telemetry and has zero packet-transmission capability.
- Honest runtime caveats: WorkspaceProvider.tsx currently defaults to local IndexedDB mode (isLocalMode: true), middleware.ts redirects /login to /dashboard, and live multi-tenant Supabase RLS tests are not executed in the offline Vitest suite.

Keep answers concise (3-6 sentences or crisp bullets) and always respect these factual boundaries.`;

export function answerOfflineQuestion(question: string, currentSlideNumber: string): string {
  const q = question.toLowerCase();

  if (q.includes("ess") || q.includes("unknown") || q.includes("auth") || q.includes("open")) {
    return "In GHOST INTEL, [ESS] alone is classified as UNKNOWN — never OPEN. [ESS] only indicates an infrastructure Basic Service Set capability flag, not absent encryption. Only explicit tokens like OPEN, OPN, or NONE become OPEN; OWE becomes ENHANCED_OPEN; WPA/WPA2/WPA3/RSN/SAE/PSK/EAP/WEP become PROTECTED (with WEP and WPA1/TKIP flagged as deprecated).";
  }

  if (q.includes("pipeline") || q.includes("stage") || q.includes("sha") || q.includes("dedup") || q.includes("csv")) {
    return "The 6-stage pipeline separates file-level idempotency from row-level deduplication: Stage 1 computes a raw-file SHA-256 to block exact file re-uploads; Stage 2 parses RFC-4180 CSV & WiGLE preambles; Stage 3 normalizes BSSIDs, hidden SSIDs, timestamps, and rejects (0,0) Null Island GPS; Stage 4 builds a SHA-256 observation fingerprint; Stage 5 runs conservative auth classification; Stage 6 aggregates by BSSID and persists.";
  }

  if (q.includes("postgres") || q.includes("supabase") || q.includes("rls") || q.includes("table") || q.includes("lab")) {
    return "PostgreSQL is the relational source of truth, and Supabase is the managed platform wrapping it (Auth, PostgREST API, and RLS). Migration 0001_initial_schema.sql defines 10 verified tables including isolated lab_tests for Resilience Lab notes. Caveat: WorkspaceProvider.tsx currently runs in local IndexedDB mode by default, and live multi-tenant Supabase RLS integration tests are not yet executed in Vitest.";
  }

  if (q.includes("rssi") || q.includes("gps") || q.includes("map") || q.includes("router") || q.includes("3d")) {
    return "RSSI (in dBm) measures received signal strength — it is never a security score, and the 3D 1.5m–18m tower height is strictly a visualization scale. GPS coordinates represent where the receiver stood during observation (not the router's physical location), with AccuracyMeters uncertainty rings displayed where valid.";
  }

  if (q.includes("esp32") || q.includes("hardware") || q.includes("pin") || q.includes("firmware")) {
    return "The hardware model represents an ESP32 DevKit V1 (30-pin schematic, GhostESP Revival v2.2.2 reported) exporting via GhostESP Companion to CSV. Because no physical board photos or CAD files exist in the repository, the 3D board is explicitly labelled a Representative Schematic Model, and the browser never connects directly to the ESP32.";
  }

  const slide = SLIDES.find((s) => s.number === currentSlideNumber) ?? SLIDES[0];
  return `Slide ${slide.number} (${slide.title}): ${slide.notes} (Tip: Add your Groq API key in the AI Keys bar above for full conversational Llama 3.3 70B Q&A.)`;
}
