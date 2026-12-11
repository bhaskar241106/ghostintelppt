"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";

/**
 * Box mesh with crisp AutoCAD wireframe edges and PBR Blender-style surface.
 */
export function CadBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  edgeColor = "#6B7280",
  edgeOpacity = 0.85,
  roughness = 0.35,
  metalness = 0.38,
  emissive = "#000000",
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  onClick,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  edgeColor?: string;
  edgeOpacity?: number;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const edgesGeo = React.useMemo(() => {
    const box = new THREE.BoxGeometry(...args);
    const edges = new THREE.EdgesGeometry(box, 12);
    box.dispose();
    return edges;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [args[0], args[1], args[2]]);

  React.useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh
        castShadow
        receiveShadow
        onClick={onClick as unknown as (e: unknown) => void}
      >
        <boxGeometry args={args} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          envMapIntensity={1.15}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={edgeColor}
          transparent={edgeOpacity < 1}
          opacity={edgeOpacity}
        />
      </lineSegments>
    </group>
  );
}

/**
 * Cylinder/prism mesh with crisp AutoCAD edges and studio PBR reflections.
 */
export function CadCylinder({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  edgeColor = "#9CA3AF",
  edgeOpacity = 0.78,
  roughness = 0.32,
  metalness = 0.45,
  emissive = "#000000",
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  onClick,
}: {
  args: [number, number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  edgeColor?: string;
  edgeOpacity?: number;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const edgesGeo = React.useMemo(() => {
    const cyl = new THREE.CylinderGeometry(...args);
    const edges = new THREE.EdgesGeometry(cyl, 22);
    cyl.dispose();
    return edges;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [args[0], args[1], args[2], args[3]]);

  React.useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh
        castShadow
        receiveShadow
        onClick={onClick as unknown as (e: unknown) => void}
      >
        <cylinderGeometry args={args} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          envMapIntensity={1.2}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={edgeColor}
          transparent={edgeOpacity < 1}
          opacity={edgeOpacity}
        />
      </lineSegments>
    </group>
  );
}

/**
 * AutoCAD-style bent leader line connecting a 3D feature to its pin label.
 */
export function CadLeaderLine({
  from,
  to,
  color = "#F05E29",
}: {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
}) {
  const elbow: [number, number, number] = [
    from[0] + (to[0] - from[0]) * 0.35,
    to[1],
    from[2] + (to[2] - from[2]) * 0.35,
  ];
  return <Line points={[from, elbow, to]} color={color} lineWidth={1.2} />;
}

/**
 * Smooth 3D Tube conduit along a Catmull-Rom curve with animated telemetry capsules.
 */
export function ConduitCurve({
  points,
  color = "#F05E29",
  radius = 0.03,
  pulseCount = 2,
  speed = 0.34,
  opacity = 0.7,
}: {
  points: [number, number, number][];
  color?: string;
  radius?: number;
  pulseCount?: number;
  speed?: number;
  opacity?: number;
}) {
  const curve = React.useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(points)]
  );

  const tubeGeo = React.useMemo(
    () => new THREE.TubeGeometry(curve, 36, radius, 10, false),
    [curve, radius]
  );

  React.useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  const pulseRefs = React.useRef<Array<THREE.Mesh | null>>([]);
  const tmpVec = React.useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < pulseCount; i++) {
      const mesh = pulseRefs.current[i];
      if (!mesh) continue;
      const u = (t * speed + i / Math.max(1, pulseCount)) % 1;
      curve.getPointAt(u, tmpVec);
      mesh.position.copy(tmpVec);
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.28}
          metalness={0.55}
        />
      </mesh>
      {Array.from({ length: pulseCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[radius * 2.5, 14, 14]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.85}
            roughness={0.18}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Generates crisp procedural CanvasTexture for PCB silkscreens, RF shields, and labels.
 */
export function useSilkscreenTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  width = 512,
  height = 512,
  deps: unknown[] = []
) {
  const tex = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (ctx) draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  React.useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  return tex;
}
