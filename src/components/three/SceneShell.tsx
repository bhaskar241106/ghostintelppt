"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Grid,
  Environment,
  Lightformer,
  ContactShadows,
  Line,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { RotateCcw, Layers, Tag, Orbit } from "lucide-react";

export type CameraPreset = "ISOMETRIC" | "TOP" | "ELEVATION" | "RESET";

export class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function CameraRig({
  preset,
  presetTrigger,
  isoPosition = [10, 7.5, 10],
  topPosition = [0.01, 14, 0.01],
  elevationPosition = [13, 2.2, 0.01],
  target = [0, 0, 0],
  minDistance = 3.2,
  maxDistance = 42,
  autoRotate = false,
}: {
  preset: CameraPreset;
  presetTrigger: number;
  isoPosition?: [number, number, number];
  topPosition?: [number, number, number];
  elevationPosition?: [number, number, number];
  target?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  autoRotate?: boolean;
}) {
  const controlsRef = React.useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPos = React.useRef(new THREE.Vector3(...isoPosition));
  const lookTarget = React.useRef(new THREE.Vector3(...target));
  const animating = React.useRef(false);

  React.useEffect(() => {
    switch (preset) {
      case "TOP":
        targetPos.current.set(...topPosition);
        break;
      case "ELEVATION":
        targetPos.current.set(...elevationPosition);
        break;
      case "ISOMETRIC":
      case "RESET":
      default:
        targetPos.current.set(...isoPosition);
        break;
    }
    lookTarget.current.set(...target);
    animating.current = true;
  }, [preset, presetTrigger, isoPosition, topPosition, elevationPosition, target]);

  useFrame(() => {
    if (!animating.current) return;
    camera.position.lerp(targetPos.current, 0.14);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(lookTarget.current, 0.14);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos.current) < 0.06) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoRotate}
      autoRotateSpeed={0.55}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minDistance={minDistance}
      maxDistance={maxDistance}
    />
  );
}

export function SceneToolbar({
  preset,
  onPreset,
  showLabels,
  onToggleLabels,
  exploded,
  onToggleExploded,
  autoRotate,
  onToggleAutoRotate,
  badge,
  extra,
}: {
  preset: CameraPreset;
  onPreset: (p: CameraPreset) => void;
  showLabels?: boolean;
  onToggleLabels?: () => void;
  exploded?: boolean;
  onToggleExploded?: () => void;
  autoRotate?: boolean;
  onToggleAutoRotate?: () => void;
  badge?: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-border bg-surface/95 text-[10px] font-mono">
      <div className="flex items-center gap-1 flex-wrap">
        {(["ISOMETRIC", "TOP", "ELEVATION"] as CameraPreset[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPreset(p)}
            className={`px-2 py-1 border transition-colors ${
              preset === p
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-bg text-text-secondary hover:text-text-primary"
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPreset("RESET")}
          className="px-2 py-1 border border-border bg-bg text-text-secondary hover:text-text-primary inline-flex items-center gap-1"
          title="Reset camera"
        >
          <RotateCcw className="w-3 h-3" />
          <span>RESET</span>
        </button>
        {onToggleAutoRotate && (
          <button
            type="button"
            onClick={onToggleAutoRotate}
            aria-pressed={autoRotate}
            className={`px-2 py-1 border inline-flex items-center gap-1 transition-colors ${
              autoRotate
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-bg text-text-secondary hover:text-text-primary"
            }`}
            title="Turntable orbit"
          >
            <Orbit className="w-3 h-3" />
            <span>TURNTABLE</span>
          </button>
        )}
        {extra}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {badge && (
          <span className="px-2 py-0.5 border border-unknown/60 bg-unknown/10 text-unknown uppercase tracking-wider">
            {badge}
          </span>
        )}
        {onToggleExploded && (
          <button
            type="button"
            onClick={onToggleExploded}
            aria-pressed={exploded}
            className={`px-2 py-1 border inline-flex items-center gap-1 transition-colors ${
              exploded
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-bg text-text-secondary hover:text-text-primary"
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>{exploded ? "COLLAPSE" : "EXPLODE"}</span>
          </button>
        )}
        {onToggleLabels && (
          <button
            type="button"
            onClick={onToggleLabels}
            aria-pressed={showLabels}
            className={`px-2 py-1 border inline-flex items-center gap-1 transition-colors ${
              showLabels
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-bg text-text-secondary hover:text-text-primary"
            }`}
          >
            <Tag className="w-3 h-3" />
            <span>PINS</span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * AutoCAD-inspired X/Z drafting axes and boundary frame on the floor plane.
 */
function AutoCadAxisGuides({ size, isDark }: { size: number; isDark: boolean }) {
  const half = size * 0.45;
  const muted = isDark ? "#2F3540" : "#C4C0B5";
  return (
    <group position={[0, -0.01, 0]}>
      <Line
        points={[
          [-half, 0, 0],
          [half, 0, 0],
        ]}
        color="#E03A34"
        lineWidth={0.8}
        transparent
        opacity={0.35}
      />
      <Line
        points={[
          [0, 0, -half],
          [0, 0, half],
        ]}
        color="#3E8262"
        lineWidth={0.8}
        transparent
        opacity={0.35}
      />
      <Line
        points={[
          [-half, 0, -half],
          [half, 0, -half],
          [half, 0, half],
          [-half, 0, half],
          [-half, 0, -half],
        ]}
        color={muted}
        lineWidth={0.9}
        transparent
        opacity={0.6}
      />
    </group>
  );
}

export function CadViewportCanvas({
  isDark,
  cameraPosition,
  fov = 33,
  children,
  gridSize = 26,
  fallback,
}: {
  isDark: boolean;
  cameraPosition: [number, number, number];
  fov?: number;
  children: React.ReactNode;
  gridSize?: number;
  fallback: React.ReactNode;
}) {
  const [webglOk, setWebglOk] = React.useState(true);
  React.useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  if (!webglOk) {
    return <>{fallback}</>;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1.5, 2]}
        camera={{ position: cameraPosition, fov, near: 0.1, far: 300 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        style={{ background: isDark ? "#0A0B0D" : "#EFECE4" }}
      >
        {/* Blender-style procedural studio softbox lighting (100% offline, zero external HDR fetches) */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFF7ED"
            position={[0, 10, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[14, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#E0F2FE"
            position={[-10, 4, -6]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#FED7AA"
            position={[10, 3, 8]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[8, 4, 1]}
          />
        </Environment>

        <ambientLight intensity={isDark ? 0.55 : 0.72} />
        <directionalLight
          position={[9, 15, 9]}
          intensity={isDark ? 1.5 : 1.25}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-10, 6, -8]} intensity={0.45} color="#BAE6FD" />

        <ContactShadows
          position={[0, -0.015, 0]}
          opacity={isDark ? 0.55 : 0.35}
          scale={gridSize}
          blur={1.8}
          far={12}
          resolution={512}
          color="#000000"
        />

        <AutoCadAxisGuides size={gridSize} isDark={isDark} />

        <Grid
          args={[gridSize, gridSize]}
          position={[0, -0.02, 0]}
          cellSize={0.5}
          cellThickness={0.45}
          cellColor={isDark ? "#181B21" : "#DCD8CC"}
          sectionSize={2.5}
          sectionThickness={0.95}
          sectionColor={isDark ? "#2D333E" : "#B2AEA1"}
          fadeDistance={42}
          infiniteGrid
        />
        {children}
      </Canvas>
    </WebGLErrorBoundary>
  );
}
