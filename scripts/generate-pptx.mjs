import fs from "node:fs";
import path from "node:path";
import pptxgen from "pptxgenjs";

const C = {
  bg: "0B0C0D",
  surface: "131517",
  raised: "24272B",
  text: "F3F2EE",
  muted: "8A8D91",
  accent: "F05E29",
  protected: "3E8262",
  unknown: "D99621",
  exposure: "E03A34",
};

const FONT_HEAD = "Space Grotesk";
const FONT_BODY = "Inter";
const FONT_MONO = "JetBrains Mono";

function addChrome(slide, num, total, kicker, title) {
  slide.background = { color: C.bg };
  // Top rule
  slide.addShape("rect", { x: 0.5, y: 0.38, w: 12.33, h: 0.015, fill: { color: C.raised } });
  slide.addText(kicker, {
    x: 0.5,
    y: 0.48,
    w: 9.5,
    h: 0.25,
    fontFace: FONT_MONO,
    fontSize: 9,
    color: C.accent,
    bold: true,
  });
  slide.addText(title, {
    x: 0.5,
    y: 0.72,
    w: 11.2,
    h: 0.45,
    fontFace: FONT_HEAD,
    fontSize: 22,
    color: C.text,
    bold: true,
  });
  // Slide number
  slide.addText(`${String(num).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, {
    x: 11.5,
    y: 0.48,
    w: 1.33,
    h: 0.3,
    fontFace: FONT_MONO,
    fontSize: 10,
    color: C.muted,
    align: "right",
  });
  // Footer
  slide.addShape("rect", { x: 0.5, y: 7.05, w: 12.33, h: 0.015, fill: { color: C.raised } });
  slide.addText("GHOST INTEL // OBSERVE. STRUCTURE. UNDERSTAND.", {
    x: 0.5,
    y: 7.12,
    w: 7.0,
    h: 0.25,
    fontFace: FONT_MONO,
    fontSize: 8.5,
    color: C.muted,
  });
  slide.addText("Tactical Geospatial Wi-Fi Intelligence Workstation", {
    x: 7.5,
    y: 7.12,
    w: 5.33,
    h: 0.25,
    fontFace: FONT_MONO,
    fontSize: 8.5,
    color: C.muted,
    align: "right",
  });
}

function addCard(slide, { x, y, w, h, title, body, accentColor = C.raised, titleColor = C.text }) {
  slide.addShape("rect", {
    x,
    y,
    w,
    h,
    fill: { color: C.surface },
    line: { color: C.raised, width: 1 },
  });
  slide.addShape("rect", { x, y, w: 0.06, h, fill: { color: accentColor } });
  slide.addText(title, {
    x: x + 0.16,
    y: y + 0.1,
    w: w - 0.26,
    h: 0.3,
    fontFace: FONT_HEAD,
    fontSize: 12,
    color: titleColor,
    bold: true,
  });
  slide.addText(body, {
    x: x + 0.16,
    y: y + 0.42,
    w: w - 0.26,
    h: h - 0.5,
    fontFace: FONT_BODY,
    fontSize: 10,
    color: C.muted,
    valign: "top",
  });
}

function maybeImage(slide, imgPath, opts) {
  if (fs.existsSync(imgPath)) {
    slide.addImage({ path: imgPath, ...opts });
    return true;
  }
  return false;
}

async function main() {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = "GHOST INTEL — Engineering Presentation";
  pptx.subject = "Tactical Geospatial Wi-Fi Intelligence & Wireless Security Posture Workstation";
  pptx.author = "404 TEAM NAME NOT FOUND";

  const root = process.cwd();
  const renders = (f) => path.join(root, "assets/renders", f);
  const diagrams = (f) => path.join(root, "assets/diagrams", f);
  const shots = (f) => path.join(root, "public/screenshots", f);

  // SLIDE 1 — Product Reveal
  {
    const s = pptx.addSlide();
    s.background = { color: C.bg };
    s.addText("TEAM // 404 TEAM NAME NOT FOUND   ·   01 // ENGINEERING PRESENTATION", {
      x: 0.6, y: 0.55, w: 7.5, h: 0.25, fontFace: FONT_MONO, fontSize: 10, color: C.accent, bold: true,
    });
    s.addText("GHOST INTEL", {
      x: 0.6, y: 0.9, w: 5.5, h: 0.8, fontFace: FONT_HEAD, fontSize: 42, color: C.text, bold: true,
    });
    s.addText("Tactical Geospatial Wi-Fi Intelligence & Wireless Security Posture Workstation", {
      x: 0.6, y: 1.78, w: 5.3, h: 0.65, fontFace: FONT_HEAD, fontSize: 16, color: C.text,
    });
    s.addText(
      "Transforms passive wireless CSV telemetry exported from GhostESP Companion into structured, searchable, BSSID-indexed intelligence — while preserving raw metadata, disclosing GPS uncertainty, and avoiding unsupported security claims.",
      { x: 0.6, y: 2.55, w: 5.3, h: 1.4, fontFace: FONT_BODY, fontSize: 11.5, color: C.muted }
    );
    s.addShape("rect", { x: 0.6, y: 4.15, w: 5.3, h: 0.6, fill: { color: C.surface }, line: { color: C.accent, width: 1.2 } });
    s.addText("OBSERVE. STRUCTURE. UNDERSTAND.", {
      x: 0.78, y: 4.26, w: 4.9, h: 0.38, fontFace: FONT_HEAD, fontSize: 15, color: C.accent, bold: true,
    });
    s.addText("Hardware: ESP32 DevKit V1 + GhostESP (Representative Schematic)  ·  Pipeline: 6-Stage SHA-256  ·  DB: 10-Table PostgreSQL", {
      x: 0.6, y: 5.0, w: 5.3, h: 0.55, fontFace: FONT_MONO, fontSize: 9.5, color: C.muted,
    });
    s.addText("01 / 10", { x: 11.6, y: 0.55, w: 1.1, h: 0.25, fontFace: FONT_MONO, fontSize: 10, color: C.muted, align: "right" });

    s.addShape("rect", { x: 6.2, y: 0.95, w: 6.55, h: 5.65, fill: { color: C.surface }, line: { color: C.raised, width: 1 } });
    maybeImage(s, renders("scene-esp32.png"), { x: 6.25, y: 1.0, w: 6.45, h: 5.1 });
    s.addText("3D Asset: Representative ESP32 DevKit V1 Schematic (No physical board photo/CAD in repo)", {
      x: 6.3, y: 6.22, w: 6.35, h: 0.3, fontFace: FONT_MONO, fontSize: 8.5, color: C.unknown,
    });
    s.addNotes("Introduce GHOST INTEL, its core mission (OBSERVE. STRUCTURE. UNDERSTAND.), and note explicitly that the ESP32 3D model is a representative schematic model.");
  }

  // SLIDE 2 — The Problem
  {
    const s = pptx.addSlide();
    addChrome(s, 2, 10, "02 // CORE PROBLEM & MOTIVATION", "Why Raw Wireless CSV Exports Are Not an Intelligence Workspace");

    const cards = [
      ["SSID ≠ Identity", "Multiple access points share one SSID, and hidden SSIDs arrive blank or <hidden>. Deduplicating by SSID erases real infrastructure.", C.accent],
      ["Ambiguous AuthMode", "Capability flags like [ESS] alone or blank cells do not prove an open network. Guessing produces false vulnerability claims.", C.unknown],
      ["RSSI ≠ Security", "Received signal strength (dBm) reflects distance, obstructions, and antenna geometry — never encryption strength or compromise.", C.exposure],
      ["Receiver GPS ≠ Router", "CurrentLatitude and CurrentLongitude record where the scanner stood, often with missing AccuracyMeters or (0,0) Null Island fixes.", C.protected],
    ];
    cards.forEach(([t, b, c], idx) => {
      addCard(s, { x: 0.5 + idx * 3.12, y: 1.35, w: 2.98, h: 1.75, title: t, body: b, accentColor: c, titleColor: c });
    });

    s.addTable(
      [
        [
          { text: "RAW CSV INPUT EXAMPLE", options: { fill: C.raised, color: C.text, bold: true, fontFace: FONT_MONO, fontSize: 9.5 } },
          { text: "RAW TABLE HAZARD", options: { fill: C.raised, color: C.exposure, bold: true, fontFace: FONT_MONO, fontSize: 9.5 } },
          { text: "GHOST INTEL STRUCTURED OUTPUT", options: { fill: C.raised, color: C.protected, bold: true, fontFace: FONT_MONO, fontSize: 9.5 } },
        ],
        [
          { text: "aa:bb:cc:dd:ee:02,,[ESS],...,0,0,0,,WIFI", options: { fontFace: FONT_MONO, fontSize: 9, color: C.text } },
          { text: "Hidden SSID dropped; [ESS] misread as OPEN; (0,0) plots in Atlantic", options: { fontFace: FONT_BODY, fontSize: 9.5, color: C.muted } },
          { text: "BSSID AA:BB:CC:DD:EE:02 | <HIDDEN> | UNKNOWN | GPS UNMAPPED", options: { fontFace: FONT_MONO, fontSize: 9, color: C.protected } },
        ],
        [
          { text: "aa:11:22:33:44:06,Lab-IoT,[WPA-PSK-TKIP][ESS],-74,16.4945,80.5011,9", options: { fontFace: FONT_MONO, fontSize: 9, color: C.text } },
          { text: "Legacy TKIP crypto buried in raw capability brackets", options: { fontFace: FONT_BODY, fontSize: 9.5, color: C.muted } },
          { text: "PROTECTED + DEPRECATED_CRYPTO warning | Receiver fix ±9m", options: { fontFace: FONT_MONO, fontSize: 9, color: C.unknown } },
        ],
        [
          { text: "aa:11:22:33:44:01 & :08 sharing Campus-Main-WiFi", options: { fontFace: FONT_MONO, fontSize: 9, color: C.text } },
          { text: "Merged into one row if keyed by SSID; loses per-radio history", options: { fontFace: FONT_BODY, fontSize: 9.5, color: C.muted } },
          { text: "2 distinct BSSIDs preserved | ssid_collision investigative cue", options: { fontFace: FONT_MONO, fontSize: 9, color: C.accent } },
        ],
      ],
      { x: 0.5, y: 3.35, w: 12.33, rowH: [0.42, 0.85, 0.85, 0.85], border: { pt: 1, color: C.raised }, fill: { color: C.surface } }
    );
    s.addNotes("Contrast raw GhostESP/WiGLE CSV exports with structured BSSID-indexed records and explain why uncertainty must be preserved.");
  }

  // SLIDE 3 — Technology Stack Pipeline
  {
    const s = pptx.addSlide();
    addChrome(s, 3, 10, "03 // FROM EDGE CAPTURE TO WIRELESS INTELLIGENCE", "6-Stage Horizontal 3D Technology Pipeline");

    maybeImage(s, renders("scene-techstack.png"), { x: 0.5, y: 1.35, w: 6.8, h: 5.35 });

    const tiers = [
      ["01 Hardware & 02 Firmware", "ESP32 DevKit V1 · NEO-6M GPS · MicroSD Card · Wi-Fi Router · Laptop / PC → GhostESP Revival · ESP-IDF · FreeRTOS · C / C++", C.accent],
      ["03 Field Data Export", "GhostESP Companion · WiGLE-Compatible CSV · MicroSD / USB Transfer", C.unknown],
      ["04 Data Engineering", "TypeScript · RFC-4180 CSV Parser · SHA-256 Hashing · Data Validation & Deduplication · Wireless Security Classifier · Geospatial Processing", C.protected],
      ["05 Backend & Cloud", "Supabase · PostgreSQL · Supabase Authentication · Row Level Security (RLS) · Vercel", C.protected],
      ["06 Workstation & Outputs", "Next.js · React · TypeScript · Three.js · React Three Fiber · Leaflet · Recharts → 2D Map, 3D RF, Analytics, Reports, CSV/JSON", C.muted],
    ];
    tiers.forEach(([t, b, c], idx) => {
      addCard(s, { x: 7.5, y: 1.35 + idx * 1.09, w: 5.33, h: 0.99, title: t, body: b, accentColor: c, titleColor: c });
    });
    s.addNotes("Present the complete left-to-right 6-stage technology pipeline from edge hardware capture to the intelligence workstation.");
  }

  // SLIDE 4 — End-to-End Architecture
  {
    const s = pptx.addSlide();
    addChrome(s, 4, 10, "04 // END-TO-END SYSTEM ARCHITECTURE", "Hardware Collection to Persistent Storage & Workstation UI");
    maybeImage(s, diagrams("system-architecture.png"), { x: 0.5, y: 1.35, w: 7.45, h: 4.19 });
    maybeImage(s, renders("scene-architecture.png"), { x: 8.1, y: 1.35, w: 4.73, h: 2.95 });

    addCard(s, {
      x: 8.1, y: 4.45, w: 4.73, h: 2.35,
      title: "Verified Architecture Boundaries",
      accentColor: C.exposure,
      titleColor: C.exposure,
      body:
        "• No direct browser-to-ESP32 USB/serial link.\n" +
        "• Ingestion workflow is explicit CSV upload (no live RF streaming).\n" +
        "• Next.js App Router + Supabase architecture (no separate custom API server).\n" +
        "• Supabase Storage is optional & currently unused; local IndexedDB fallback active in WorkspaceProvider.tsx.",
    });
    s.addNotes("Walk through the six architectural layers and emphasize the CSV upload trust boundary.");
  }

  // SLIDE 5 — Six-Stage Ingestion Pipeline
  {
    const s = pptx.addSlide();
    addChrome(s, 5, 10, "05 // SIX-STAGE CSV INGESTION PIPELINE", "Separate File-Level Idempotency & Observation-Level Deduplication");
    maybeImage(s, diagrams("ingestion-pipeline.png"), { x: 0.5, y: 1.35, w: 7.45, h: 4.19 });
    maybeImage(s, renders("scene-pipeline.png"), { x: 8.1, y: 1.35, w: 4.73, h: 2.95 });

    addCard(s, {
      x: 8.1, y: 4.45, w: 4.73, h: 2.35,
      title: "Dual-Fingerprint Integrity",
      accentColor: C.unknown,
      titleColor: C.unknown,
      body:
        "• Stage 1 File SHA-256: blocks re-import of identical CSV files per workspace (import_files).\n" +
        "• Stage 4 Observation SHA-256: hashes BSSID | timestamp | channel | rssi | lat(7dp) | lon(7dp) | rawAuthMode to deduplicate rows while retaining multi-observation history.\n" +
        "• Rejected rows & warnings are logged transparently in processing_events.",
    });
    s.addNotes("Explain all 6 stages and ensure viewers distinguish Stage 1 file SHA-256 from Stage 4 observation SHA-256.");
  }

  // SLIDE 6 — Authentication Intelligence
  {
    const s = pptx.addSlide();
    addChrome(s, 6, 10, "06 // CONSERVATIVE AUTHENTICATION INTELLIGENCE", "Four Categories — [ESS] Alone Is Always UNKNOWN, Never OPEN");

    const cats = [
      ["PROTECTED", "Explicit WPA, WPA2, WPA3, RSN, SAE, PSK, EAP, WEP, CCMP, or TKIP indicators. Flags WEP & WPA1/TKIP as deprecated.", C.protected],
      ["ENHANCED_OPEN", "Explicit OWE (Opportunistic Wireless Encryption) without conflicting protected markers.", C.unknown],
      ["OPEN", "Only when metadata explicitly specifies OPEN, OPN, NONE, or UNENCRYPTED.", C.exposure],
      ["UNKNOWN", "Blank, malformed, unrecognized, or capability-only flags like [ESS] alone (never inferred OPEN).", C.muted],
    ];
    cats.forEach(([t, b, c], idx) => {
      addCard(s, { x: 0.5 + idx * 3.12, y: 1.35, w: 2.98, h: 1.85, title: t, body: b, accentColor: c, titleColor: c });
    });

    s.addTable(
      [
        [
          { text: "RAW AuthMode", options: { fill: C.raised, color: C.text, bold: true, fontFace: FONT_MONO, fontSize: 10 } },
          { text: "CLASSIFICATION", options: { fill: C.raised, color: C.text, bold: true, fontFace: FONT_MONO, fontSize: 10 } },
          { text: "DEPRECATED FLAG", options: { fill: C.raised, color: C.text, bold: true, fontFace: FONT_MONO, fontSize: 10 } },
          { text: "RECORDED RATIONALE (auth-classifier.ts)", options: { fill: C.raised, color: C.text, bold: true, fontFace: FONT_MONO, fontSize: 10 } },
        ],
        ["[ESS]", "UNKNOWN", "false", "Capability-only flag \"[ESS]\" does not confirm open authentication."],
        ["\"\" (blank) / null", "UNKNOWN", "false", "AuthMode field is blank; passive telemetry lacks authentication evidence."],
        ["[OWE][ESS]", "ENHANCED_OPEN", "false", "Opportunistic Wireless Encryption (OWE) detected."],
        ["[OPEN][ESS] / NONE", "OPEN", "false", "Explicit unauthenticated indicator (OPEN/NONE) detected."],
        ["[WEP][ESS]", "PROTECTED", "true (WEP)", "Explicit protection indicator + WEP deprecated warning."],
        ["[WPA-PSK-TKIP][ESS]", "PROTECTED", "true (WPA1/TKIP)", "Explicit protection indicator + WPA1/TKIP deprecated warning."],
        ["[WPA2-PSK-CCMP][ESS]", "PROTECTED", "false", "Explicit protection indicators (WPA2, PSK, CCMP)."],
      ].map((row, rIdx) =>
        rIdx === 0
          ? row
          : row.map((cell, cIdx) => ({
              text: cell,
              options: {
                fontFace: cIdx < 3 ? FONT_MONO : FONT_BODY,
                fontSize: 9.5,
                color:
                  cIdx === 1 && cell === "UNKNOWN"
                    ? C.unknown
                    : cIdx === 1 && cell === "OPEN"
                    ? C.exposure
                    : cIdx === 1 && cell === "PROTECTED"
                    ? C.protected
                    : C.text,
              },
            }))
      ),
      { x: 0.5, y: 3.45, w: 12.33, rowH: 0.42, border: { pt: 1, color: C.raised }, fill: { color: C.surface } }
    );
    s.addNotes("Emphasize the critical [ESS]-alone rule and note that classification reflects captured metadata, not password strength or compromise.");
  }

  // SLIDE 7 — Geospatial & 3D RF Intelligence
  {
    const s = pptx.addSlide();
    addChrome(s, 7, 10, "07 // GEOSPATIAL & 3D RF SPATIAL INTELLIGENCE", "Receiver Observation Coordinates, GPS Uncertainty & RSSI Scale");

    maybeImage(s, renders("scene-spatial.png"), { x: 0.5, y: 1.35, w: 7.45, h: 4.65 });
    s.addText("DEMO / SIMULATED 9-ROW CAMPUS SCAN · HEIGHT = 1.5m–18m RSSI VISUALIZATION SCALE", {
      x: 0.5, y: 6.1, w: 7.45, h: 0.3, fontFace: FONT_MONO, fontSize: 9, color: C.unknown,
    });

    addCard(s, {
      x: 8.15, y: 1.35, w: 4.68, h: 1.65,
      title: "Receiver Location ≠ Router Location",
      accentColor: C.accent,
      titleColor: C.accent,
      body: "CurrentLatitude / CurrentLongitude indicate where the receiver recorded an observation. Invalid or (0,0) Null Island fixes stay unmapped; valid fixes render AccuracyMeters uncertainty circles.",
    });
    addCard(s, {
      x: 8.15, y: 3.15, w: 4.68, h: 1.65,
      title: "RSSI Is Not a Security Score",
      accentColor: C.exposure,
      titleColor: C.exposure,
      body: "RSSI (dBm) varies with distance, walls, antenna gain, and orientation. The 3D column height (1.5m–18m via rssiToCadHeight) is strictly a signal visualization scale.",
    });
    addCard(s, {
      x: 8.15, y: 4.95, w: 4.68, h: 1.65,
      title: "Source Data vs. Illustrative Geometry",
      accentColor: C.protected,
      titleColor: C.protected,
      body: "Source data: projected receiver points, AccuracyMeters rings, RSSI, AuthMode. Illustrative: metric reference grid centered at survey centroid (16.4954, 80.5009).",
    });
    s.addNotes("Clarify that the 3D RF Spatial Field uses the clearly marked DEMO/SIMULATED 9-row campus scan and never misrepresents receiver GPS as router locations.");
  }

  // SLIDE 8 — PostgreSQL & Supabase Architecture
  {
    const s = pptx.addSlide();
    addChrome(s, 8, 10, "08 // POSTGRESQL & SUPABASE ARCHITECTURE", "PostgreSQL as Relational Source of Truth · Verified 10-Table Schema");
    maybeImage(s, diagrams("verified-erd-schema.png"), { x: 0.5, y: 1.35, w: 7.55, h: 4.25 });
    maybeImage(s, renders("scene-database.png"), { x: 8.2, y: 1.35, w: 4.63, h: 2.9 });

    addCard(s, {
      x: 8.2, y: 4.4, w: 4.63, h: 2.4,
      title: "Schema & RLS Honesty Status",
      accentColor: C.protected,
      titleColor: C.protected,
      body:
        "• Verified 10 tables & 12 indexes in 0001_initial_schema.sql.\n" +
        "• RLS enabled + is_workspace_member() policies defined in SQL.\n" +
        "• Service-role key is server-only; never exposed in browser code.\n" +
        "• Caveat: WorkspaceProvider.tsx runs local IndexedDB mode by default; live Supabase RLS integration tests are not yet executed.",
    });
    s.addNotes("Explain clearly that Supabase wraps PostgreSQL (Auth, API, RLS) rather than replacing it, and report exact RLS SQL vs runtime status.");
  }

  // SLIDE 9 — Workstation Walkthrough
  {
    const s = pptx.addSlide();
    addChrome(s, 9, 10, "09 // WORKSTATION WALKTHROUGH", "Actual Captured UI Modules from ghostesp/Ghost (Local IndexedDB Mode)");

    const gridShots = [
      ["/dashboard — Command Center", shots("dashboard.png"), 0.5, 1.38],
      ["/upload — Capture Ingestion", shots("upload.png"), 4.65, 1.38],
      ["/map — 2D/3D RF Spatial Field", shots("map.png"), 8.8, 1.38],
      ["/networks — Network Dossier", shots("networks.png"), 0.5, 4.18],
      ["/resilience-lab — Isolated Lab", shots("resilience-lab.png"), 4.65, 4.18],
      ["/reports — Evidence Exports", shots("reports.png"), 8.8, 4.18],
    ];

    gridShots.forEach(([label, imgPath, x, y]) => {
      s.addShape("rect", { x, y, w: 4.02, h: 2.6, fill: { color: C.surface }, line: { color: C.raised, width: 1 } });
      maybeImage(s, imgPath, { x: x + 0.06, y: y + 0.3, w: 3.9, h: 2.22 });
      s.addText(label, { x: x + 0.08, y: y + 0.04, w: 3.86, h: 0.24, fontFace: FONT_MONO, fontSize: 9, color: C.accent, bold: true });
    });
    s.addNotes("Real screenshots captured from ghostesp/Ghost running with the embedded 9-row demo campus scan loaded into local IndexedDB.");
  }

  // SLIDE 10 — Validation, Limitations & Future Scope
  {
    const s = pptx.addSlide();
    addChrome(s, 10, 10, "10 // VALIDATION, LIMITATIONS & FUTURE SCOPE", "Evidence-Backed Verification, Honest Gaps & Next Steps");

    addCard(s, {
      x: 0.5, y: 1.4, w: 3.95, h: 4.35,
      title: "Verified Test Evidence",
      accentColor: C.protected,
      titleColor: C.protected,
      body:
        "• ghostesp/Ghost: 11/11 Vitest unit tests passed (pipeline.test.ts: 8, projection.test.ts: 3) + clean tsc --noEmit.\n\n" +
        "• Presentation App: 9/9 Vitest unit tests passed + Next.js production build verified.\n\n" +
        "• SQL Migration: 10 tables, 12 indexes, and RLS policies verified in 0001_initial_schema.sql.\n\n" +
        "• Sibling Vite Prototype (GHOSTINTEL): 15/15 Vitest tests including 10k-row benchmark.",
    });

    addCard(s, {
      x: 4.68, y: 1.4, w: 3.95, h: 4.35,
      title: "Honest Limitations",
      accentColor: C.unknown,
      titleColor: C.unknown,
      body:
        "• Local IndexedDB Mode Default: WorkspaceProvider.tsx sets isLocalMode=true and middleware.ts redirects /login to /dashboard.\n\n" +
        "• Live RLS Execution: RLS SQL policies exist in migrations, but multi-user live Supabase RLS tests have not been executed.\n\n" +
        "• Hardware Media: No physical ESP32 board photos or firmware capture logs exist in the repo; 3D hardware is a representative schematic.",
    });

    addCard(s, {
      x: 8.86, y: 1.4, w: 3.97, h: 4.35,
      title: "Realistic Next Steps",
      accentColor: C.accent,
      titleColor: C.accent,
      body:
        "1. Enable environment-driven toggle between local IndexedDB mode and live Supabase Auth + session middleware.\n\n" +
        "2. Run automated multi-tenant RLS isolation tests against staged Supabase PostgreSQL.\n\n" +
        "3. Capture physical ESP32 DevKit V1 + GhostESP Revival firmware verification fixtures and real field CSV regression samples.",
    });

    s.addShape("rect", { x: 0.5, y: 5.95, w: 12.33, h: 0.85, fill: { color: C.surface }, line: { color: C.accent, width: 1.2 } });
    s.addText("OBSERVE. STRUCTURE. UNDERSTAND.", {
      x: 0.75, y: 6.12, w: 11.8, h: 0.5, fontFace: FONT_HEAD, fontSize: 22, color: C.accent, bold: true, align: "center",
    });
    s.addNotes("Close with exact verification results, honest limitations, and realistic engineering next steps.");
  }

  const outPath = path.join(root, "GHOST_INTEL_Presentation.pptx");
  await pptx.writeFile({ fileName: outPath });
  console.log("Generated editable PowerPoint deck:", outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
