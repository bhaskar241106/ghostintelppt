"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import type { AuthClassification } from "@/lib/ghost-engine";
import {
  DEMO_ORIGIN,
  DEMO_SPATIAL_NODES,
  type DemoSpatialNode,
} from "@/data/presentation-data";
import { CadCylinder } from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

const POSTURE_COLORS: Record<AuthClassification, string> = {
  OPEN: "#E03A34",
  ENHANCED_OPEN: "#D99621",
  PROTECTED: "#3E8262",
  UNKNOWN: "#8A8D91",
};

const METER_TO_UNIT = 0.06;

function RadarSweepRing({ color }: { color: string }) {
  const ref = React.useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const s = 0.4 + ((t * 0.45) % 1) * 1.4;
    ref.current.scale.set(s, s, 1);
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, 0.55 - ((t * 0.45) % 1) * 0.55);
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
      <ringGeometry args={[0.92, 1.0, 36]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} />
    </mesh>
  );
}

function SpatialNodesContent({
  nodes,
  selectedBssid,
  onSelect,
  showUncertainty,
  showLabels,
  isDark,
}: {
  nodes: DemoSpatialNode[];
  selectedBssid: string;
  onSelect: (bssid: string) => void;
  showUncertainty: boolean;
  showLabels: boolean;
  isDark: boolean;
}) {
  const ringColor = isDark ? "#F05E29" : "#E0531F";

  return (
    <group>
      {/* Centroid Receiver Origin Reticle */}
      <group position={[0, 0.02, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.54, 32]} />
          <meshBasicMaterial color={ringColor} />
        </mesh>
        <RadarSweepRing color={ringColor} />
        <Line
          points={[
            [-1.1, 0.01, 0],
            [1.1, 0.01, 0],
          ]}
          color={ringColor}
          lineWidth={1.4}
        />
        <Line
          points={[
            [0, 0.01, -1.1],
            [0, 0.01, 1.1],
          ]}
          color={ringColor}
          lineWidth={1.4}
        />
        {showLabels && (
          <Html position={[0, 0.48, 0]} center>
            <div className="px-1.5 py-0.5 bg-surface/95 border border-border text-[8.5px] font-mono text-telemetry whitespace-nowrap pointer-events-none">
              CENTROID ({DEMO_ORIGIN.lat}, {DEMO_ORIGIN.lon})
            </div>
          </Html>
        )}
      </group>

      {/* Vertical Normalized RSSI Scale Reference Post (1.5m - 18m visualization scale) */}
      <group position={[-9.5, 0, -9.5]}>
        <Line
          points={[
            [0, 0, 0],
            [0, 4.5, 0],
          ]}
          color={isDark ? "#5F6368" : "#7C7E82"}
          lineWidth={1.5}
        />
        {[0.38, 2.25, 4.5].map((tickY, i) => (
          <Line
            key={i}
            points={[
              [-0.25, tickY, 0],
              [0.25, tickY, 0],
            ]}
            color={ringColor}
            lineWidth={1.5}
          />
        ))}
        {showLabels && (
          <Html position={[0, 4.85, 0]} center>
            <div className="px-1.5 py-0.5 border border-border bg-surface/95 font-mono text-[8px] text-text-secondary whitespace-nowrap">
              1.5m–18m RSSI SCALE (NOT ROUTER HEIGHT)
            </div>
          </Html>
        )}
      </group>

      {nodes.map((node) => {
        const x = node.xMeters * METER_TO_UNIT;
        const z = node.zMeters * METER_TO_UNIT;
        const h = node.heightMeters * 0.25;
        const isSel = selectedBssid === node.bssid;
        const color = POSTURE_COLORS[node.authClassification];
        const accRadius = Math.max(0.4, node.accuracyMeters * METER_TO_UNIT * 1.45);

        return (
          <group key={node.bssid} position={[x, 0, z]}>
            {/* Sharp CAD Hexagonal Signal Tower */}
            <CadCylinder
              args={[0.24, 0.34, h, 6]}
              position={[0, h / 2, 0]}
              color={color}
              edgeColor={isSel ? "#F3F2EE" : color}
              emissive={isSel ? color : "#000000"}
              emissiveIntensity={isSel ? 0.3 : 0}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(node.bssid);
              }}
            />

            {/* Precision Top Cap */}
            <CadCylinder
              args={[0.16, 0.24, 0.12, 6]}
              position={[0, h + 0.06, 0]}
              color={isSel ? ringColor : color}
              edgeColor="#F3F2EE"
            />

            {/* Illustrative Translucent Signal Cone when selected */}
            {isSel && (
              <mesh position={[0, h / 2, 0]}>
                <cylinderGeometry args={[0.04, accRadius * 0.85, h, 24, 1, true]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.14}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Receiver GPS AccuracyMeters Uncertainty Ring */}
            {showUncertainty && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <ringGeometry args={[accRadius * 0.88, accRadius, 36]} />
                <meshBasicMaterial
                  color={isSel ? ringColor : color}
                  transparent
                  opacity={isSel ? 0.92 : 0.45}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {(showLabels || isSel) && (
              <Html position={[0, h + 0.42, 0]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(node.bssid);
                  }}
                  className={`px-1.5 py-0.5 border text-[9px] font-mono whitespace-nowrap bg-surface/95 ${
                    isSel
                      ? "border-telemetry text-telemetry font-bold"
                      : "border-border text-text-primary hover:border-telemetry"
                  }`}
                >
                  {node.isHidden ? "<HIDDEN>" : node.ssid} · {node.rssi} dBm
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function RfSpatialFieldScene({ fullHeight = false }: { fullHeight?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [authFilter, setAuthFilter] = React.useState<AuthClassification | "ALL">("ALL");
  const [selectedBssid, setSelectedBssid] = React.useState<string>(
    DEMO_SPATIAL_NODES[0].bssid
  );
  const [showUncertainty, setShowUncertainty] = React.useState(true);
  const [showLabels, setShowLabels] = React.useState(true);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const visibleNodes = React.useMemo(
    () =>
      authFilter === "ALL"
        ? DEMO_SPATIAL_NODES
        : DEMO_SPATIAL_NODES.filter((n) => n.authClassification === authFilter),
    [authFilter]
  );

  const selected =
    DEMO_SPATIAL_NODES.find((n) => n.bssid === selectedBssid) ??
    DEMO_SPATIAL_NODES[0];

  const handlePreset = (p: CameraPreset) => {
    setPreset(p);
    setPresetTrigger((n) => n + 1);
  };

  return (
    <div className="border border-border bg-surface flex flex-col">
      <SceneToolbar
        preset={preset}
        onPreset={handlePreset}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        badge="DEMO / SIMULATED CAMPUS SCAN"
        extra={
          <div className="flex items-center gap-1 ml-2">
            {(["ALL", "PROTECTED", "ENHANCED_OPEN", "OPEN"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setAuthFilter(f)}
                className={`px-1.5 py-0.5 border ${
                  authFilter === f
                    ? "border-telemetry bg-telemetry/15 text-telemetry"
                    : "border-border bg-bg text-text-secondary"
                }`}
              >
                {f}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowUncertainty((v) => !v)}
              className={`px-1.5 py-0.5 border ${
                showUncertainty
                  ? "border-telemetry text-telemetry"
                  : "border-border text-text-secondary"
              }`}
            >
              GPS RINGS: {showUncertainty ? "ON" : "OFF"}
            </button>
          </div>
        }
      />

      <div className="relative">
        <div className={fullHeight ? "h-[460px] lg:h-[510px]" : "h-[410px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[10.5, 8.2, 10.5]}
            fov={38}
            gridSize={24}
            fallback={
              <div className="p-6 font-mono text-xs">
                STATIC FALLBACK: Demo 3D RF Spatial Field
              </div>
            }
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={[10.5, 8.2, 10.5]}
              topPosition={[0.01, 17.5, 0.01]}
              elevationPosition={[13.5, 2.2, 0.01]}
              target={[0, 1, 0]}
              minDistance={4}
              maxDistance={32}
              autoRotate={autoRotate}
            />
            <SpatialNodesContent
              nodes={visibleNodes}
              selectedBssid={selectedBssid}
              onSelect={setSelectedBssid}
              showUncertainty={showUncertainty}
              showLabels={showLabels}
              isDark={isDark}
            />
          </CadViewportCanvas>
        </div>

        {/* Sleek Floating Observation HUD */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[440px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold text-text-primary">
              {selected.bssid} · {selected.isHidden ? "<HIDDEN>" : selected.ssid}
            </span>
            <span
              className="px-1.5 py-0.5 border font-mono text-[9px]"
              style={{
                borderColor: POSTURE_COLORS[selected.authClassification],
                color: POSTURE_COLORS[selected.authClassification],
              }}
            >
              {selected.authClassification}
            </span>
          </div>
          <div className="font-mono text-[10px] text-text-secondary">
            RSSI: {selected.rssi} dBm (NOT security score) · CH {selected.channel} · Receiver GPS ±{selected.accuracyMeters}m
          </div>
          <div className="font-mono text-[9.5px] text-unknown">
            SOURCE DATA: GPS fix + AccuracyMeters ring · ILLUSTRATIVE: local grid & 1.5–18m RSSI scale.
          </div>
        </div>
      </div>
    </div>
  );
}
