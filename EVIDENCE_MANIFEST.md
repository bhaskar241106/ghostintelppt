# GHOST INTEL — Evidence & Asset Manifest

This manifest documents every technical claim, source-code verification, database artifact, generated 3D asset, diagram, and visual capture used in the GHOST INTEL presentation and editable PowerPoint deck.

---

## 1. Implementation & Evidence Matrix

| Capability | Status | Verified Source Evidence | Notes / Caveats |
| :--- | :--- | :--- | :--- |
| **6-Stage CSV Ingestion & Deduplication** | `IMPLEMENTED` | `ghostesp/Ghost/src/lib/pipeline/{hash,csv-parser,normalize,auth-classifier,aggregate,ingest-service}.ts` | Verified by 8 unit tests in `pipeline.test.ts`. Separates file SHA-256 from observation SHA-256. |
| **Conservative Auth Classifier** | `IMPLEMENTED` | `ghostesp/Ghost/src/lib/pipeline/auth-classifier.ts` | `[ESS]` alone = `UNKNOWN`; `[OWE]` = `ENHANCED_OPEN`; WEP & WPA1/TKIP flagged deprecated. |
| **Local Metric Projection & 3D RF Viewport** | `IMPLEMENTED` | `ghostesp/Ghost/src/lib/spatial/projection.ts`, `RfCadViewport.tsx` | Verified by 3 unit tests in `projection.test.ts`. Maps RSSI (`-100..-30 dBm`) to `1.5m..18m` visualization scale. |
| **10-Table PostgreSQL Schema & RLS SQL** | `PARTIALLY_WIRED` | `ghostesp/Ghost/supabase/migrations/0001_initial_schema.sql`, `WorkspaceProvider.tsx` | 10 tables, 12 indexes, and RLS policies exist in SQL; `WorkspaceProvider.tsx` defaults to local IndexedDB mode (`isLocalMode: true`). |
| **Workstation Modules (8 routes + `/login`)** | `PARTIALLY_WIRED` | `ghostesp/Ghost/src/app/(workstation)/*/page.tsx`, `middleware.ts` | All pages render in local mode; `middleware.ts` currently redirects `/login` to `/dashboard`. |
| **Isolated Resilience Lab (`lab_tests`)** | `IMPLEMENTED` | `ghostesp/Ghost/src/app/(workstation)/resilience-lab/page.tsx` | Isolated table & UI form with zero packet transmission and zero mixing with passive telemetry. |
| **ESP32 DevKit V1 Hardware Model** | `REPRESENTATIVE` | No board photos, CAD, or firmware dumps in repo | 3D model is explicitly labelled **Representative Schematic Model**; GhostESP Revival v2.2.2 awaits local device verification. |
| **Demo Campus Scan Dataset (9 rows)** | `REPRESENTATIVE` | `ghostesp/Ghost/src/app/(workstation)/upload/page.tsx` (`handleLoadSampleScan`) | Used for Demo RF Spatial Field and Analytics Charts; explicitly labelled `DEMO / SIMULATED`. |
| **Live Supabase RLS Tests & Storage** | `PLANNED` | Not present in Vitest suite or app storage calls | Supabase Storage is optional/unused; multi-tenant live RLS integration tests remain future QA. |

---

## 2. Verified 10-Table PostgreSQL Schema (`0001_initial_schema.sql`)

1. `public.profiles` (RLS enabled)
2. `public.workspaces` (RLS enabled)
3. `public.workspace_members` (RLS enabled, `unique(workspace_id, user_id)`)
4. `public.surveys` (RLS enabled)
5. `public.scan_batches` (RLS enabled, default `'GhostESP Companion'`)
6. `public.import_files` (RLS enabled, `unique(workspace_id, sha256)`)
7. `public.access_points` (RLS enabled, `unique(workspace_id, bssid)`)
8. `public.observations` (RLS enabled, `unique(workspace_id, survey_id, observation_fingerprint)`)
9. `public.processing_events` (RLS enabled)
10. `public.lab_tests` (RLS enabled, strictly isolated from passive telemetry)

---

## 3. Deliverable Assets & Provenance

### 3D Models (Source Builders + Binary `.glb` Exports)
- `src/components/three/Esp32HardwareScene.tsx` + `public/models/esp32-devkit-v1-schematic.glb` — **Illustrative / Representative Schematic**
- `src/components/three/ArchitectureFlowScene.tsx` + `public/models/architecture-flow.glb` — **Architecture Visualization (repo-verified layers)**
- `src/components/three/IngestionPipelineScene.tsx` + `public/models/ingestion-pipeline.glb` — **Pipeline Visualization (verified 6 stages)**
- `src/components/three/DatabaseArchitectureScene.tsx` + `public/models/database-schema.glb` — **Schema Visualization (verified 10 tables)**
- `src/components/three/RfSpatialFieldScene.tsx` + `public/models/rf-spatial-field.glb` — **Generated from 9-row `DEMO / SIMULATED` scan using `projectLatLonToMeters` & `rssiToCadHeight`**

### Standalone Diagrams (`assets/diagrams/`)
- `system-architecture.svg` & `.png` — Verified against `ghostesp/Ghost` layers
- `ingestion-pipeline.svg` & `.png` — Verified against `src/lib/pipeline/`
- `verified-erd-schema.svg` & `.png` — Verified against `supabase/migrations/0001_initial_schema.sql`
- `data-flow.svg` & `.png` — Verified data path & trust boundaries

### Real Application Screenshots (`public/screenshots/`)
- Captured directly from `ghostesp/Ghost` running with its built-in 9-row demo scan loaded into local IndexedDB:
  - `dashboard.png`, `upload.png`, `map.png`, `networks.png`, `surveys.png`, `resilience-lab.png`, `reports.png`, `settings.png`

### Editable PowerPoint Deck
- `GHOST_INTEL_Presentation.pptx` — 10-slide 16:9 editable deck built with `pptxgenjs`, embedding native editable text/tables alongside the rendered 3D scenes, diagrams, and real application screenshots.
