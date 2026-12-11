"use client";

import * as React from "react";
import * as THREE from "three";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import {
  CadBox,
  CadCylinder,
  ConduitCurve,
  useSilkscreenTexture,
} from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

export interface PipelineTechStage {
  id: string;
  num: string;
  title: string;
  items: string[];
  color: string;
}

export const TECH_PIPELINE_STAGES: PipelineTechStage[] = [
  {
    id: "hardware",
    num: "01",
    title: "HARDWARE",
    items: [
      "ESP32 DevKit V1",
      "NEO-6M GPS",
      "MicroSD Card",
      "Wi-Fi Router",
      "Laptop / PC",
    ],
    color: "#F05E29",
  },
  {
    id: "firmware",
    num: "02",
    title: "FIRMWARE",
    items: ["GhostESP Revival", "ESP-IDF", "FreeRTOS", "C / C++"],
    color: "#D99621",
  },
  {
    id: "export",
    num: "03",
    title: "FIELD DATA EXPORT",
    items: [
      "GhostESP Companion",
      "WiGLE-Compatible CSV",
      "MicroSD / USB Transfer",
    ],
    color: "#F05E29",
  },
  {
    id: "engineering",
    num: "04",
    title: "DATA ENGINEERING",
    items: [
      "TypeScript",
      "RFC-4180 CSV Parser",
      "SHA-256 Hashing",
      "Data Validation & Deduplication",
      "Wireless Security Classifier",
      "Geospatial Processing",
    ],
    color: "#3E8262",
  },
  {
    id: "backend",
    num: "05",
    title: "BACKEND & CLOUD",
    items: [
      "Supabase",
      "PostgreSQL",
      "Supabase Authentication",
      "Row Level Security (RLS)",
      "Vercel",
    ],
    color: "#3E8262",
  },
  {
    id: "workstation",
    num: "06",
    title: "INTELLIGENCE WORKSTATION",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "Leaflet",
      "Recharts",
    ],
    color: "#8A8D91",
  },
];

export const FINAL_OUTPUT_CAPABILITIES = [
  "2D Geospatial Mapping",
  "3D RF Visualization",
  "Wireless Security Analytics",
  "Data Insights and Reports",
  "CSV / JSON Export",
];

/** Extruded 3D Supabase Lightning Bolt Logo */
function SupabaseBolt3D({ position }: { position: [number, number, number] }) {
  const geo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.05, 0.45);
    s.lineTo(-0.24, -0.02);
    s.lineTo(-0.02, -0.02);
    s.lineTo(-0.08, -0.45);
    s.lineTo(0.25, 0.04);
    s.lineTo(0.02, 0.04);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    g.center();
    return g;
  }, []);
  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={position} castShadow>
      <meshStandardMaterial color="#3ECF8E" roughness={0.25} metalness={0.45} />
    </mesh>
  );
}

/** 3D React Atom Logo (3 tilted orbital torus rings + glowing nucleus) */
function ReactAtom3D({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} scale={0.78}>
      <mesh castShadow>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color="#61DAFB"
          emissive="#61DAFB"
          emissiveIntensity={0.45}
        />
      </mesh>
      {[0, Math.PI / 3, -Math.PI / 3].map((rot, idx) => (
        <mesh key={idx} rotation={[0.45, 0, rot]}>
          <torusGeometry args={[0.52, 0.036, 12, 36]} />
          <meshStandardMaterial
            color="#61DAFB"
            roughness={0.25}
            metalness={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

/** 3D Plaque Cube with crisp CanvasTexture logo text (TS, C++, N, ESP-IDF, etc.) */
function LogoPlaque3D({
  position,
  bg,
  fg,
  text,
  sub,
  shape = "box",
  size = 0.68,
}: {
  position: [number, number, number];
  bg: string;
  fg: string;
  text: string;
  sub?: string;
  shape?: "box" | "hex" | "disc";
  size?: number;
}) {
  const tex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = fg;
      ctx.font = `bold ${text.length > 4 ? 58 : 96}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, sub ? h * 0.44 : h * 0.52);
      if (sub) {
        ctx.font = "bold 30px monospace";
        ctx.fillText(sub, w / 2, h * 0.76);
      }
    },
    256,
    256,
    [bg, fg, text, sub]
  );

  return (
    <group position={position}>
      {shape === "box" && (
        <>
          <CadBox
            args={[size, size * 0.78, size * 0.28]}
            color={bg}
            edgeColor={fg}
          />
          {tex && (
            <mesh position={[0, 0, size * 0.145]}>
              <planeGeometry args={[size * 0.9, size * 0.7]} />
              <meshStandardMaterial map={tex} roughness={0.35} />
            </mesh>
          )}
        </>
      )}
      {shape === "hex" && (
        <>
          <CadCylinder
            args={[size * 0.54, size * 0.54, 0.22, 6]}
            rotation={[Math.PI / 2, 0, 0]}
            color={bg}
            edgeColor={fg}
          />
          {tex && (
            <mesh position={[0, 0, 0.115]}>
              <circleGeometry args={[size * 0.42, 6]} />
              <meshStandardMaterial map={tex} roughness={0.35} />
            </mesh>
          )}
        </>
      )}
      {shape === "disc" && (
        <>
          <CadCylinder
            args={[size * 0.5, size * 0.5, 0.18, 28]}
            rotation={[Math.PI / 2, 0, 0]}
            color={bg}
            edgeColor={fg}
          />
          {tex && (
            <mesh position={[0, 0, 0.095]}>
              <circleGeometry args={[size * 0.46, 28]} />
              <meshStandardMaterial map={tex} roughness={0.3} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
}

/** Individual item wrapper with miniature 3D pedestal + optional floating name label */
function TechItemNode({
  position,
  label,
  showItemLabel,
  accent,
  children,
}: {
  position: [number, number, number];
  label: string;
  showItemLabel: boolean;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <group position={position}>
      {children}
      {showItemLabel && (
        <Html position={[0, 1.02, 0]} center>
          <div
            className="px-1.5 py-0.5 border bg-surface/95 font-mono text-[8.5px] text-text-primary whitespace-nowrap pointer-events-none shadow-sm"
            style={{ borderColor: accent }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

const STAGE_X = [-14.5, -8.7, -2.9, 2.9, 8.7, 14.5];

function ExpandedTechPipelineContent({
  isDark,
  selectedId,
  onSelect,
  exploded,
  showLabels,
  showItemLabels,
}: {
  isDark: boolean;
  selectedId: string;
  onSelect: (id: string) => void;
  exploded: boolean;
  showLabels: boolean;
  showItemLabels: boolean;
}) {
  const accent = isDark ? "#F05E29" : "#E0531F";
  const padColor = isDark ? "#131517" : "#FFFFFF";
  const edgeCol = isDark ? "#4B5563" : "#9CA3AF";
  const spread = exploded ? 1.24 : 1.0;

  return (
    <group position={[0, 0.15, 0]}>
      {/* Connecting Left-to-Right Telemetry Conduits */}
      {STAGE_X.slice(0, -1).map((x, idx) => (
        <ConduitCurve
          key={idx}
          points={[
            [x + 2.35, 0.55, 0],
            [(x + STAGE_X[idx + 1]) / 2, 0.85, 0],
            [STAGE_X[idx + 1] - 2.35, 0.55, 0],
          ]}
          color={TECH_PIPELINE_STAGES[idx].color}
          radius={0.045}
          pulseCount={2}
          speed={0.38}
        />
      ))}

      {/* STAGE 01: HARDWARE (5 distinct 3D hardware models) */}
      <group
        position={[STAGE_X[0], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("hardware");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "hardware" ? accent : edgeCol}
        />
        {/* 1. ESP32 DevKit V1 */}
        <TechItemNode
          position={[-1.4, 0.35 * spread, -1.1]}
          label="ESP32 DevKit V1"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          <CadBox args={[0.85, 0.09, 1.45]} color="#161A20" edgeColor={accent} />
          <CadBox args={[0.56, 0.16, 0.56]} position={[0, 0.12, -0.35]} color="#A8B0BA" edgeColor="#F3F4F6" />
          <CadBox args={[0.32, 0.14, 0.28]} position={[0, 0.11, 0.62]} color="#D1D5DB" edgeColor="#F9FAFB" />
        </TechItemNode>
        {/* 2. NEO-6M GPS */}
        <TechItemNode
          position={[0, 0.35 * spread, -1.1]}
          label="NEO-6M GPS"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
        >
          <CadBox args={[0.92, 0.09, 0.92]} color="#1D4ED8" edgeColor="#93C5FD" />
          <CadBox args={[0.68, 0.14, 0.68]} position={[0, 0.11, 0]} color="#E2DACB" edgeColor="#F3F4F6" />
          <CadCylinder args={[0.09, 0.09, 0.04, 16]} position={[0, 0.19, 0]} color="#B47B44" edgeColor="#FDE68A" />
        </TechItemNode>
        {/* 3. MicroSD Card */}
        <TechItemNode
          position={[1.4, 0.35 * spread, -1.1]}
          label="MicroSD Card"
          showItemLabel={showItemLabels}
          accent="#D8AE52"
        >
          <CadBox args={[0.72, 0.08, 0.98]} color="#111317" edgeColor="#D8AE52" />
          {[-0.2, -0.07, 0.07, 0.2].map((gx, i) => (
            <CadBox key={i} args={[0.08, 0.03, 0.24]} position={[gx, 0.05, 0.32]} color="#D8AE52" edgeColor="#FEF08A" />
          ))}
        </TechItemNode>
        {/* 4. Wi-Fi Router */}
        <TechItemNode
          position={[-0.95, 0.42 * spread, 1.05]}
          label="Wi-Fi Router"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          <CadBox args={[1.45, 0.28, 0.85]} color="#1F242D" edgeColor="#9CA3AF" />
          <CadCylinder args={[0.04, 0.05, 0.85, 10]} position={[-0.5, 0.52, -0.3]} color="#14171C" edgeColor={accent} />
          <CadCylinder args={[0.04, 0.05, 0.85, 10]} position={[0.5, 0.52, -0.3]} color="#14171C" edgeColor={accent} />
        </TechItemNode>
        {/* 5. Laptop / PC */}
        <TechItemNode
          position={[1.05, 0.42 * spread, 1.05]}
          label="Laptop / PC"
          showItemLabel={showItemLabels}
          accent="#93C5FD"
        >
          <CadBox args={[1.35, 0.09, 0.95]} position={[0, 0, 0.18]} color="#252A33" edgeColor="#9CA3AF" />
          <CadBox
            args={[1.35, 0.88, 0.07]}
            position={[0, 0.44, -0.32]}
            rotation={[-0.18, 0, 0]}
            color="#0F172A"
            edgeColor="#60A5FA"
          />
        </TechItemNode>
      </group>

      {/* STAGE 02: FIRMWARE (4 distinct 3D logos/models) */}
      <group
        position={[STAGE_X[1], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("firmware");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "firmware" ? accent : "#D99621"}
        />
        {/* 1. GhostESP Revival 3D Ghost Sculpture */}
        <TechItemNode
          position={[-1.1, 0.55 * spread, -0.95]}
          label="GhostESP Revival"
          showItemLabel={showItemLabels}
          accent="#F05E29"
        >
          <CadCylinder args={[0.42, 0.48, 0.72, 20]} color="#1A1D24" edgeColor="#F3F2EE" />
          <mesh position={[0, 0.36, 0]} castShadow>
            <sphereGeometry args={[0.42, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#1A1D24" roughness={0.35} />
          </mesh>
          <CadBox args={[0.46, 0.12, 0.1]} position={[0, 0.22, 0.42]} color="#07080A" edgeColor="#F05E29" />
          <mesh position={[0, 0.22, 0.48]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#F05E29" emissive="#F05E29" emissiveIntensity={0.9} />
          </mesh>
        </TechItemNode>
        {/* 2. ESP-IDF 3D Badge */}
        <TechItemNode
          position={[1.1, 0.55 * spread, -0.95]}
          label="ESP-IDF"
          showItemLabel={showItemLabels}
          accent="#E03A34"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#7F1D1D" fg="#FCA5A5" text="IDF" sub="ESP-IDF" shape="hex" size={0.95} />
        </TechItemNode>
        {/* 3. FreeRTOS 3D Scheduler Ring + Tasks */}
        <TechItemNode
          position={[-1.1, 0.55 * spread, 1.05]}
          label="FreeRTOS"
          showItemLabel={showItemLabels}
          accent="#3E8262"
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.42, 0.09, 14, 28]} />
            <meshStandardMaterial color="#3E8262" roughness={0.3} metalness={0.5} />
          </mesh>
          <CadBox args={[0.28, 0.28, 0.28]} position={[0, 0.05, 0]} color="#D99621" edgeColor="#FDE68A" />
        </TechItemNode>
        {/* 4. C / C++ 3D Hexagon Logo */}
        <TechItemNode
          position={[1.1, 0.55 * spread, 1.05]}
          label="C / C++"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1E3A8A" fg="#93C5FD" text="C++" sub="C / C++" shape="hex" size={0.95} />
        </TechItemNode>
      </group>

      {/* STAGE 03: FIELD DATA EXPORT (3 distinct 3D objects) */}
      <group
        position={[STAGE_X[2], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("export");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "export" ? accent : edgeCol}
        />
        {/* 1. GhostESP Companion App Terminal */}
        <TechItemNode
          position={[-1.1, 0.6 * spread, -0.75]}
          label="GhostESP Companion"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          <CadBox args={[1.45, 0.92, 0.12]} color="#161C24" edgeColor={accent} />
          <CadBox args={[1.05, 0.14, 0.08]} position={[-0.08, 0.16, 0.08]} color={accent} edgeColor="#FED7AA" />
          <CadBox args={[0.85, 0.14, 0.08]} position={[-0.18, -0.06, 0.08]} color="#3E8262" edgeColor="#86EFAC" />
        </TechItemNode>
        {/* 2. WiGLE-Compatible CSV 3D Document */}
        <TechItemNode
          position={[1.1, 0.55 * spread, -0.75]}
          label="WiGLE-Compatible CSV"
          showItemLabel={showItemLabels}
          accent="#D99621"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#92400E" fg="#FDE68A" text="CSV" sub="WiGLE" shape="box" size={1.0} />
        </TechItemNode>
        {/* 3. MicroSD / USB Transfer */}
        <TechItemNode
          position={[0, 0.45 * spread, 1.15]}
          label="MicroSD / USB Transfer"
          showItemLabel={showItemLabels}
          accent="#E5E7EB"
        >
          <CadBox args={[1.25, 0.24, 0.72]} position={[-0.25, 0, 0]} color="#1F242D" edgeColor={accent} />
          <CadBox args={[0.55, 0.18, 0.48]} position={[0.62, 0, 0]} color="#D1D5DB" edgeColor="#FFFFFF" metalness={0.88} />
        </TechItemNode>
      </group>

      {/* STAGE 04: DATA ENGINEERING (6 distinct 3D objects/logos) */}
      <group
        position={[STAGE_X[3], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("engineering");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "engineering" ? accent : "#3E8262"}
        />
        {/* 1. TypeScript 3D Logo */}
        <TechItemNode
          position={[-1.4, 0.55 * spread, -1.05]}
          label="TypeScript"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1D4ED8" fg="#FFFFFF" text="TS" shape="box" size={0.85} />
        </TechItemNode>
        {/* 2. RFC-4180 CSV Parser */}
        <TechItemNode
          position={[0, 0.55 * spread, -1.05]}
          label="RFC-4180 CSV Parser"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          {[-0.24, 0, 0.24].map((rz, i) => (
            <CadBox key={i} args={[0.85, 0.14, 0.18]} position={[0, -0.2 + i * 0.22, rz]} color="#252A33" edgeColor={accent} />
          ))}
        </TechItemNode>
        {/* 3. SHA-256 Hashing Crystal */}
        <TechItemNode
          position={[1.4, 0.55 * spread, -1.05]}
          label="SHA-256 Hashing"
          showItemLabel={showItemLabels}
          accent="#D99621"
        >
          <mesh castShadow>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#D99621" roughness={0.22} metalness={0.65} />
          </mesh>
        </TechItemNode>
        {/* 4. Data Validation & Deduplication */}
        <TechItemNode
          position={[-1.4, 0.55 * spread, 1.05]}
          label="Data Validation & Dedup"
          showItemLabel={showItemLabels}
          accent="#3E8262"
        >
          <CadCylinder args={[0.42, 0.24, 0.55, 6]} color="#2B5B44" edgeColor="#86EFAC" />
        </TechItemNode>
        {/* 5. Wireless Security Classifier */}
        <TechItemNode
          position={[0, 0.55 * spread, 1.05]}
          label="Wireless Security Classifier"
          showItemLabel={showItemLabels}
          accent="#3E8262"
        >
          {["#3E8262", "#D99621", "#E03A34", "#8A8D91"].map((c, i) => (
            <CadBox key={i} args={[0.16, 0.55, 0.55]} position={[-0.28 + i * 0.19, 0, 0]} color={c} edgeColor="#F3F2EE" />
          ))}
        </TechItemNode>
        {/* 6. Geospatial Processing Globe */}
        <TechItemNode
          position={[1.4, 0.55 * spread, 1.05]}
          label="Geospatial Processing"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
        >
          <mesh castShadow>
            <sphereGeometry args={[0.38, 16, 12]} />
            <meshStandardMaterial color="#1D4ED8" wireframe />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.46, 0.025, 8, 28]} />
            <meshStandardMaterial color="#F05E29" />
          </mesh>
        </TechItemNode>
      </group>

      {/* STAGE 05: BACKEND & CLOUD (5 distinct 3D logos/models) */}
      <group
        position={[STAGE_X[4], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("backend");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "backend" ? accent : "#3E8262"}
        />
        {/* 1. Supabase 3D Bolt */}
        <TechItemNode
          position={[-1.35, 0.6 * spread, -0.95]}
          label="Supabase"
          showItemLabel={showItemLabels}
          accent="#3ECF8E"
        >
          <SupabaseBolt3D position={[0, 0, 0]} />
        </TechItemNode>
        {/* 2. PostgreSQL 3D Database */}
        <TechItemNode
          position={[0, 0.55 * spread, -0.95]}
          label="PostgreSQL"
          showItemLabel={showItemLabels}
          accent="#93C5FD"
        >
          {[0, 0.24, 0.48].map((py, i) => (
            <CadCylinder key={i} args={[0.46, 0.46, 0.18, 22]} position={[0, py - 0.18, 0]} color="#254E70" edgeColor="#93C5FD" />
          ))}
        </TechItemNode>
        {/* 3. Supabase Authentication */}
        <TechItemNode
          position={[1.35, 0.55 * spread, -0.95]}
          label="Supabase Auth"
          showItemLabel={showItemLabels}
          accent="#3ECF8E"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#064E3B" fg="#6EE7B7" text="AUTH" shape="hex" size={0.86} />
        </TechItemNode>
        {/* 4. Row Level Security (RLS) */}
        <TechItemNode
          position={[-0.95, 0.55 * spread, 1.05]}
          label="Row Level Security (RLS)"
          showItemLabel={showItemLabels}
          accent="#3E8262"
        >
          <CadBox args={[0.92, 0.62, 0.92]} color="#3E8262" edgeColor="#86EFAC" transparent opacity={0.25} />
          <CadCylinder args={[0.18, 0.22, 0.36, 12]} color="#D99621" edgeColor="#FDE68A" />
        </TechItemNode>
        {/* 5. Vercel 3D Triangle Prism */}
        <TechItemNode
          position={[0.95, 0.55 * spread, 1.05]}
          label="Vercel"
          showItemLabel={showItemLabels}
          accent="#F3F2EE"
        >
          <CadCylinder args={[0.02, 0.56, 0.72, 3]} color="#F3F2EE" edgeColor="#FFFFFF" />
        </TechItemNode>
      </group>

      {/* STAGE 06: INTELLIGENCE WORKSTATION (7 distinct 3D logos/models) */}
      <group
        position={[STAGE_X[5], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("workstation");
        }}
      >
        <CadBox
          args={[4.6, 0.16, 4.4]}
          position={[0, 0.08, 0]}
          color={padColor}
          edgeColor={selectedId === "workstation" ? accent : edgeCol}
        />
        {/* 1. Next.js 3D Disc */}
        <TechItemNode
          position={[-1.45, 0.55 * spread, -1.15]}
          label="Next.js"
          showItemLabel={showItemLabels}
          accent="#F3F2EE"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#0B0C0D" fg="#FFFFFF" text="N" sub="NEXT" shape="disc" size={0.88} />
        </TechItemNode>
        {/* 2. React 3D Atom */}
        <TechItemNode
          position={[0, 0.58 * spread, -1.15]}
          label="React"
          showItemLabel={showItemLabels}
          accent="#61DAFB"
        >
          <ReactAtom3D position={[0, 0, 0]} />
        </TechItemNode>
        {/* 3. TypeScript 3D Cube */}
        <TechItemNode
          position={[1.45, 0.55 * spread, -1.15]}
          label="TypeScript"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1D4ED8" fg="#FFFFFF" text="TS" shape="box" size={0.82} />
        </TechItemNode>
        {/* 4. Three.js Wireframe Pyramid */}
        <TechItemNode
          position={[-1.45, 0.55 * spread, 0.25]}
          label="Three.js"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          <mesh castShadow>
            <coneGeometry args={[0.42, 0.68, 3]} />
            <meshStandardMaterial color={accent} wireframe />
          </mesh>
        </TechItemNode>
        {/* 5. React Three Fiber Hybrid */}
        <TechItemNode
          position={[0, 0.55 * spread, 0.25]}
          label="React Three Fiber"
          showItemLabel={showItemLabels}
          accent="#61DAFB"
        >
          <CadCylinder args={[0.25, 0.42, 0.55, 4]} color="#1E293B" edgeColor="#61DAFB" />
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.48, 0.03, 10, 28]} />
            <meshStandardMaterial color={accent} />
          </mesh>
        </TechItemNode>
        {/* 6. Leaflet 3D Map Tile + Leaf */}
        <TechItemNode
          position={[1.45, 0.45 * spread, 0.25]}
          label="Leaflet"
          showItemLabel={showItemLabels}
          accent="#3E8262"
        >
          <CadBox args={[0.85, 0.1, 0.85]} color="#1B2A22" edgeColor="#3E8262" />
          <CadCylinder args={[0.04, 0.28, 0.48, 6]} position={[0, 0.28, 0]} color="#3E8262" edgeColor="#86EFAC" />
        </TechItemNode>
        {/* 7. Recharts 3D Bar Chart */}
        <TechItemNode
          position={[0, 0.42 * spread, 1.45]}
          label="Recharts"
          showItemLabel={showItemLabels}
          accent={accent}
        >
          <CadBox args={[0.22, 0.45, 0.22]} position={[-0.3, 0.1, 0]} color="#F05E29" edgeColor="#FED7AA" />
          <CadBox args={[0.22, 0.72, 0.22]} position={[0, 0.23, 0]} color="#D99621" edgeColor="#FDE68A" />
          <CadBox args={[0.22, 0.56, 0.22]} position={[0.3, 0.15, 0]} color="#3E8262" edgeColor="#86EFAC" />
        </TechItemNode>
      </group>

      {/* Stage Floating Headers + Selection Halos */}
      {TECH_PIPELINE_STAGES.map((stage, idx) => {
        const x = STAGE_X[idx];
        const sel = selectedId === stage.id;
        return (
          <group key={stage.id} position={[x, 0, 0]}>
            {sel && (
              <Line
                points={[
                  [-2.45, 0.04, -2.35],
                  [2.45, 0.04, -2.35],
                  [2.45, 0.04, 2.35],
                  [-2.45, 0.04, 2.35],
                  [-2.45, 0.04, -2.35],
                ]}
                color={accent}
                lineWidth={2.4}
              />
            )}
            {showLabels && (
              <Html position={[0, 1.88, -2.2]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(stage.id);
                  }}
                  className={`px-2 py-0.5 border text-[9.5px] font-mono whitespace-nowrap bg-surface/95 ${
                    sel
                      ? "border-telemetry text-telemetry font-bold"
                      : "border-border text-text-primary hover:border-telemetry"
                  }`}
                >
                  {stage.num} · {stage.title}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function TechStackScene({ fullHeight = false }: { fullHeight?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<string>("all");
  const [exploded, setExploded] = React.useState(true);
  const [showLabels, setShowLabels] = React.useState(true);
  const [showItemLabels, setShowItemLabels] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const focusedIdx = TECH_PIPELINE_STAGES.findIndex((s) => s.id === selectedId);
  const selected =
    focusedIdx >= 0
      ? TECH_PIPELINE_STAGES[focusedIdx]
      : TECH_PIPELINE_STAGES[0];

  const targetX = focusedIdx >= 0 ? STAGE_X[focusedIdx] : 0;
  const isoPos: [number, number, number] =
    focusedIdx >= 0 ? [targetX, 5.2, 7.2] : [0, 8.8, 22.5];
  const topPos: [number, number, number] =
    focusedIdx >= 0 ? [targetX + 0.01, 9.5, 0.01] : [0.01, 24, 0.01];
  const elevPos: [number, number, number] =
    focusedIdx >= 0 ? [targetX, 2.2, 8.5] : [0, 3.2, 23.5];

  const handleSelectStage = (id: string) => {
    setSelectedId(id);
    setShowItemLabels(id !== "all");
    setPreset("ISOMETRIC");
    setPresetTrigger((n) => n + 1);
  };

  const handlePreset = (p: CameraPreset) => {
    if (p === "RESET") {
      setSelectedId("all");
      setShowItemLabels(false);
    }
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
        badge="CLICK STAGE 01–06 TO ZOOM INTO 3D LOGOS"
        extra={
          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => handleSelectStage("all")}
              className={`px-1.5 py-0.5 border ${
                selectedId === "all"
                  ? "border-telemetry bg-telemetry/15 text-telemetry"
                  : "border-border bg-bg text-text-secondary"
              }`}
            >
              OVERVIEW
            </button>
            {TECH_PIPELINE_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectStage(st.id)}
                className={`px-1.5 py-0.5 border ${
                  selectedId === st.id
                    ? "border-telemetry bg-telemetry text-white"
                    : "border-border bg-bg text-text-secondary hover:text-text-primary"
                }`}
              >
                {st.num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowItemLabels((v) => !v)}
              className={`px-1.5 py-0.5 border ${
                showItemLabels
                  ? "border-protected text-protected"
                  : "border-border text-text-secondary"
              }`}
            >
              3D ITEM TAGS
            </button>
          </div>
        }
      />
      <div className="relative">
        <div className={fullHeight ? "h-[450px] lg:h-[500px]" : "h-[400px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[0, 8.8, 22.5]}
            fov={34}
            gridSize={40}
            fallback={
              <div className="p-6 font-mono text-xs">
                STATIC FALLBACK: 6-Stage Edge-to-Intelligence 3D Technology Pipeline
              </div>
            }
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={isoPos}
              topPosition={topPos}
              elevationPosition={elevPos}
              target={[targetX, 0.5, 0]}
              minDistance={4}
              maxDistance={38}
              autoRotate={autoRotate}
            />
            <ExpandedTechPipelineContent
              isDark={isDark}
              selectedId={selectedId}
              onSelect={handleSelectStage}
              exploded={exploded}
              showLabels={showLabels}
              showItemLabels={showItemLabels}
            />
          </CadViewportCanvas>
        </div>

        {/* Sleek Stage & Outputs HUD */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[540px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-telemetry font-semibold">
              {selectedId === "all"
                ? "OVERVIEW // ALL 6 STAGES (CLICK 01–06 TO ZOOM)"
                : `STAGE ${selected.num} // ${selected.title}`}
            </span>
          </div>
          {selectedId !== "all" && (
            <div className="flex flex-wrap gap-1">
              {selected.items.map((tech) => (
                <span
                  key={tech}
                  className="px-1.5 py-0.5 border border-border bg-bg font-mono text-[10px] text-text-primary"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          <div className="pt-1 border-t border-border-subtle flex flex-wrap gap-1 items-center font-mono text-[9px] text-text-secondary">
            <span className="text-protected font-semibold">OUTPUTS:</span>
            {FINAL_OUTPUT_CAPABILITIES.map((cap) => (
              <span key={cap} className="px-1 py-0.5 bg-bg border border-border-subtle">
                {cap}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
