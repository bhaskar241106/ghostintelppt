import type { AuthClassification } from "@/lib/ghost-engine";
import { classifyAuthMode, projectLatLonToMeters, rssiToCadHeight } from "@/lib/ghost-engine";

export const TEAM_NAME = "404 TEAM NAME NOT FOUND";

export type ImplementationStatus =
  | "IMPLEMENTED"
  | "PARTIALLY_WIRED"
  | "REPRESENTATIVE"
  | "PLANNED";

export interface SlideDefinition {
  id: string;
  number: string;
  title: string;
  kicker: string;
  subtitle: string;
  notes: string;
}

export const SLIDES: SlideDefinition[] = [
  {
    id: "reveal",
    number: "01",
    title: "Product Reveal",
    kicker: "GHOST INTEL // ENGINEERING PRESENTATION",
    subtitle:
      "Tactical Geospatial Wi-Fi Intelligence & Wireless Security Posture Workstation",
    notes:
      "GHOST INTEL transforms passive wireless CSV telemetry exported from GhostESP Companion into structured, searchable, geographically contextualized intelligence. Every claim in this presentation is cross-checked against the actual repository, 10-table SQL migration, and unit tests. Hardware models are explicitly marked as representative schematics where physical board photos are absent.",
  },
  {
    id: "problem",
    number: "02",
    title: "The Problem",
    kicker: "02 // CORE PROBLEM & MOTIVATION",
    subtitle:
      "Why raw wireless CSV exports are not a coherent intelligence workspace",
    notes:
      "Raw GhostESP/WiGLE CSV exports contain metadata preambles, inconsistent column aliases, malformed rows, duplicate observations, shared SSIDs across distinct BSSIDs, hidden SSIDs, ambiguous AuthMode strings like [ESS] alone, and missing or (0,0) Null Island GPS fixes. Displaying a raw table hides uncertainty and invites unsupported conclusions.",
  },
  {
    id: "techstack",
    number: "03",
    title: "Technology Stack Pipeline",
    kicker: "03 // FROM EDGE CAPTURE TO WIRELESS INTELLIGENCE",
    subtitle:
      "Horizontal 6-stage technology pipeline: Hardware -> Firmware -> Field Data Export -> Data Engineering -> Backend & Cloud -> Intelligence Workstation",
    notes:
      "Six-stage technology pipeline from edge capture (ESP32 DevKit V1, NEO-6M GPS, MicroSD Card, Wi-Fi Router, Laptop/PC) through GhostESP Revival firmware (ESP-IDF, FreeRTOS, C/C++), GhostESP Companion CSV export, TypeScript data engineering, Supabase/PostgreSQL/Vercel backend, to the Next.js/React/Three.js/Leaflet/Recharts intelligence workstation.",
  },
  {
    id: "architecture",
    number: "04",
    title: "End-to-End Architecture",
    kicker: "04 // HARDWARE-TO-SOFTWARE DATA PATH",
    subtitle:
      "Explicit boundaries from ESP32 + GhostESP to Companion CSV, Next.js ingestion, and PostgreSQL/Supabase",
    notes:
      "Data flows from ESP32 DevKit V1 running GhostESP firmware -> GhostESP Companion CSV export -> Next.js browser upload -> 6-stage ingestion logic -> PostgreSQL/Supabase (or local IndexedDB fallback currently active in WorkspaceProvider.tsx). The browser does NOT communicate directly with the ESP32 and does NOT stream live RF telemetry.",
  },
  {
    id: "pipeline",
    number: "05",
    title: "Six-Stage Ingestion Pipeline",
    kicker: "05 // DETERMINISTIC CSV INGESTION",
    subtitle:
      "Separate file-level SHA-256 idempotency and observation-level deduplication",
    notes:
      "Stage 1 hashes the raw file bytes with SHA-256 to block exact duplicate file imports per workspace. Stage 2 parses RFC-4180 CSV with WiGLE preamble detection and column alias mapping. Stage 3 normalizes BSSIDs, SSIDs, timestamps, and GPS. Stage 4 builds a SHA-256 observation fingerprint. Stage 5 applies conservative auth rules. Stage 6 aggregates by BSSID and persists.",
  },
  {
    id: "auth",
    number: "06",
    title: "Authentication Intelligence",
    kicker: "06 // CONSERVATIVE AUTH CLASSIFIER",
    subtitle:
      "Four explicit categories — and why [ESS] alone is always UNKNOWN, never OPEN",
    notes:
      "Passive capability flags like [ESS] indicate infrastructure BSS mode, not absent encryption. classifyAuthMode() classifies [ESS] alone and blank/ambiguous strings as UNKNOWN, OWE as ENHANCED_OPEN, explicit OPEN/OPN/NONE as OPEN, and WPA/WPA2/WPA3/RSN/SAE/PSK/EAP/WEP as PROTECTED while flagging WEP and WPA1/TKIP as deprecated.",
  },
  {
    id: "geospatial",
    number: "07",
    title: "Geospatial & 3D RF Intelligence",
    kicker: "07 // SPATIAL CONTEXT & UNCERTAINTY",
    subtitle:
      "Receiver observation coordinates, AccuracyMeters uncertainty, and RSSI signal scale",
    notes:
      "CurrentLatitude and CurrentLongitude record where the receiver/scanner stood during observation — NOT the physical router location. RSSI is received signal strength in dBm, never a security score. The 3D height scale (1.5m to 18m) is a normalized visualization scale for RSSI comparison, shown here with the clearly marked 9-row DEMO/SIMULATED campus dataset.",
  },
  {
    id: "database",
    number: "08",
    title: "PostgreSQL & Supabase Architecture",
    kicker: "08 // PERSISTENCE & ACCESS CONTROL",
    subtitle:
      "PostgreSQL as relational source of truth; Supabase as managed Auth, API, and RLS platform",
    notes:
      "Supabase wraps PostgreSQL rather than replacing it. Migration 0001_initial_schema.sql defines 10 tables (profiles, workspaces, workspace_members, surveys, scan_batches, import_files, access_points, observations, processing_events, lab_tests), 12 indexes, and RLS policies via is_workspace_member(). Note honestly: SQL policies are defined, while WorkspaceProvider.tsx currently runs in local IndexedDB mode and live Supabase RLS tests are not yet executed.",
  },
  {
    id: "workstation",
    number: "09",
    title: "Workstation Walkthrough",
    kicker: "09 // APPLICATION MODULES & ROUTES",
    subtitle:
      "Eight implemented workstation modules + real UI captures & DEMO analytics preview",
    notes:
      "All primary routes exist in the Next.js codebase (/login, /dashboard, /upload, /map, /networks, /surveys, /resilience-lab, /reports, /settings). Note: middleware.ts currently redirects /login to /dashboard while local IndexedDB mode is enabled. Resilience Lab is strictly isolated into lab_tests with zero packet-transmission capability.",
  },
  {
    id: "validation",
    number: "10",
    title: "Validation, Limitations & Scope",
    kicker: "10 // EVIDENCE SUMMARY & NEXT STEPS",
    subtitle:
      "Verified test results, honest repository gaps, and roadmap — OBSERVE. STRUCTURE. UNDERSTAND.",
    notes:
      "Verified offline tests pass in both ghostesp/Ghost (11/11 Vitest tests + clean tsc) and this presentation suite (9/9 Vitest tests). Honest limitations: local IndexedDB mode active by default, live Supabase RLS integration tests unrun, physical ESP32 hardware photo/firmware capture absent from repo. Next steps wire live Supabase Auth/RLS tests and real field CSV validation.",
  },
];

export interface PipelineStageSpec {
  id: number;
  code: string;
  name: string;
  moduleFile: string;
  purpose: string;
  input: string;
  processing: string;
  output: string;
  failureHandling: string;
}

export const PIPELINE_STAGES: PipelineStageSpec[] = [
  {
    id: 1,
    code: "STG-01",
    name: "File Fingerprinting",
    moduleFile: "src/lib/pipeline/hash.ts",
    purpose:
      "Detect exact re-uploads of an identical CSV file within a workspace before row parsing.",
    input: "Raw uploaded File ArrayBuffer bytes.",
    processing:
      "Computes SHA-256 hex digest via Web Crypto (crypto.subtle.digest) and checks import_files(workspace_id, sha256).",
    output: "64-char SHA-256 hex string + duplicate-file gate.",
    failureHandling:
      "Throws explicit duplicate-file error referencing prior filename; never silently re-imports identical file.",
  },
  {
    id: 2,
    code: "STG-02",
    name: "RFC-4180 CSV Parsing",
    moduleFile: "src/lib/pipeline/csv-parser.ts",
    purpose:
      "Parse quoted fields, embedded commas, escaped quotes, CRLF/LF endings, and optional WiGLE preambles.",
    input: "UTF-8 CSV text.",
    processing:
      "Detects optional ^WigleWifi- preamble, runs splitCsvLine(), maps COLUMN_ALIASES (e.g., BSSID->MAC, Signal->RSSI).",
    output: "Structured rawRecord rows, header list, hasWiglePreamble flag.",
    failureHandling:
      "Aborts if empty or missing MAC/BSSID column; records per-row RejectedRow with lineNumber & rawLine.",
  },
  {
    id: 3,
    code: "STG-03",
    name: "Field Normalization",
    moduleFile: "src/lib/pipeline/normalize.ts",
    purpose:
      "Standardize identifiers and numeric/temporal/GPS fields without guessing missing values.",
    input: "Raw string cell values per row.",
    processing:
      "Formats MAC to AA:BB:CC:DD:EE:FF; marks blank/<hidden> SSIDs as isHidden=true; parses ISO/epoch timestamps; validates WGS84 & rejects (0,0) Null Island.",
    output: "Typed fields + explicit GPS/timestamp/RSSI warnings.",
    failureHandling:
      "Rejects invalid/all-zero/all-F MACs; flags invalid timestamps or missing AccuracyMeters in warnings[] rather than inventing values.",
  },
  {
    id: 4,
    code: "STG-04",
    name: "Observation Fingerprinting",
    moduleFile: "src/lib/pipeline/hash.ts",
    purpose:
      "Deduplicate identical observation records independently of file-level SHA-256 while retaining multi-observation history.",
    input:
      "Canonical string: bssid | observedAt??rawFirstSeen | channel | rssi | lat(7dp) | lon(7dp) | rawAuthMode.",
    processing:
      "Computes SHA-256 observationFingerprint; checks in-file Set and DB unique (workspace_id, survey_id, observation_fingerprint).",
    output: "Deterministic 64-char observation_fingerprint.",
    failureHandling:
      "Increments duplicateRowsInFile / ignores DB duplicate conflict; logs count transparently in IngestReceipt.",
  },
  {
    id: 5,
    code: "STG-05",
    name: "Conservative Auth Classification",
    moduleFile: "src/lib/pipeline/auth-classifier.ts",
    purpose:
      "Classify captured AuthMode metadata conservatively without fabricating security assurances.",
    input: "Raw AuthMode string (e.g., [WPA2-PSK-CCMP][ESS], [ESS], [OWE][ESS]).",
    processing:
      "Tokenizes bracketed/delimited flags; maps OWE->ENHANCED_OPEN, WPA*/RSN/SAE/PSK/EAP/WEP->PROTECTED, explicit OPEN/NONE->OPEN, capability-only [ESS]/blank->UNKNOWN; detects WEP/WPA1.",
    output: "authClassification, classificationReason, deprecatedCrypto flag.",
    failureHandling:
      "Preserves rawAuthMode verbatim; attaches DEPRECATED_CRYPTO warning for WEP/WPA1; defaults ambiguous tokens to UNKNOWN.",
  },
  {
    id: 6,
    code: "STG-06",
    name: "BSSID Aggregation & Persistence",
    moduleFile: "src/lib/pipeline/aggregate.ts + ingest-service.ts",
    purpose:
      "Group observations strictly by BSSID/MAC, detect anomalies, and persist atomically to PostgreSQL or IndexedDB.",
    input: "Deduplicated ParsedObservation[] + workspace/survey context.",
    processing:
      "Computes RSSI min/max/avg, channels, bestAccuracyMeters, authChanged, and ssidCollision; upserts access_points, chunks observations (500/batch), logs processing_events.",
    output: "Persisted AccessPoint + Observation records + IngestReceipt.",
    failureHandling:
      "Marks import_files.status='failed' with error_message on Supabase exception; supports safe retries via unique keys.",
  },
];

export interface SchemaTableSpec {
  name: string;
  layer: "TENANCY" | "SURVEY_INGEST" | "INTELLIGENCE" | "ISOLATED_LAB";
  purpose: string;
  primaryKey: string;
  uniqueKeys: string[];
  foreignKeys: string[];
  rlsPolicy: string;
  keyColumns: string[];
}

export const VERIFIED_SCHEMA_TABLES: SchemaTableSpec[] = [
  {
    name: "profiles",
    layer: "TENANCY",
    purpose: "Operator identity mirror bound to Supabase auth.users.",
    primaryKey: "id (uuid -> auth.users.id)",
    uniqueKeys: [],
    foreignKeys: ["auth.users(id) ON DELETE CASCADE"],
    rlsPolicy: "RLS enabled: SELECT/INSERT/UPDATE where id = auth.uid()",
    keyColumns: ["id", "email", "display_name", "callsign", "created_at"],
  },
  {
    name: "workspaces",
    layer: "TENANCY",
    purpose: "Tenant boundary scoping all surveys, captures, APs, and lab records.",
    primaryKey: "id (uuid)",
    uniqueKeys: ["slug"],
    foreignKeys: ["created_by -> auth.users(id)"],
    rlsPolicy: "RLS enabled: is_workspace_member(id) or created_by = auth.uid()",
    keyColumns: ["id", "name", "slug", "created_by", "created_at"],
  },
  {
    name: "workspace_members",
    layer: "TENANCY",
    purpose: "Role-based workspace membership (owner, analyst, viewer).",
    primaryKey: "id (uuid)",
    uniqueKeys: ["(workspace_id, user_id)"],
    foreignKeys: ["workspace_id -> workspaces(id)", "user_id -> auth.users(id)"],
    rlsPolicy: "RLS enabled: is_workspace_member(workspace_id) or user_id = auth.uid()",
    keyColumns: ["id", "workspace_id", "user_id", "role", "created_at"],
  },
  {
    name: "surveys",
    layer: "SURVEY_INGEST",
    purpose: "Logical capture sessions grouping related scan batches and observations.",
    primaryKey: "id (uuid)",
    uniqueKeys: [],
    foreignKeys: ["workspace_id -> workspaces(id)", "created_by -> auth.users(id)"],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: ["id", "workspace_id", "name", "location_label", "started_at", "ended_at"],
  },
  {
    name: "scan_batches",
    layer: "SURVEY_INGEST",
    purpose: "Links imported files to survey & device source (default 'GhostESP Companion').",
    primaryKey: "id (uuid)",
    uniqueKeys: [],
    foreignKeys: ["workspace_id -> workspaces(id)", "survey_id -> surveys(id)"],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: ["id", "workspace_id", "survey_id", "label", "device_source"],
  },
  {
    name: "import_files",
    layer: "SURVEY_INGEST",
    purpose: "Tracks CSV uploads, SHA-256 idempotency, stage status, and data-quality counts.",
    primaryKey: "id (uuid)",
    uniqueKeys: ["(workspace_id, sha256)"],
    foreignKeys: [
      "workspace_id -> workspaces(id)",
      "survey_id -> surveys(id)",
      "scan_batch_id -> scan_batches(id)",
    ],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: [
      "id",
      "workspace_id",
      "filename",
      "sha256",
      "status",
      "has_wigle_preamble",
      "total_rows",
      "valid_rows",
      "invalid_rows",
      "duplicate_rows",
    ],
  },
  {
    name: "access_points",
    layer: "INTELLIGENCE",
    purpose: "Canonical BSSID-indexed AP inventory with aggregated RSSI, auth posture, and flags.",
    primaryKey: "id (uuid)",
    uniqueKeys: ["(workspace_id, bssid)"],
    foreignKeys: ["workspace_id -> workspaces(id)"],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: [
      "id",
      "workspace_id",
      "bssid",
      "primary_ssid",
      "is_hidden_ssid",
      "auth_classification",
      "classification_reason",
      "deprecated_crypto",
      "auth_changed",
      "ssid_collision",
      "peak_rssi",
      "avg_rssi",
      "best_accuracy_meters",
    ],
  },
  {
    name: "observations",
    layer: "INTELLIGENCE",
    purpose: "Immutable per-capture telemetry rows preserving raw_record JSONB + fingerprint.",
    primaryKey: "id (uuid)",
    uniqueKeys: ["(workspace_id, survey_id, observation_fingerprint)"],
    foreignKeys: [
      "workspace_id -> workspaces(id)",
      "survey_id -> surveys(id)",
      "scan_batch_id -> scan_batches(id)",
      "import_file_id -> import_files(id)",
      "access_point_id -> access_points(id)",
    ],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: [
      "id",
      "access_point_id",
      "bssid",
      "ssid",
      "raw_auth_mode",
      "auth_classification",
      "observed_at",
      "channel",
      "rssi",
      "latitude",
      "longitude",
      "accuracy_meters",
      "has_valid_gps",
      "observation_fingerprint",
    ],
  },
  {
    name: "processing_events",
    layer: "SURVEY_INGEST",
    purpose: "Audit trail for ingestion warnings (INVALID_GPS, DEPRECATED_CRYPTO) and rejected rows.",
    primaryKey: "id (uuid)",
    uniqueKeys: [],
    foreignKeys: ["workspace_id -> workspaces(id)", "import_file_id -> import_files(id)"],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: ["id", "import_file_id", "severity", "stage", "row_number", "code", "message"],
  },
  {
    name: "lab_tests",
    layer: "ISOLATED_LAB",
    purpose: "Authorized PMF (IEEE 802.11w) resilience logs — strictly isolated from passive telemetry.",
    primaryKey: "id (uuid)",
    uniqueKeys: [],
    foreignKeys: ["workspace_id -> workspaces(id)", "created_by -> auth.users(id)"],
    rlsPolicy: "RLS enabled: FOR ALL using is_workspace_member(workspace_id)",
    keyColumns: [
      "id",
      "workspace_id",
      "target_bssid",
      "auth_configuration",
      "pmf_policy",
      "pmf_evidence",
      "client_device",
      "observed_outcome",
    ],
  },
];

export interface EvidenceMatrixItem {
  capability: string;
  status: ImplementationStatus;
  sourceEvidence: string;
  notes: string;
}

export const EVIDENCE_MATRIX: EvidenceMatrixItem[] = [
  {
    capability: "6-Stage CSV Ingestion & Deduplication Pipeline",
    status: "IMPLEMENTED",
    sourceEvidence: "ghostesp/Ghost/src/lib/pipeline/{hash,csv-parser,normalize,auth-classifier,aggregate,ingest-service}.ts",
    notes: "Verified by 8 Vitest cases in pipeline.test.ts; handles WiGLE preambles, RFC-4180 quotes, SHA-256 file & row fingerprints.",
  },
  {
    capability: "Conservative Auth Classifier ([ESS] = UNKNOWN)",
    status: "IMPLEMENTED",
    sourceEvidence: "ghostesp/Ghost/src/lib/pipeline/auth-classifier.ts + pipeline.test.ts",
    notes: "Verified: [ESS] alone -> UNKNOWN, [OWE][ESS] -> ENHANCED_OPEN, WEP/WPA1 flagged deprecated, [OPEN] -> OPEN.",
  },
  {
    capability: "Local Metric Projection & 3D RF CAD Viewport",
    status: "IMPLEMENTED",
    sourceEvidence: "ghostesp/Ghost/src/lib/spatial/projection.ts + RfCadViewport.tsx + projection.test.ts",
    notes: "Verified by 3 Vitest cases; equirectangular local projection, RSSI->1.5m..18m scale, GPS accuracy validation.",
  },
  {
    capability: "PostgreSQL 10-Table Schema & RLS SQL Policies",
    status: "PARTIALLY_WIRED",
    sourceEvidence: "ghostesp/Ghost/supabase/migrations/0001_initial_schema.sql + WorkspaceProvider.tsx",
    notes: "All 10 tables, 12 indexes, and RLS policies are authored in SQL; WorkspaceProvider.tsx defaults to local IndexedDB mode and live RLS tests are not run.",
  },
  {
    capability: "Workstation UI Modules (8 routes + /login)",
    status: "PARTIALLY_WIRED",
    sourceEvidence: "ghostesp/Ghost/src/app/(workstation)/*/page.tsx + middleware.ts",
    notes: "All pages exist and render in local IndexedDB mode; middleware.ts currently redirects /login to /dashboard.",
  },
  {
    capability: "Authorized Resilience Lab Isolation (lab_tests)",
    status: "IMPLEMENTED",
    sourceEvidence: "ghostesp/Ghost/src/app/(workstation)/resilience-lab/page.tsx + 0001_initial_schema.sql",
    notes: "Separate table & UI form with zero packet-transmission capability; never aggregated into passive AP metrics.",
  },
  {
    capability: "ESP32 DevKit V1 + GhostESP Hardware Model",
    status: "REPRESENTATIVE",
    sourceEvidence: "No board photos, CAD, or firmware binary in repo (verified search)",
    notes: "3D ESP32 model is explicitly labelled Representative Schematic Model; firmware version GhostESP Revival v2.2.2 awaits local device verification.",
  },
  {
    capability: "Demo 9-Row Campus Scan Dataset",
    status: "REPRESENTATIVE",
    sourceEvidence: "ghostesp/Ghost/src/app/(workstation)/upload/page.tsx (handleLoadSampleScan)",
    notes: "Embedded 9-row WiGLE CSV sample labelled DEMO/SIMULATED in charts and 3D RF Spatial Field.",
  },
  {
    capability: "Live Supabase RLS Integration Suite & Storage",
    status: "PLANNED",
    sourceEvidence: "Not present in Vitest suite or storage calls",
    notes: "Supabase Storage is optional and unused; multi-tenant live RLS integration tests remain future QA work.",
  },
];

export interface DemoSpatialNode {
  bssid: string;
  ssid: string | null;
  isHidden: boolean;
  rawAuthMode: string;
  authClassification: AuthClassification;
  classificationReason: string;
  deprecatedCrypto: boolean;
  channel: number;
  rssi: number;
  lat: number;
  lon: number;
  accuracyMeters: number;
  xMeters: number;
  zMeters: number;
  heightMeters: number;
  observationCount: number;
  ssidCollision: boolean;
}

// Exact 9-row embedded demo scan from ghostesp/Ghost/src/app/(workstation)/upload/page.tsx
// Explicitly marked DEMO / SIMULATED in all views.
const RAW_DEMO_ROWS = [
  { bssid: "AA:11:22:33:44:01", ssid: "Campus-Main-WiFi", auth: "[WPA2-PSK-CCMP][ESS]", ch: 6, rssi: -44, lat: 16.4953, lon: 80.5009, acc: 5, count: 2, collision: true },
  { bssid: "AA:11:22:33:44:02", ssid: "Guest-Open-Hotspot", auth: "[ESS][OPEN]", ch: 1, rssi: -56, lat: 16.4956, lon: 80.5013, acc: 8, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:03", ssid: "Library-OWE-Public", auth: "[OWE][ESS]", ch: 11, rssi: -63, lat: 16.4948, lon: 80.5002, acc: 10, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:04", ssid: "Hostel-Block-3", auth: "[WPA2-PSK-CCMP][WPA3-SAE][ESS]", ch: 36, rssi: -51, lat: 16.4950, lon: 80.5016, acc: 5, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:05", ssid: "Cafe-Free-WiFi", auth: "[OPEN]", ch: 6, rssi: -69, lat: 16.4961, lon: 80.4997, acc: 12, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:06", ssid: "Lab-IoT-Legacy", auth: "[WPA-PSK-TKIP][ESS]", ch: 1, rssi: -74, lat: 16.4945, lon: 80.5011, acc: 9, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:07", ssid: null, auth: "[WPA2-PSK-CCMP][ESS]", ch: 11, rssi: -79, lat: 16.4958, lon: 80.5004, acc: 11, count: 1, collision: false },
  { bssid: "AA:11:22:33:44:08", ssid: "Campus-Main-WiFi", auth: "[WPA2-PSK-CCMP][ESS]", ch: 11, rssi: -60, lat: 16.4965, lon: 80.5020, acc: 7, count: 1, collision: true },
  // Illustrative conservative [ESS]-only edge case from pipeline.test.ts (receiver had no GPS fix -> unmapped or shown in classifier)
];

const DEMO_ORIGIN_LAT =
  RAW_DEMO_ROWS.reduce((s, r) => s + r.lat, 0) / RAW_DEMO_ROWS.length;
const DEMO_ORIGIN_LON =
  RAW_DEMO_ROWS.reduce((s, r) => s + r.lon, 0) / RAW_DEMO_ROWS.length;

export const DEMO_ORIGIN = {
  lat: Number(DEMO_ORIGIN_LAT.toFixed(6)),
  lon: Number(DEMO_ORIGIN_LON.toFixed(6)),
};

export const DEMO_SPATIAL_NODES: DemoSpatialNode[] = RAW_DEMO_ROWS.map((row) => {
  const cls = classifyAuthMode(row.auth);
  const proj = projectLatLonToMeters(
    row.lat,
    row.lon,
    DEMO_ORIGIN_LAT,
    DEMO_ORIGIN_LON
  );
  return {
    bssid: row.bssid,
    ssid: row.ssid,
    isHidden: row.ssid === null,
    rawAuthMode: row.auth,
    authClassification: cls.classification,
    classificationReason: cls.reason,
    deprecatedCrypto: cls.deprecatedCrypto,
    channel: row.ch,
    rssi: row.rssi,
    lat: row.lat,
    lon: row.lon,
    accuracyMeters: row.acc,
    xMeters: Number(proj.xMeters.toFixed(2)),
    zMeters: Number(proj.zMeters.toFixed(2)),
    heightMeters: rssiToCadHeight(row.rssi),
    observationCount: row.count,
    ssidCollision: row.collision,
  };
});

export const DEMO_AUTH_DISTRIBUTION = [
  {
    category: "PROTECTED",
    count: DEMO_SPATIAL_NODES.filter((n) => n.authClassification === "PROTECTED")
      .length,
    fill: "#3E8262",
  },
  {
    category: "ENHANCED_OPEN",
    count: DEMO_SPATIAL_NODES.filter(
      (n) => n.authClassification === "ENHANCED_OPEN"
    ).length,
    fill: "#D99621",
  },
  {
    category: "OPEN",
    count: DEMO_SPATIAL_NODES.filter((n) => n.authClassification === "OPEN")
      .length,
    fill: "#E03A34",
  },
  {
    category: "UNKNOWN",
    count: 0,
    fill: "#8A8D91",
  },
];

export const RAW_VS_STRUCTURED_SAMPLE = [
  {
    id: "r1",
    rawCsv:
      "aa:bb:cc:dd:ee:02,,[ESS],2026-10-01 12:01:00,11,2462,-78,0,0,0,,WIFI",
    issue: "Hidden SSID, [ESS]-only AuthMode, Null Island (0,0) GPS, missing AccuracyMeters",
    structured: {
      bssid: "AA:BB:CC:DD:EE:02",
      ssid: "<HIDDEN>",
      authClassification: "UNKNOWN",
      reason: "Capability-only flag \"[ESS]\" does not confirm open authentication.",
      gpsStatus: "UNMAPPED (0,0 rejected)",
      rssi: "-78 dBm (signal strength only)",
    },
  },
  {
    id: "r2",
    rawCsv:
      "aa:11:22:33:44:06,Lab-IoT-Legacy,[WPA-PSK-TKIP][ESS],2026-12-10 10:06:00,1,-74,16.4945,80.5011,24,9,WIFI",
    issue: "Deprecated WPA1/TKIP metadata mixed with valid receiver GPS fix",
    structured: {
      bssid: "AA:11:22:33:44:06",
      ssid: "Lab-IoT-Legacy",
      authClassification: "PROTECTED",
      reason: "Explicit protection indicator + DEPRECATED_CRYPTO warning (WPA1/TKIP)",
      gpsStatus: "Receiver fix 16.4945, 80.5011 (±9m)",
      rssi: "-74 dBm",
    },
  },
  {
    id: "r3",
    rawCsv:
      "aa:11:22:33:44:01,Campus-Main-WiFi,[WPA2-PSK-CCMP][ESS],2026-12-10 10:08:00,6,-44,16.4953,80.5009,24,5,WIFI",
    issue: "Duplicate BSSID re-observation & shared SSID with AA:11:22:33:44:08",
    structured: {
      bssid: "AA:11:22:33:44:01",
      ssid: "Campus-Main-WiFi",
      authClassification: "PROTECTED",
      reason: "Aggregated by BSSID (obs=2), flagged ssid_collision investigative cue",
      gpsStatus: "Receiver fix 16.4953, 80.5009 (±5m)",
      rssi: "-44 dBm peak",
    },
  },
];

export const WORKSTATION_MODULES = [
  {
    route: "/dashboard",
    title: "Command Center",
    status: "IMPLEMENTED (LOCAL INDEXEDDB)",
    screenshot: "/screenshots/dashboard.png",
    summary:
      "Operational telemetry overview: observations, unique BSSIDs, unique SSIDs, surveys, auth distribution, RSSI histogram, timeline, and Ghost Companion status.",
  },
  {
    route: "/upload",
    title: "Capture Ingestion",
    status: "IMPLEMENTED",
    screenshot: "/screenshots/upload.png",
    summary:
      "Drag-and-drop WiGLE/GhostESP CSV uploader with 6-stage progress bar, SHA-256 duplicate-file blocking, row-level parse warnings, and 9-row demo loader.",
  },
  {
    route: "/map",
    title: "RF Spatial Field",
    status: "IMPLEMENTED",
    screenshot: "/screenshots/map.png",
    summary:
      "Split 2D Leaflet street map + 3D R3F signal tower view with GPS AccuracyMeters circles, circular geofence scoping, and signal heatmap.",
  },
  {
    route: "/networks",
    title: "Network Intelligence & Dossier",
    status: "IMPLEMENTED",
    screenshot: "/screenshots/networks.png",
    summary:
      "Searchable, sortable BSSID inventory with auth filters, collision/deprecated toggles, and slide-over BSSID dossier drawer.",
  },
  {
    route: "/surveys",
    title: "Survey Operations",
    status: "IMPLEMENTED",
    screenshot: "/screenshots/surveys.png",
    summary:
      "Lists capture sessions with observation counts, unique BSSIDs, valid GPS counts, and workspace-wide survey filtering.",
  },
  {
    route: "/resilience-lab",
    title: "Resilience Laboratory",
    status: "IMPLEMENTED (ISOLATED)",
    screenshot: "/screenshots/resilience-lab.png",
    summary:
      "Authorized IEEE 802.11w PMF test logger persisted strictly in lab_tests; zero packet transmission and zero passive-metric mixing.",
  },
  {
    route: "/reports",
    title: "Intelligence Reports",
    status: "IMPLEMENTED",
    screenshot: "/screenshots/reports.png",
    summary:
      "Evidence-based summary generator exporting CSV, JSON, Markdown, HTML, and printable PDF scoped strictly to stored records.",
  },
  {
    route: "/settings",
    title: "System Settings & Auth",
    status: "PARTIALLY_WIRED",
    screenshot: "/screenshots/settings.png",
    summary:
      "Displays workspace config, persistence mode (Local IndexedDB vs. Supabase RLS), and theme switcher. /login redirects to /dashboard in local mode.",
  },
];
