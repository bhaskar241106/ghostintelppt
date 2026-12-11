"use client";

import * as React from "react";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import { CadBox, CadCylinder, ConduitCurve } from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

export interface ArchitectureLayerSpec {
  id: string;
  index: number;
  name: string;
  domain: string;
  boundary: string;
  summary: string;
  truthStatus: string;
  color: string;
}

export const ARCHITECTURE_LAYERS: ArchitectureLayerSpec[] = [
  {
    id: "field",
    index: 0,
    name: "Field Collection",
    domain: "ESP32 DevKit V1 + GhostESP",
    boundary: "External Hardware (Offline RF)",
    summary: "Captures passive 802.11 telemetry. Never connects directly to the browser.",
    truthStatus: "Representative hardware; GhostESP Revival v2.2.2 reported.",
    color: "#F05E29",
  },
  {
    id: "companion",
    index: 1,
    name: "Companion Export",
    domain: "GhostESP Companion → CSV",
    boundary: "Serial-to-File Export",
    summary: "Exports WiGLE-style or standard CSV files. Workflow is CSV upload, not live streaming.",
    truthStatus: "Verified CSV schema in csv-parser.ts.",
    color: "#D99621",
  },
  {
    id: "app",
    index: 2,
    name: "Web Application",
    domain: "Next.js 14 + React + TS",
    boundary: "Trust Boundary: Unvalidated CSV",
    summary: "9 routes (/login through /settings) hosting upload, map, dossiers, lab, and reports.",
    truthStatus: "Implemented; local IndexedDB mode active by default.",
    color: "#3E8262",
  },
  {
    id: "pipeline",
    index: 3,
    name: "Ingestion Engine",
    domain: "6-Stage Deterministic Pipeline",
    boundary: "Validation & Auth Boundary",
    summary: "File SHA-256, RFC-4180 parse, normalization, observation hash, conservative auth, BSSID merge.",
    truthStatus: "Verified by 8 Vitest cases in pipeline.test.ts.",
    color: "#F05E29",
  },
  {
    id: "data",
    index: 4,
    name: "Data Platform",
    domain: "PostgreSQL (Supabase) + IndexedDB",
    boundary: "Workspace-Scoped RLS",
    summary: "PostgreSQL is source of truth (10 tables); Supabase wraps Auth, API, and RLS policies.",
    truthStatus: "10-table SQL + RLS defined; IndexedDB active locally.",
    color: "#3E8262",
  },
  {
    id: "intel",
    index: 5,
    name: "Workstation UI",
    domain: "Maps, 3D RF, Dossiers, Lab, Reports",
    boundary: "Evidence-Grounded Read/Export",
    summary: "Interactive Leaflet/R3F views, isolated lab_tests, and CSV/JSON/MD/HTML exports.",
    truthStatus: "Zero security scoring; receiver GPS ≠ router location.",
    color: "#8A8D91",
  },
];

function FlowSceneContent({
  isDark,
  selectedId,
  onSelect,
  exploded,
  showLabels,
}: {
  isDark: boolean;
  selectedId: string;
  onSelect: (id: string) => void;
  exploded: boolean;
  showLabels: boolean;
}) {
  const gap = exploded ? 3.1 : 2.45;
  const startX = -((ARCHITECTURE_LAYERS.length - 1) * gap) / 2;
  const xs = ARCHITECTURE_LAYERS.map((_, i) => startX + i * gap);
  const accent = isDark ? "#F05E29" : "#E0531F";

  const cardSurface = isDark ? "#131517" : "#FFFFFF";
  const edgeCol = isDark ? "#4B5563" : "#9CA3AF";

  return (
    <group position={[0, 0.25, 0]}>
      {/* Continuous Curved Conduit Tubes Between All 6 Tiers */}
      {xs.slice(0, -1).map((x, idx) => (
        <ConduitCurve
          key={idx}
          points={[
            [x + 0.7, 0.72, 0],
            [(x + xs[idx + 1]) / 2, 0.92, 0],
            [xs[idx + 1] - 0.7, 0.72, 0],
          ]}
          color={idx === 1 ? "#E03A34" : accent}
          radius={0.032}
          pulseCount={2}
          speed={0.38}
        />
      ))}

      {/* Trust Boundary Laser Wall between Companion (1) and Next.js Web Upload (2) */}
      <group position={[(xs[1] + xs[2]) / 2, 0.9, 0]}>
        <CadBox
          args={[0.05, 2.0, 3.1]}
          color="#E03A34"
          edgeColor="#FCA5A5"
          transparent
          opacity={0.22}
        />
        {showLabels && (
          <Html position={[0, 1.28, 0]} center>
            <div className="px-1.5 py-0.5 border border-exposure bg-surface/95 font-mono text-[8px] text-exposure whitespace-nowrap">
              TRUST BOUNDARY // CSV UPLOAD ONLY
            </div>
          </Html>
        )}
      </group>

      {ARCHITECTURE_LAYERS.map((layer, idx) => {
        const x = xs[idx];
        const sel = selectedId === layer.id;
        const yOff = exploded ? (idx % 2 === 0 ? 0.3 : -0.15) : 0;

        return (
          <group
            key={layer.id}
            position={[x, yOff, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(layer.id);
            }}
          >
            {/* Base Plinth */}
            <CadBox
              args={[1.65, 0.22, 2.3]}
              position={[0, 0.11, 0]}
              color={cardSurface}
              edgeColor={sel ? accent : edgeCol}
            />

            {/* Distinct 3D Hardware / Software Geometry per Layer */}
            {idx === 0 && (
              /* Mini ESP32 Hardware Board */
              <group position={[0, 0.34, 0]}>
                <CadBox args={[0.9, 0.1, 1.65]} color="#1B2026" edgeColor={sel ? accent : "#9CA3AF"} />
                <CadBox args={[0.56, 0.18, 0.56]} position={[0, 0.14, -0.35]} color="#A8B0BA" edgeColor={accent} />
                <CadBox args={[0.34, 0.14, 0.3]} position={[0, 0.12, 0.72]} color="#D1D5DB" edgeColor="#F3F4F6" />
              </group>
            )}

            {idx === 1 && (
              /* Companion Host + CSV File Stack */
              <group position={[0, 0.34, 0]}>
                <CadBox args={[1.15, 0.12, 0.85]} position={[0, 0, 0.25]} color="#1E232A" edgeColor={edgeCol} />
                <CadBox args={[1.15, 0.72, 0.08]} position={[0, 0.4, -0.18]} color="#252A33" edgeColor={sel ? accent : "#D99621"} />
                <CadBox args={[0.48, 0.25, 0.58]} position={[0.25, 0.18, 0.35]} color="#D99621" edgeColor="#FDE68A" />
              </group>
            )}

            {idx === 2 && (
              /* Next.js App Tier */
              <group position={[0, 0.48, 0]}>
                <CadBox args={[1.28, 0.55, 1.55]} color={cardSurface} edgeColor={sel ? accent : "#3E8262"} />
                <CadBox args={[1.3, 0.09, 1.57]} position={[0, 0.32, 0]} color="#3E8262" edgeColor="#6EE7B7" />
              </group>
            )}

            {idx === 3 && (
              /* 6-Stage Ingestion Rack (6 mini vertical blades) */
              <group position={[0, 0.56, 0]}>
                {[-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((bx, bIdx) => (
                  <CadBox
                    key={bIdx}
                    args={[0.14, 0.72, 1.4]}
                    position={[bx, 0, 0]}
                    color={bIdx === 0 || bIdx === 3 ? "#D99621" : bIdx === 4 ? "#3E8262" : "#272B33"}
                    edgeColor={sel ? accent : "#6B7280"}
                  />
                ))}
              </group>
            )}

            {idx === 4 && (
              /* PostgreSQL Cylinder Stack inside Supabase Frame */
              <group position={[0, 0.24, 0]}>
                <CadBox
                  args={[1.45, 1.12, 1.65]}
                  position={[0, 0.56, 0]}
                  color="#3E8262"
                  edgeColor="#6EE7B7"
                  transparent
                  opacity={0.14}
                />
                {[0.2, 0.5, 0.8].map((py, pIdx) => (
                  <CadCylinder
                    key={pIdx}
                    args={[0.52, 0.52, 0.22, 24]}
                    position={[0, py, 0]}
                    color={sel ? accent : "#2B5B44"}
                    edgeColor="#86EFAC"
                  />
                ))}
              </group>
            )}

            {idx === 5 && (
              /* Workstation Dual Monitor / 3D Viewport Silhouette */
              <group position={[0, 0.55, 0]}>
                <CadBox args={[1.3, 0.78, 0.1]} position={[0, 0.22, -0.25]} color="#1E293B" edgeColor={sel ? accent : "#94A3B8"} />
                <CadCylinder args={[0.14, 0.24, 0.32, 12]} position={[0, -0.2, 0.15]} color="#334155" edgeColor={edgeCol} />
              </group>
            )}

            {/* Selection Halo */}
            {sel && (
              <Line
                points={[
                  [-0.92, 0.04, -1.25],
                  [0.92, 0.04, -1.25],
                  [0.92, 0.04, 1.25],
                  [-0.92, 0.04, 1.25],
                  [-0.92, 0.04, -1.25],
                ]}
                color={accent}
                lineWidth={2.2}
              />
            )}

            {showLabels && (
              <Html position={[0, 1.62, 0]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(layer.id);
                  }}
                  className={`px-1.5 py-0.5 border text-[9px] font-mono whitespace-nowrap bg-surface/95 ${
                    sel
                      ? "border-telemetry text-telemetry font-bold"
                      : "border-border text-text-primary hover:border-telemetry"
                  }`}
                >
                  0{idx + 1} · {layer.name}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function ArchitectureFlowScene({ fullHeight = false }: { fullHeight?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<string>("pipeline");
  const [exploded, setExploded] = React.useState(false);
  const [showLabels, setShowLabels] = React.useState(true);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const selected =
    ARCHITECTURE_LAYERS.find((l) => l.id === selectedId) ??
    ARCHITECTURE_LAYERS[0];

  const handlePreset = (p: CameraPreset) => {
    setPreset(p);
    setPresetTrigger((n) => n + 1);
  };

  return (
    <div className="border border-border bg-surface flex flex-col">
      <SceneToolbar
        preset={preset}
        onPreset={handlePreset}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        badge="NO DIRECT ESP32-TO-BROWSER LINK · CSV UPLOAD"
      />
      <div className="relative">
        <div className={fullHeight ? "h-[460px] lg:h-[510px]" : "h-[410px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[0, 5.8, 12.6]}
            fov={34}
            gridSize={28}
            fallback={
              <div className="p-6 font-mono text-xs">
                STATIC FALLBACK: 6-Layer Architecture Flow
              </div>
            }
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={[0, 5.8, 12.6]}
              topPosition={[0.01, 15.5, 0.01]}
              elevationPosition={[0, 2.2, 14]}
              target={[0, 0.7, 0]}
              minDistance={5}
              maxDistance={28}
              autoRotate={autoRotate}
            />
            <FlowSceneContent
              isDark={isDark}
              selectedId={selectedId}
              onSelect={setSelectedId}
              exploded={exploded}
              showLabels={showLabels}
            />
          </CadViewportCanvas>
        </div>

        {/* Compact Floating HUD Inspector */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[430px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-telemetry font-semibold">
              LAYER 0{selected.index + 1} // {selected.domain}
            </span>
            <div className="flex gap-1">
              {ARCHITECTURE_LAYERS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedId(l.id)}
                  className={`w-5 h-5 border font-mono text-[9px] ${
                    selectedId === l.id
                      ? "border-telemetry bg-telemetry text-white"
                      : "border-border bg-bg text-text-secondary"
                  }`}
                >
                  {l.index + 1}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-text-primary leading-snug">
            {selected.summary}
          </p>
          <div className="text-[10px] font-mono text-protected">
            {selected.boundary} · {selected.truthStatus}
          </div>
        </div>
      </div>
    </div>
  );
}
