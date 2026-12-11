# GHOST INTEL — Engineering Presentation & 3D Architecture Explorer

**Tactical Geospatial Wi-Fi Intelligence & Wireless Security Posture Workstation**  
*OBSERVE. STRUCTURE. UNDERSTAND.*

This project delivers the interactive Next.js + Three.js engineering presentation, standalone 3D assets (`.glb`), architectural diagrams (`.svg` / `.png`), and editable PowerPoint deck (`GHOST_INTEL_Presentation.pptx`) for **GHOST INTEL**, grounded strictly in the verified source repositories (`ghostesp/Ghost` and sibling prototype `GHOSTINTEL`).

---

## Key Capabilities & Presentation Modes

- **10-Slide Guided 3D Presentation**:
  1. Product Reveal & Sharp CAD-Detailed ESP32 DevKit V1 Schematic (with silkscreen, UART/LDO, USB, headers, and interactive component HUD)
  2. Core Problem & Interactive Raw-CSV-to-Structured-Intel Transformer
  3. Objectives, Engineering Philosophy & Logical Entity Boundaries
  4. 3D End-to-End Hardware-to-Software Architecture (3D Scene B with curved telemetry conduits & trust boundary gate)
  5. 3D Six-Stage Deterministic CSV Ingestion Pipeline (3D Scene C with mechanically distinct stages)
  6. Conservative Authentication Intelligence & Live `[ESS]` Classifier Sandbox
  7. 3D RF Spatial Field, Receiver GPS Uncertainty Rings & `1.5m–18m` RSSI Scale (`DEMO / SIMULATED`, 3D Scene E)
  8. 3D PostgreSQL Core, Supabase RLS Perimeter & Verified 10-Table Schema (3D Scene D with FK conduits & isolated `lab_tests` vault)
  9. Workstation Walkthrough (real UI captures from `ghostesp/Ghost` + demo charts)
  10. Validation Evidence, Honest Limitations & Future Scope
- **Welcome Preloader (`404 TEAM NAME NOT FOUND`)**: Volumetric smoke canvas + Ghost arrival animation + auto-triggered scary procedural Web Audio soundscape (`sound-fx.ts`).
- **Groq AI Q&A Chatbot (`C` shortcut or `ASK AI`)**: Slide-aware interactive Q&A powered by Groq (`openai/gpt-oss-120b`) with grounded offline fallback.
- **AutoCAD & Blender Studio 3D Pipeline**: Procedural studio softbox lighting (`Environment` + `Lightformer`), `ContactShadows`, AutoCAD drafting axis guides, bent leader callouts, and `TURNTABLE` orbit toggle.
- **Dual Industrial Themes (`T` toggle)**: *Tactical Obsidian* (dark) and *Field Dossier* (light) with semantic posture tokens (`PROTECTED`, `ENHANCED_OPEN`, `UNKNOWN`, `OPEN`).
- **Keyboard Shortcuts**: `←` / `→` (navigate slides), `C` (Q&A Chatbot), `G` (slide index modal), `N` (speaker notes drawer), `Home` / `End`.

---

## Tech Stack

- **Browser Presentation**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Three.js, `@react-three/fiber`, `@react-three/drei`, `recharts`, `lucide-react`, `next-themes`
- **Testing**: Vitest
- **Asset & Deck Export**: Node.js + Three.js `GLTFExporter` (`.glb`), headless Chrome via `puppeteer-core` (PNG diagram/3D/UI captures), and `pptxgenjs` (editable `.pptx`)

---

## Setup & Commands

```bash
# 1. Install dependencies (Node.js 20+ recommended)
npm install

# 2. Run unit tests (classifier, normalizers, projection, dataset integrity)
npm test

# 3. Typecheck and build production Next.js bundle
npm run typecheck
npm run build

# 4. Run development or production server
npm run dev     # http://localhost:3030
npm run start   # http://localhost:3030
```

### Asset & PowerPoint Regeneration Scripts

```bash
# Export 5 binary .glb 3D assets to public/models/
npm run export:3d

# Generate 4 standalone SVG diagrams in assets/diagrams/
npm run export:diagrams

# Capture PNG renders & ghostesp/Ghost screenshots, then build editable .pptx
node scripts/capture-visuals.mjs
npm run export:pptx
```

### Environment Variables

This presentation application runs offline with zero required environment variables.  
For the underlying **GHOST INTEL Workstation** (`ghostesp/Ghost`), Supabase configuration uses:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key # Server-side only; never expose to browser
```

---

## Known Limitations & Truth Boundaries

1. **Local IndexedDB Runtime Default**: In `ghostesp/Ghost`, `WorkspaceProvider.tsx` currently sets `isLocalMode: true` (using IndexedDB `ghost_intel_local`), and `middleware.ts` redirects `/login` to `/dashboard`.
2. **Supabase RLS Execution**: All 10 tables and RLS policies are authored in `supabase/migrations/0001_initial_schema.sql`, but live multi-tenant Supabase RLS integration tests are not part of the offline Vitest suite.
3. **Representative Hardware & Demo Telemetry**: No physical ESP32 board photos or firmware logs exist in the repository; the 3D ESP32 DevKit V1 model is explicitly labelled a **Representative Schematic Model**, and the 9-row campus scan is explicitly marked **DEMO / SIMULATED**.
4. **No Live RF Streaming or Security Scoring**: GHOST INTEL ingests exported CSV files only; RSSI is strictly received signal strength (dBm), and GPS coordinates represent receiver observation positions rather than physical router locations.
