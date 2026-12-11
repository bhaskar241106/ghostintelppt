import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "assets/diagrams");
fs.mkdirSync(outDir, { recursive: true });

const svgHeader = (title, subtitle) => `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1D2024" stroke-width="1"/>
    </pattern>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F05E29"/>
    </marker>
    <marker id="arrowMuted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#8A8D91"/>
    </marker>
  </defs>
  <rect width="1280" height="720" fill="#0B0C0D"/>
  <rect width="1280" height="720" fill="url(#grid)"/>
  <text x="48" y="48" fill="#F05E29" font-family="monospace" font-size="13" letter-spacing="2">GHOST INTEL // ENGINEERING DIAGRAM</text>
  <text x="48" y="84" fill="#F3F2EE" font-family="sans-serif" font-size="28" font-weight="700">${title}</text>
  <text x="48" y="110" fill="#8A8D91" font-family="monospace" font-size="13">${subtitle}</text>
  <line x1="48" y1="128" x2="1232" y2="128" stroke="#24272B" stroke-width="1.5"/>`;

const svgFooter = `  <text x="48" y="692" fill="#5F6368" font-family="monospace" font-size="11">OBSERVE. STRUCTURE. UNDERSTAND. · SOURCE-VERIFIED AGAINST ghostesp/Ghost</text>
</svg>`;

function generateSystemArchitectureSvg() {
  const boxes = [
    { y: 155, tag: "01 // FIELD COLLECTION", title: "ESP32 DevKit V1 + GhostESP Firmware", desc: "Passive 802.11 observation capture within hardware/firmware limits (no direct browser link).", color: "#F05E29" },
    { y: 245, tag: "02 // COMPANION EXPORT", title: "GhostESP Companion -> CSV Export", desc: "Exports WiGLE-style or standard CSV files with optional GPS metadata (no live streaming).", color: "#D99621" },
    { y: 335, tag: "03 // APPLICATION & UPLOAD", title: "Next.js 14 + React + TypeScript Workstation", desc: "Routes: /dashboard, /upload, /map, /networks, /surveys, /resilience-lab, /reports, /settings (/login redirects in local mode).", color: "#3E8262" },
    { y: 425, tag: "04 // INGESTION LOGIC", title: "6-Stage Pipeline (hash, parse, normalize, dedup, classify, aggregate)", desc: "File SHA-256 + RFC-4180 parse + BSSID normalization + Observation SHA-256 + Conservative Auth + BSSID aggregation.", color: "#F05E29" },
    { y: 515, tag: "05 // DATA PLATFORM", title: "PostgreSQL (via Supabase Auth/API/RLS) + Local IndexedDB Active", desc: "10-table canonical SQL schema in 0001_initial_schema.sql; WorkspaceProvider defaults to local IndexedDB store.", color: "#3E8262" },
    { y: 605, tag: "06 // INTELLIGENCE EXPERIENCE", title: "Charts, Leaflet + R3F Spatial Field, BSSID Dossiers, Isolated Lab, Reports", desc: "Evidence-grounded analytics, AccuracyMeters uncertainty rings, isolated lab_tests, CSV/JSON/MD/HTML exports.", color: "#8A8D91" },
  ];

  const body = boxes
    .map(
      (b, idx) => `
    <rect x="72" y="${b.y}" width="1136" height="68" fill="#131517" stroke="#24272B" stroke-width="1.5"/>
    <rect x="72" y="${b.y}" width="6" height="68" fill="${b.color}"/>
    <text x="96" y="${b.y + 22}" fill="${b.color}" font-family="monospace" font-size="11" letter-spacing="1.5">${b.tag}</text>
    <text x="96" y="${b.y + 43}" fill="#F3F2EE" font-family="sans-serif" font-size="16" font-weight="600">${b.title}</text>
    <text x="96" y="${b.y + 60}" fill="#8A8D91" font-family="monospace" font-size="11">${b.desc}</text>
    ${idx < boxes.length - 1 ? `<line x1="640" y1="${b.y + 68}" x2="640" y2="${b.y + 90}" stroke="#F05E29" stroke-width="2" marker-end="url(#arrow)"/>` : ""}
    ${idx === 1 ? `<line x1="56" y1="324" x2="1224" y2="324" stroke="#E03A34" stroke-width="1.5" stroke-dasharray="6 4"/><text x="980" y="319" fill="#E03A34" font-family="monospace" font-size="10">TRUST BOUNDARY // CSV UPLOAD</text>` : ""}`
    )
    .join("\n");

  return `${svgHeader("System Architecture & Trust Boundaries", "Hardware collection -> Companion CSV -> Next.js workstation -> PostgreSQL / Supabase")}\n${body}\n${svgFooter}`;
}

function generateIngestionPipelineSvg() {
  const stages = [
    { x: 56, code: "STG-01", title: "File Fingerprint", sub: "sha256Hex(fileBytes)", detail: "Blocks exact file re-upload per workspace" },
    { x: 252, code: "STG-02", title: "RFC-4180 Parse", sub: "splitCsvLine + WiGLE", detail: "Quoted commas, aliases, rejected rows" },
    { x: 448, code: "STG-03", title: "Normalization", sub: "MAC / SSID / GPS", detail: "AA:BB:CC:DD:EE:FF & reject (0,0) GPS" },
    { x: 644, code: "STG-04", title: "Obs Fingerprint", sub: "SHA-256 Row Hash", detail: "Deduplicates rows; retains history" },
    { x: 840, code: "STG-05", title: "Auth Classifier", sub: "Conservative Rules", detail: "[ESS] alone = UNKNOWN (never OPEN)" },
    { x: 1036, code: "STG-06", title: "BSSID Persist", sub: "Upsert + Chunks", detail: "auth_changed, ssid_collision, 500/batch" },
  ];

  const body = stages
    .map(
      (s, i) => `
    <rect x="${s.x}" y="210" width="176" height="230" fill="#131517" stroke="${i === 0 || i === 3 ? "#D99621" : i === 4 ? "#3E8262" : "#24272B"}" stroke-width="2"/>
    <rect x="${s.x}" y="210" width="176" height="32" fill="${i === 0 || i === 3 ? "#D99621" : i === 4 ? "#3E8262" : "#24272B"}"/>
    <text x="${s.x + 12}" y="231" fill="#0B0C0D" font-family="monospace" font-size="12" font-weight="700">${s.code}</text>
    <text x="${s.x + 12}" y="274" fill="#F3F2EE" font-family="sans-serif" font-size="15" font-weight="700">${s.title}</text>
    <text x="${s.x + 12}" y="302" fill="#F05E29" font-family="monospace" font-size="11">${s.sub}</text>
    <text x="${s.x + 12}" y="340" fill="#8A8D91" font-family="sans-serif" font-size="12">${s.detail.slice(0, 26)}</text>
    <text x="${s.x + 12}" y="358" fill="#8A8D91" font-family="sans-serif" font-size="12">${s.detail.slice(26)}</text>
    ${i < 5 ? `<line x1="${s.x + 176}" y1="325" x2="${s.x + 196}" y2="325" stroke="#F05E29" stroke-width="2" marker-end="url(#arrow)"/>` : ""}`
    )
    .join("\n");

  const callout = `
    <rect x="56" y="485" width="1156" height="125" fill="#131517" stroke="#24272B" stroke-width="1.5"/>
    <text x="80" y="518" fill="#D99621" font-family="monospace" font-size="13" font-weight="700">DUAL-FINGERPRINT DISTINCTION</text>
    <text x="80" y="546" fill="#F3F2EE" font-family="monospace" font-size="12">• STG-01 File SHA-256: unique (workspace_id, sha256) on import_files — prevents identical file re-ingestion.</text>
    <text x="80" y="570" fill="#F3F2EE" font-family="monospace" font-size="12">• STG-04 Observation SHA-256: bssid | observedAt | channel | rssi | lat(7dp) | lon(7dp) | rawAuthMode — deduplicates repeated rows.</text>
    <text x="80" y="594" fill="#3E8262" font-family="monospace" font-size="12">• STG-05 Conservative Rule: [ESS] alone -&gt; UNKNOWN | OWE -&gt; ENHANCED_OPEN | WEP/WPA1 -&gt; PROTECTED + DEPRECATED_CRYPTO.</text>`;

  return `${svgHeader("Six-Stage Deterministic CSV Ingestion Pipeline", "Verified against src/lib/pipeline/{hash,csv-parser,normalize,auth-classifier,aggregate,ingest-service}.ts")}\n${body}\n${callout}\n${svgFooter}`;
}

function generateErdSchemaSvg() {
  const tables = [
    { x: 56, y: 160, w: 260, h: 115, name: "profiles", cols: "PK id (uuid -> auth.users) | email, callsign", tag: "RLS: id = auth.uid()" },
    { x: 356, y: 160, w: 260, h: 115, name: "workspaces", cols: "PK id | UNIQUE slug | FK created_by", tag: "RLS: is_workspace_member" },
    { x: 656, y: 160, w: 270, h: 115, name: "workspace_members", cols: "PK id | FK workspace_id, user_id | role", tag: "UNIQUE (workspace_id, user_id)" },
    { x: 56, y: 315, w: 260, h: 120, name: "surveys", cols: "PK id | FK workspace_id | name, started_at", tag: "RLS: workspace scoped" },
    { x: 356, y: 315, w: 260, h: 120, name: "scan_batches", cols: "PK id | FK workspace_id, survey_id", tag: "device_source: GhostESP Companion" },
    { x: 656, y: 315, w: 270, h: 120, name: "import_files", cols: "PK id | FK survey_id, scan_batch_id | sha256", tag: "UNIQUE (workspace_id, sha256)" },
    { x: 966, y: 315, w: 260, h: 120, name: "processing_events", cols: "PK id | FK import_file_id | severity, code", tag: "Audit trail for warnings/rejects" },
    { x: 56, y: 480, w: 360, h: 150, name: "access_points", cols: "PK id | FK workspace_id | bssid, primary_ssid, auth_classification, auth_changed, ssid_collision", tag: "UNIQUE (workspace_id, bssid)" },
    { x: 456, y: 480, w: 470, h: 150, name: "observations", cols: "PK id | FK access_point_id, import_file_id, survey_id | rssi, lat, lon, accuracy_meters, raw_record", tag: "UNIQUE (workspace_id, survey_id, obs_fingerprint)" },
    { x: 966, y: 480, w: 260, h: 150, name: "lab_tests (ISOLATED)", cols: "PK id | FK workspace_id | target_bssid, pmf_policy, pmf_evidence", tag: "NEVER mixed with passive telemetry" },
  ];

  const body = tables
    .map(
      (t) => `
    <rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="#131517" stroke="${t.name.includes("lab_tests") ? "#D99621" : "#3E8262"}" stroke-width="1.5"/>
    <rect x="${t.x}" y="${t.y}" width="${t.w}" height="28" fill="${t.name.includes("lab_tests") ? "#D99621" : "#2B5B44"}"/>
    <text x="${t.x + 12}" y="${t.y + 19}" fill="#F3F2EE" font-family="monospace" font-size="12" font-weight="700">public.${t.name}</text>
    <text x="${t.x + 12}" y="${t.y + 54}" fill="#F3F2EE" font-family="monospace" font-size="11">${t.cols.slice(0, 44)}</text>
    <text x="${t.x + 12}" y="${t.y + 72}" fill="#8A8D91" font-family="monospace" font-size="11">${t.cols.slice(44)}</text>
    <text x="${t.x + 12}" y="${t.y + t.h - 14}" fill="#F05E29" font-family="monospace" font-size="10">${t.tag}</text>`
    )
    .join("\n");

  const note = `
    <rect x="966" y="160" width="260" height="115" fill="#131517" stroke="#24272B" stroke-width="1.5"/>
    <text x="980" y="188" fill="#F05E29" font-family="monospace" font-size="11" font-weight="700">SUPABASE PLATFORM ROLES</text>
    <text x="980" y="210" fill="#F3F2EE" font-family="monospace" font-size="11">• PostgreSQL = Source of Truth</text>
    <text x="980" y="230" fill="#F3F2EE" font-family="monospace" font-size="11">• Auth + PostgREST + RLS SQL</text>
    <text x="980" y="250" fill="#D99621" font-family="monospace" font-size="10">• Local IndexedDB active now</text>`;

  return `${svgHeader("Verified 10-Table PostgreSQL & Supabase ERD", "Derived directly from supabase/migrations/0001_initial_schema.sql (10 tables, 12 indexes, RLS enabled)")}\n${body}\n${note}\n${svgFooter}`;
}

function generateDataFlowSvg() {
  const nodes = [
    { x: 64, y: 270, w: 190, h: 110, title: "ESP32 DevKit V1", sub: "GhostESP Firmware\n(Representative)", c: "#F05E29" },
    { x: 294, y: 270, w: 190, h: 110, title: "GhostESP Companion", sub: "USB-UART Serial\nCSV File Export", c: "#D99621" },
    { x: 524, y: 270, w: 200, h: 110, title: "Next.js /upload", sub: "RFC-4180 + SHA-256\nConservative Auth", c: "#3E8262" },
    { x: 764, y: 270, w: 210, h: 110, title: "Persistence Dual Path", sub: "Supabase PostgreSQL\nor Local IndexedDB", c: "#3E8262" },
    { x: 1014, y: 270, w: 200, h: 110, title: "Workstation Views", sub: "Map / 3D RF / Networks\nReports / Isolated Lab", c: "#8A8D91" },
  ];

  const body = nodes
    .map(
      (n, i) => `
    <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="#131517" stroke="${n.c}" stroke-width="2"/>
    <text x="${n.x + 14}" y="${n.y + 34}" fill="${n.c}" font-family="monospace" font-size="11">STEP 0${i + 1}</text>
    <text x="${n.x + 14}" y="${n.y + 58}" fill="#F3F2EE" font-family="sans-serif" font-size="15" font-weight="700">${n.title}</text>
    <text x="${n.x + 14}" y="${n.y + 82}" fill="#8A8D91" font-family="monospace" font-size="11">${n.sub.split("\n")[0]}</text>
    <text x="${n.x + 14}" y="${n.y + 98}" fill="#8A8D91" font-family="monospace" font-size="11">${n.sub.split("\n")[1]}</text>
    ${i < 4 ? `<line x1="${n.x + n.w}" y1="325" x2="${n.x + n.w + 40}" y2="325" stroke="#F05E29" stroke-width="2" marker-end="url(#arrow)"/>` : ""}`
    )
    .join("\n");

  const guard = `
    <rect x="64" y="450" width="1150" height="90" fill="#131517" stroke="#24272B" stroke-width="1.5"/>
    <text x="88" y="482" fill="#E03A34" font-family="monospace" font-size="12" font-weight="700">VERIFIED BOUNDARIES &amp; DATA-SOURCE HONESTY</text>
    <text x="88" y="506" fill="#F3F2EE" font-family="monospace" font-size="11.5">1. Browser never communicates directly with ESP32; workflow is CSV upload (not live RF streaming).</text>
    <text x="88" y="526" fill="#F3F2EE" font-family="monospace" font-size="11.5">2. GPS coordinates represent receiver observation position; RSSI is signal strength (dBm), never security score.</text>`;

  return `${svgHeader("End-to-End Data Flow Diagram", "Strict boundaries between hardware collection, CSV export, ingestion, and storage")}\n${body}\n${guard}\n${svgFooter}`;
}

fs.writeFileSync(path.join(outDir, "system-architecture.svg"), generateSystemArchitectureSvg());
fs.writeFileSync(path.join(outDir, "ingestion-pipeline.svg"), generateIngestionPipelineSvg());
fs.writeFileSync(path.join(outDir, "verified-erd-schema.svg"), generateErdSchemaSvg());
fs.writeFileSync(path.join(outDir, "data-flow.svg"), generateDataFlowSvg());
console.log("Generated 4 SVG diagrams in assets/diagrams/");
