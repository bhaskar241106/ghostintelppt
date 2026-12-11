"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import { PIPELINE_STAGES } from "@/data/presentation-data";
import { CadBox, CadCylinder, ConduitCurve } from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

function StageScannerBeam({
  selectedStage,
  exploded,
}: {
  selectedStage: number;
  exploded: boolean;
}) {
  const ref = React.useRef<THREE.Group>(null);
  const gap = exploded ? 3.0 : 2.35;
  const startX = -((PIPELINE_STAGES.length - 1) * gap) / 2;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const targetX = startX + (selectedStage - 1) * gap;
    ref.current.position.x = THREE.MathUtils.lerp(
      ref.current.position.x,
      targetX,
      0.15
    );
    ref.current.position.y = 1.9 + Math.sin(t * 2.4) * 0.05;
    ref.current.rotation.y = t * 0.9;
  });

  return (
    <group ref={ref} position={[startX, 1.9, 0]}>
      <mesh>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color="#F05E29"
          emissive="#F05E29"
          emissiveIntensity={0.65}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function PipelineModulesContent({
  isDark,
  selectedId,
  onSelect,
  exploded,
  showLabels,
}: {
  isDark: boolean;
  selectedId: number;
  onSelect: (id: number) => void;
  exploded: boolean;
  showLabels: boolean;
}) {
  const gap = exploded ? 3.0 : 2.35;
  const startX = -((PIPELINE_STAGES.length - 1) * gap) / 2;
  const xs = PIPELINE_STAGES.map((_, i) => startX + i * gap);
  const accent = isDark ? "#F05E29" : "#E0531F";
  const bodyCol = isDark ? "#131517" : "#FFFFFF";
  const edgeCol = isDark ? "#4B5563" : "#9CA3AF";

  return (
    <group position={[0, 0.2, 0]}>
      {/* Inter-stage curved telemetry conduits */}
      {xs.slice(0, -1).map((x, idx) => (
        <ConduitCurve
          key={idx}
          points={[
            [x + 0.68, 0.72, 0],
            [(x + xs[idx + 1]) / 2, 0.85, 0],
            [xs[idx + 1] - 0.68, 0.72, 0],
          ]}
          color={idx === 0 || idx === 3 ? "#D99621" : accent}
          radius={0.028}
          pulseCount={2}
          speed={0.42}
        />
      ))}

      <StageScannerBeam selectedStage={selectedId} exploded={exploded} />

      {PIPELINE_STAGES.map((stage, idx) => {
        const x = xs[idx];
        const sel = selectedId === stage.id;
        const isHash = stage.id === 1 || stage.id === 4;
        const yOff = exploded && isHash ? 0.42 : 0;

        return (
          <group
            key={stage.id}
            position={[x, yOff, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(stage.id);
            }}
          >
            {/* Stage Plinth */}
            <CadBox
              args={[1.6, 0.16, 1.9]}
              position={[0, 0.08, 0]}
              color={bodyCol}
              edgeColor={sel ? accent : edgeCol}
            />

            {/* Distinct mechanical/logical 3D mechanism per stage */}
            {stage.id === 1 && (
              /* STG-01: File SHA-256 Prism + Duplicate Blocker Gate */
              <group position={[0, 0.72, 0]}>
                <CadCylinder
                  args={[0.52, 0.52, 0.95, 6]}
                  color={sel ? accent : "#D99621"}
                  edgeColor="#FDE68A"
                />
                <CadBox
                  args={[0.12, 1.05, 1.45]}
                  position={[0.62, 0, 0]}
                  color="#E03A34"
                  edgeColor="#FCA5A5"
                  transparent
                  opacity={0.45}
                />
              </group>
            )}

            {stage.id === 2 && (
              /* STG-02: RFC-4180 CSV Row Splitter + WiGLE Header Reader */
              <group position={[0, 0.68, 0]}>
                <CadBox
                  args={[1.25, 0.18, 1.4]}
                  position={[0, 0.35, 0]}
                  color="#272B33"
                  edgeColor={sel ? accent : "#9CA3AF"}
                />
                {[-0.4, 0, 0.4].map((rz, rIdx) => (
                  <CadBox
                    key={rIdx}
                    args={[1.15, 0.14, 0.28]}
                    position={[0, -0.15 + rIdx * 0.18, rz]}
                    color={rIdx === 2 ? "#E03A34" : "#3E8262"}
                    edgeColor="#D1D5DB"
                  />
                ))}
              </group>
            )}

            {stage.id === 3 && (
              /* STG-03: Normalizer Matrix (MAC, SSID, Timestamp, Null Island (0,0) Rejector) */
              <group position={[0, 0.65, 0]}>
                {[
                  [-0.36, -0.36],
                  [0.36, -0.36],
                  [-0.36, 0.36],
                  [0.36, 0.36],
                ].map(([nx, nz], nIdx) => (
                  <CadBox
                    key={nIdx}
                    args={[0.52, 0.78, 0.52]}
                    position={[nx, 0, nz]}
                    color={nIdx === 3 ? "#D99621" : bodyCol}
                    edgeColor={sel ? accent : "#6B7280"}
                  />
                ))}
              </group>
            )}

            {stage.id === 4 && (
              /* STG-04: Observation SHA-256 Hasher (distinct from File SHA-256!) */
              <group position={[0, 0.72, 0]}>
                <CadCylinder
                  args={[0.45, 0.58, 0.95, 8]}
                  color={sel ? accent : "#D99621"}
                  edgeColor="#FDE68A"
                />
                <CadCylinder
                  args={[0.62, 0.62, 0.12, 8]}
                  position={[0, -0.35, 0]}
                  color="#1E293B"
                  edgeColor="#D99621"
                />
              </group>
            )}

            {stage.id === 5 && (
              /* STG-05: Conservative Auth Classifier 4-Way Diverter ([ESS] -> UNKNOWN!) */
              <group position={[0, 0.68, 0]}>
                <CadBox
                  args={[1.25, 0.85, 1.4]}
                  color={bodyCol}
                  edgeColor={sel ? accent : "#3E8262"}
                />
                {/* Four classification bars: PROTECTED, ENHANCED_OPEN, OPEN, UNKNOWN */}
                {[
                  [-0.45, "#3E8262"],
                  [-0.15, "#D99621"],
                  [0.15, "#E03A34"],
                  [0.45, "#8A8D91"],
                ].map(([cz, col], bIdx) => (
                  <CadBox
                    key={bIdx}
                    args={[0.95, 0.22, 0.18]}
                    position={[0, 0.52, cz as number]}
                    color={col as string}
                    edgeColor="#F3F2EE"
                  />
                ))}
              </group>
            )}

            {stage.id === 6 && (
              /* STG-06: BSSID Aggregation Funnel + Chunked Persistence */
              <group position={[0, 0.7, 0]}>
                <CadCylinder
                  args={[0.65, 0.35, 0.55, 6]}
                  position={[0, 0.28, 0]}
                  color={sel ? accent : "#3E8262"}
                  edgeColor="#86EFAC"
                />
                <CadBox
                  args={[1.1, 0.35, 1.25]}
                  position={[0, -0.25, 0]}
                  color="#2B5B44"
                  edgeColor="#86EFAC"
                />
              </group>
            )}

            {sel && (
              <Line
                points={[
                  [-0.88, 0.03, -1.04],
                  [0.88, 0.03, -1.04],
                  [0.88, 0.03, 1.04],
                  [-0.88, 0.03, 1.04],
                  [-0.88, 0.03, -1.04],
                ]}
                color={accent}
                lineWidth={2.2}
              />
            )}

            {showLabels && (
              <Html position={[0, 1.56, 0]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(stage.id);
                  }}
                  className={`px-1.5 py-0.5 border text-[9px] font-mono whitespace-nowrap bg-surface/95 ${
                    sel
                      ? "border-telemetry text-telemetry font-bold"
                      : "border-border text-text-primary hover:border-telemetry"
                  }`}
                >
                  {stage.code} · {stage.name.split(" ")[0]}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function IngestionPipelineScene({ fullHeight = false }: { fullHeight?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<number>(1);
  const [exploded, setExploded] = React.useState(false);
  const [showLabels, setShowLabels] = React.useState(true);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const stage =
    PIPELINE_STAGES.find((s) => s.id === selectedId) ?? PIPELINE_STAGES[0];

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
        badge="AMBER MODULES = TWO INDEPENDENT SHA-256 FINGERPRINTS"
      />
      <div className="relative">
        <div className={fullHeight ? "h-[460px] lg:h-[510px]" : "h-[410px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[0, 5.8, 12.2]}
            fov={34}
            gridSize={26}
            fallback={
              <div className="p-6 font-mono text-xs">
                STATIC FALLBACK: 6-Stage CSV Ingestion Pipeline
              </div>
            }
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={[0, 5.8, 12.2]}
              topPosition={[0.01, 14.8, 0.01]}
              elevationPosition={[0, 2.1, 13.5]}
              target={[0, 0.85, 0]}
              minDistance={4.5}
              maxDistance={26}
              autoRotate={autoRotate}
            />
            <PipelineModulesContent
              isDark={isDark}
              selectedId={selectedId}
              onSelect={setSelectedId}
              exploded={exploded}
              showLabels={showLabels}
            />
          </CadViewportCanvas>
        </div>

        {/* Concise Floating Stage HUD */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[460px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-telemetry font-semibold">
              {stage.code} // {stage.name}
            </span>
            <div className="flex gap-1">
              {PIPELINE_STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`w-5 h-5 border font-mono text-[9px] ${
                    selectedId === s.id
                      ? "border-telemetry bg-telemetry text-white"
                      : "border-border bg-bg text-text-secondary"
                  }`}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-text-primary leading-snug">
            {stage.purpose}
          </p>
          <div className="text-[10px] font-mono text-text-secondary">
            <span className="text-protected">OUT:</span> {stage.output}
          </div>
          <div className="text-[10px] font-mono text-exposure">
            GUARD: {stage.failureHandling}
          </div>
        </div>
      </div>
    </div>
  );
}
