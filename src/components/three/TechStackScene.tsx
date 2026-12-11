"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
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

/** Machined CAD Stage Basepad with 512x512 engineering grid silkscreen, corner standoffs & conduit bulkheads */
function StagePlinth({
  stageNum,
  stageColor,
  padColor,
  edgeColor,
  isDark,
  hasLeftPort,
  hasRightPort,
}: {
  stageNum: string;
  stageColor: string;
  padColor: string;
  edgeColor: string;
  isDark: boolean;
  hasLeftPort: boolean;
  hasRightPort: boolean;
}) {
  const deckTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = isDark ? "#13161B" : "#F7F5EE";
      ctx.fillRect(0, 0, w, h);

      // Subtle CAD engineering grid
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.06)" : "rgba(17,24,39,0.07)";
      ctx.lineWidth = 1.5;
      const step = w / 12;
      for (let i = 1; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 14);
        ctx.lineTo(i * step, h - 14);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(14, i * step);
        ctx.lineTo(w - 14, i * step);
        ctx.stroke();
      }

      // Perimeter datum frame
      ctx.strokeStyle = stageColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      // Corner datum crosshairs
      ctx.strokeStyle = isDark ? "#9CA3AF" : "#4B5563";
      ctx.lineWidth = 2;
      [
        [34, 34],
        [w - 34, 34],
        [34, h - 34],
        [w - 34, h - 34],
      ].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy);
        ctx.lineTo(cx + 10, cy);
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx, cy + 10);
        ctx.stroke();
      });

      // Center stage watermark & corner code
      ctx.fillStyle = stageColor;
      ctx.font = "bold 26px monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(`STG-${stageNum}`, 28, h - 24);
    },
    512,
    512,
    [isDark, stageColor, stageNum]
  );

  return (
    <group>
      {/* Lower anodized trim skirt */}
      <CadBox
        args={[4.74, 0.08, 4.54]}
        position={[0, 0.04, 0]}
        color={isDark ? "#0A0C0F" : "#D6D3C9"}
        edgeColor={edgeColor}
        roughness={0.45}
        metalness={0.55}
      />
      {/* Upper precision deck */}
      <CadBox
        args={[4.58, 0.1, 4.38]}
        position={[0, 0.13, 0]}
        color={padColor}
        edgeColor={edgeColor}
        roughness={0.4}
        metalness={0.25}
      />
      {deckTex && (
        <mesh position={[0, 0.183, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.52, 4.32]} />
          <meshStandardMaterial map={deckTex} roughness={0.62} metalness={0.12} />
        </mesh>
      )}
      {/* 4 corner machined hex standoffs */}
      {[
        [-2.12, -2.02],
        [2.12, -2.02],
        [-2.12, 2.02],
        [2.12, 2.02],
      ].map(([cx, cz], idx) => (
        <CadCylinder
          key={idx}
          args={[0.08, 0.09, 0.09, 6]}
          position={[cx, 0.21, cz]}
          color="#9CA3AF"
          edgeColor="#F3F4F6"
          metalness={0.85}
          roughness={0.22}
        />
      ))}
      {/* Conduit bulkhead sockets */}
      {hasLeftPort && (
        <CadCylinder
          args={[0.12, 0.14, 0.18, 12]}
          position={[-2.33, 0.55, 0]}
          rotation={[0, 0, Math.PI / 2]}
          color="#1F242D"
          edgeColor={stageColor}
          metalness={0.75}
        />
      )}
      {hasRightPort && (
        <CadCylinder
          args={[0.12, 0.14, 0.18, 12]}
          position={[2.33, 0.55, 0]}
          rotation={[0, 0, Math.PI / 2]}
          color="#1F242D"
          edgeColor={stageColor}
          metalness={0.75}
        />
      )}
    </group>
  );
}

/** High-detail Stage 01: ESP32 DevKit V1 Miniature Board */
function Esp32Mini3D({ accent }: { accent: string }) {
  const shieldTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#B5BDC7";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 46px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ESP32", w / 2, h * 0.42);
      ctx.font = "bold 30px monospace";
      ctx.fillText("WROOM-32", w / 2, h * 0.65);
    },
    256,
    256,
    []
  );
  return (
    <group>
      {/* Matte black PCB */}
      <CadBox args={[0.92, 0.08, 1.52]} color="#14181F" edgeColor={accent} />
      {/* Gold PCB meander antenna trace at front tip */}
      <CadBox args={[0.42, 0.02, 0.16]} position={[0, 0.048, -0.62]} color="#D8AE52" edgeColor="#FEF08A" metalness={0.85} />
      {/* RF Shield Can */}
      <CadBox args={[0.58, 0.16, 0.62]} position={[0, 0.12, -0.22]} color="#A8B1BC" edgeColor="#F9FAFB" metalness={0.82} roughness={0.22} />
      {shieldTex && (
        <mesh position={[0, 0.203, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.54, 0.58]} />
          <meshStandardMaterial map={shieldTex} roughness={0.3} metalness={0.6} />
        </mesh>
      )}
      {/* Dual 10-pin gold header rails */}
      {[-0.38, 0.38].map((hx, side) =>
        Array.from({ length: 8 }).map((_, i) => (
          <CadCylinder
            key={`${side}-${i}`}
            args={[0.022, 0.022, 0.16, 6]}
            position={[hx, 0.09, -0.52 + i * 0.15]}
            color="#D8AE52"
            edgeColor="#FEF08A"
            metalness={0.9}
          />
        ))
      )}
      {/* Micro-USB connector + EN/BOOT tactile buttons + PWR LED */}
      <CadBox args={[0.32, 0.12, 0.24]} position={[0, 0.1, 0.66]} color="#D1D5DB" edgeColor="#FFFFFF" metalness={0.9} />
      <CadBox args={[0.12, 0.06, 0.12]} position={[-0.22, 0.07, 0.54]} color="#374151" edgeColor="#9CA3AF" />
      <CadBox args={[0.12, 0.06, 0.12]} position={[0.22, 0.07, 0.54]} color="#374151" edgeColor="#9CA3AF" />
      <mesh position={[0.16, 0.065, 0.34]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color="#F05E29" emissive="#F05E29" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

/** High-detail Stage 01: NEO-6M GPS Ceramic Patch Module */
function Neo6mGps3D() {
  return (
    <group>
      <CadBox args={[0.96, 0.08, 0.96]} color="#1E40AF" edgeColor="#93C5FD" />
      {/* Ceramic patch antenna + bevel */}
      <CadBox args={[0.7, 0.14, 0.7]} position={[0, 0.11, -0.04]} color="#E6DFD1" edgeColor="#FFFFFF" roughness={0.25} />
      <CadCylinder args={[0.08, 0.08, 0.04, 16]} position={[0, 0.19, -0.04]} color="#B47B44" edgeColor="#FDE68A" metalness={0.85} />
      {/* 4-pin UART header */}
      {[-0.21, -0.07, 0.07, 0.21].map((px, i) => (
        <CadCylinder key={i} args={[0.022, 0.022, 0.16, 6]} position={[px, 0.09, 0.4]} color="#D8AE52" edgeColor="#FEF08A" metalness={0.9} />
      ))}
      {/* u.FL socket & PPS LED */}
      <CadCylinder args={[0.055, 0.055, 0.06, 12]} position={[0.38, 0.07, -0.36]} color="#D1D5DB" edgeColor="#FFFFFF" metalness={0.88} />
      <mesh position={[-0.36, 0.06, 0.34]}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <meshStandardMaterial color="#3ECF8E" emissive="#3ECF8E" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

/** High-detail Stage 01: MicroSD Card */
function MicroSdMini3D() {
  const sdTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#111419";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#D8AE52";
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = "#D8AE52";
      ctx.font = "bold 40px monospace";
      ctx.textAlign = "center";
      ctx.fillText("microSD", w / 2, h * 0.36);
      ctx.fillStyle = "#F3F2EE";
      ctx.font = "bold 32px monospace";
      ctx.fillText("32GB", w / 2, h * 0.56);
    },
    256,
    256,
    []
  );
  return (
    <group>
      <CadBox args={[0.74, 0.08, 1.02]} color="#12151A" edgeColor="#D8AE52" />
      <CadBox args={[0.74, 0.04, 0.16]} position={[0, 0.05, -0.43]} color="#1F242D" edgeColor="#D8AE52" />
      {sdTex && (
        <mesh position={[0, 0.043, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.68, 0.94]} />
          <meshStandardMaterial map={sdTex} roughness={0.35} />
        </mesh>
      )}
      {[-0.24, -0.14, -0.05, 0.05, 0.14, 0.24].map((gx, i) => (
        <CadBox key={i} args={[0.055, 0.025, 0.22]} position={[gx, 0.052, 0.36]} color="#D8AE52" edgeColor="#FEF08A" metalness={0.9} />
      ))}
    </group>
  );
}

/** High-detail Stage 01: Wi-Fi Router with Louvers, LED Bar, RJ45 Block & Swivel Antennas */
function WifiRouter3D({ accent }: { accent: string }) {
  return (
    <group>
      {/* Main chamfered body + top vent deck */}
      <CadBox args={[1.52, 0.24, 0.88]} color="#1B2028" edgeColor="#9CA3AF" roughness={0.35} />
      <CadBox args={[1.28, 0.06, 0.62]} position={[0, 0.15, 0]} color="#252B35" edgeColor={accent} />
      {/* Cooling louver slats */}
      {[-0.36, -0.18, 0, 0.18, 0.36].map((lx, i) => (
        <CadBox key={i} args={[0.08, 0.02, 0.44]} position={[lx, 0.185, 0]} color="#0F1318" edgeColor="#4B5563" />
      ))}
      {/* Front telemetry LEDs */}
      {["#3ECF8E", "#3ECF8E", accent, "#60A5FA"].map((col, i) => (
        <mesh key={i} position={[-0.42 + i * 0.18, 0.02, 0.45]}>
          <boxGeometry args={[0.06, 0.035, 0.02]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.1} />
        </mesh>
      ))}
      {/* Twin articulated dipole antennas with brass knuckles */}
      {[-0.56, 0.56].map((ax, i) => (
        <group key={i} position={[ax, 0.12, -0.32]}>
          <CadCylinder args={[0.065, 0.065, 0.12, 12]} color="#D8AE52" edgeColor="#FEF08A" metalness={0.85} />
          <CadCylinder args={[0.036, 0.052, 0.88, 12]} position={[0, 0.48, 0]} color="#14171C" edgeColor={accent} />
          <CadCylinder args={[0.038, 0.038, 0.1, 12]} position={[0, 0.94, 0]} color={accent} edgeColor="#FED7AA" />
        </group>
      ))}
    </group>
  );
}

/** High-detail Stage 01: Laptop Workstation with Keyboard Grid & GHOST INTEL Screen */
function LaptopWorkstation3D() {
  const screenTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#0B1018";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#F05E29";
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      // Mini RF UI header
      ctx.fillStyle = "#161E2B";
      ctx.fillRect(24, 24, w - 48, 56);
      ctx.fillStyle = "#F05E29";
      ctx.font = "bold 30px monospace";
      ctx.fillText("GHOST INTEL", 40, 62);
      // Mini scatter + bar blocks
      ctx.strokeStyle = "#3E8262";
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 96, 260, 220);
      ctx.fillStyle = "#3ECF8E";
      [
        [80, 160],
        [150, 210],
        [210, 130],
        [120, 260],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(300, 96, 188, 220);
      [0.8, 0.55, 0.35].forEach((ratio, idx) => {
        ctx.fillStyle = idx === 0 ? "#3ECF8E" : idx === 1 ? "#D99621" : "#E03A34";
        ctx.fillRect(320 + idx * 54, 290 - ratio * 150, 36, ratio * 150);
      });
    },
    512,
    360,
    []
  );
  return (
    <group>
      {/* Unibody deck + recessed keyboard + trackpad */}
      <CadBox args={[1.42, 0.08, 0.98]} position={[0, 0, 0.18]} color="#222731" edgeColor="#9CA3AF" metalness={0.55} />
      <CadBox args={[1.14, 0.02, 0.42]} position={[0, 0.048, 0.02]} color="#101318" edgeColor="#4B5563" />
      <CadBox args={[0.42, 0.015, 0.24]} position={[0, 0.046, 0.42]} color="#2E3542" edgeColor="#6B7280" />
      {/* Hinge barrel */}
      <CadCylinder args={[0.04, 0.04, 1.12, 12]} position={[0, 0.05, -0.28]} rotation={[0, 0, Math.PI / 2]} color="#4B5563" edgeColor="#D1D5DB" metalness={0.8} />
      {/* Lid + crisp screen */}
      <group position={[0, 0.47, -0.34]} rotation={[-0.18, 0, 0]}>
        <CadBox args={[1.42, 0.9, 0.06]} color="#0F172A" edgeColor="#60A5FA" metalness={0.45} />
        {screenTex && (
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.3, 0.78]} />
            <meshStandardMaterial map={screenTex} roughness={0.25} emissive="#FFFFFF" emissiveMap={screenTex} emissiveIntensity={0.25} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/** Extruded 3D Supabase Lightning Bolt Logo on Machined Pedestal */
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
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.024,
      bevelSegments: 3,
    });
    g.center();
    return g;
  }, []);
  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group position={position}>
      <CadCylinder args={[0.42, 0.48, 0.1, 8]} position={[0, -0.46, 0]} color="#12181F" edgeColor="#3ECF8E" metalness={0.7} />
      <mesh position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.37, 24]} />
        <meshStandardMaterial color="#3ECF8E" emissive="#3ECF8E" emissiveIntensity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} position={[0, 0.04, 0]} castShadow>
        <meshStandardMaterial color="#3ECF8E" roughness={0.22} metalness={0.5} />
      </mesh>
    </group>
  );
}

/** 3D React Atom Logo (3 intersecting orbital torus rings + glowing nucleus + electron spheres + pedestal) */
function ReactAtom3D({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <CadCylinder args={[0.4, 0.46, 0.09, 16]} position={[0, -0.44, 0]} color="#0F172A" edgeColor="#61DAFB" metalness={0.7} />
      <group scale={0.82} position={[0, 0.04, 0]} rotation={[-0.18, 0, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.13, 20, 20]} />
          <meshStandardMaterial color="#61DAFB" emissive="#61DAFB" emissiveIntensity={0.65} />
        </mesh>
        {[0, Math.PI / 3, -Math.PI / 3].map((rot, idx) => (
          <group key={idx} rotation={[0, 0, rot]}>
            <mesh rotation={[1.15, 0, 0]}>
              <torusGeometry args={[0.52, 0.034, 14, 42]} />
              <meshStandardMaterial color="#61DAFB" roughness={0.22} metalness={0.6} />
            </mesh>
            <mesh position={[0.52, 0, 0]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#61DAFB" emissiveIntensity={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** High-res 512x512 3D Plaque with beveled frame, corner rivets & crisp CanvasTexture */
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

      // Subtle technical corner grid lines
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo((w / 4) * i, 20);
        ctx.lineTo((w / 4) * i, h - 20);
        ctx.stroke();
      }

      // Outer + inner crisp vector border
      ctx.strokeStyle = fg;
      ctx.lineWidth = 14;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 38, w - 76, h - 76);

      // Corner rivet dots
      ctx.fillStyle = fg;
      [
        [52, 52],
        [w - 52, 52],
        [52, h - 52],
        [w - 52, h - 52],
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = fg;
      ctx.font = `bold ${text.length > 4 ? 108 : 184}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, sub ? h * 0.43 : h * 0.52);
      if (sub) {
        ctx.font = "bold 56px monospace";
        ctx.fillText(sub, w / 2, h * 0.77);
      }
    },
    512,
    512,
    [bg, fg, text, sub]
  );

  return (
    <group position={position}>
      {shape === "box" && (
        <>
          <CadBox args={[size + 0.08, 0.09, size * 0.44]} position={[0, -size * 0.42, 0]} color="#14181F" edgeColor={fg} metalness={0.7} />
          <CadBox args={[size, size * 0.78, size * 0.3]} color={bg} edgeColor={fg} metalness={0.35} />
          {tex && (
            <mesh position={[0, 0, size * 0.155]}>
              <planeGeometry args={[size * 0.92, size * 0.72]} />
              <meshStandardMaterial map={tex} roughness={0.32} />
            </mesh>
          )}
        </>
      )}
      {shape === "hex" && (
        <>
          <CadBox args={[size * 0.78, 0.08, 0.36]} position={[0, -size * 0.46, 0]} color="#14181F" edgeColor={fg} metalness={0.7} />
          <CadCylinder
            args={[size * 0.54, size * 0.54, 0.24, 6]}
            rotation={[Math.PI / 2, 0, 0]}
            color={bg}
            edgeColor={fg}
            metalness={0.4}
          />
          {tex && (
            <mesh position={[0, 0, 0.125]}>
              <circleGeometry args={[size * 0.44, 6]} />
              <meshStandardMaterial map={tex} roughness={0.32} />
            </mesh>
          )}
        </>
      )}
      {shape === "disc" && (
        <>
          <CadBox args={[size * 0.72, 0.08, 0.36]} position={[0, -size * 0.46, 0]} color="#14181F" edgeColor={fg} metalness={0.7} />
          <CadCylinder
            args={[size * 0.52, size * 0.52, 0.2, 32]}
            rotation={[Math.PI / 2, 0, 0]}
            color={bg}
            edgeColor={fg}
            metalness={0.45}
          />
          {tex && (
            <mesh position={[0, 0, 0.105]}>
              <circleGeometry args={[size * 0.47, 32]} />
              <meshStandardMaterial map={tex} roughness={0.28} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
}

/** High-detail Stage 03: GhostESP Companion Terminal with Live Export Screen */
function CompanionTerminal3D({ accent }: { accent: string }) {
  const uiTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#0B1016";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = accent;
      ctx.font = "bold 28px monospace";
      ctx.fillText("GHOSTESP COMPANION", 28, 52);
      ctx.fillStyle = "#3ECF8E";
      ctx.font = "bold 22px monospace";
      ctx.fillText("> UART SERIAL: 115200", 28, 104);
      ctx.fillText("> GPS LOCK: 8 SATS", 28, 142);
      ctx.fillStyle = "#E5E7EB";
      ctx.fillText("> CAPTURED APs: 42", 28, 180);
      ctx.fillStyle = "#D99621";
      ctx.fillRect(28, 212, w - 56, 50);
      ctx.fillStyle = "#0B0C0D";
      ctx.font = "bold 26px monospace";
      ctx.textAlign = "center";
      ctx.fillText("EXPORT WIGLE CSV", w / 2, 246);
    },
    512,
    320,
    [accent]
  );
  return (
    <group>
      <CadBox args={[0.92, 0.08, 0.42]} position={[0, -0.44, 0]} color="#11151B" edgeColor={accent} metalness={0.7} />
      <CadBox args={[1.48, 0.94, 0.14]} color="#161C24" edgeColor={accent} metalness={0.45} />
      {uiTex && (
        <mesh position={[0, 0, 0.074]}>
          <planeGeometry args={[1.36, 0.82]} />
          <meshStandardMaterial map={uiTex} roughness={0.25} emissive="#FFFFFF" emissiveMap={uiTex} emissiveIntensity={0.22} />
        </mesh>
      )}
    </group>
  );
}

/** High-detail Stage 03: WiGLE-Compatible CSV Document Stack */
function WigleCsvStack3D() {
  const csvTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#78350F";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#FEF3C7";
      ctx.fillRect(22, 22, w - 44, h - 44);
      ctx.fillStyle = "#92400E";
      ctx.fillRect(22, 22, w - 44, 118);
      ctx.fillStyle = "#FDE68A";
      ctx.font = "bold 76px monospace";
      ctx.textAlign = "center";
      ctx.fillText("CSV", w / 2, 102);
      ctx.fillStyle = "#78350F";
      ctx.font = "bold 26px monospace";
      ctx.textAlign = "left";
      ["WigleWifi-1.4", "MAC,SSID,Auth", "RSSI,Lat,Lon", "A4:2B:..,Corp", "00:1A:..,Cafe"].forEach((line, idx) => {
        ctx.fillText(line, 44, 188 + idx * 54);
      });
    },
    512,
    512,
    []
  );
  return (
    <group>
      <CadBox args={[0.94, 0.08, 0.46]} position={[0, -0.43, 0]} color="#1F160E" edgeColor="#FDE68A" />
      <CadBox args={[0.96, 0.82, 0.12]} position={[0.06, 0.03, -0.08]} color="#451A03" edgeColor="#D99621" />
      <CadBox args={[0.96, 0.82, 0.16]} position={[0, 0, 0.05]} color="#92400E" edgeColor="#FDE68A" />
      {csvTex && (
        <mesh position={[0, 0, 0.135]}>
          <planeGeometry args={[0.88, 0.74]} />
          <meshStandardMaterial map={csvTex} roughness={0.35} />
        </mesh>
      )}
    </group>
  );
}

/** High-detail Stage 06: Leaflet Street/RF Sector Map Tile + Hovering 3D Pin */
function LeafletTile3D() {
  const mapTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#122119";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#3E8262";
      ctx.lineWidth = 4;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo((w / 6) * i, 0);
        ctx.lineTo((w / 6) * i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, (h / 6) * i);
        ctx.lineTo(w, (h / 6) * i);
        ctx.stroke();
      }
      ctx.strokeStyle = "#86EFAC";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(40, h - 70);
      ctx.lineTo(w * 0.55, h * 0.42);
      ctx.lineTo(w - 50, 90);
      ctx.stroke();
      ctx.strokeStyle = "#F05E29";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 110, 0, Math.PI * 2);
      ctx.stroke();
    },
    512,
    512,
    []
  );
  return (
    <group>
      <CadBox args={[0.98, 0.12, 0.98]} color="#15241C" edgeColor="#3E8262" />
      {mapTex && (
        <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshStandardMaterial map={mapTex} roughness={0.4} />
        </mesh>
      )}
      <CadCylinder args={[0.03, 0.18, 0.36, 12]} position={[0, 0.32, 0]} rotation={[Math.PI, 0, 0]} color="#3ECF8E" edgeColor="#ECFDF5" />
      <mesh position={[0, 0.54, 0]} castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#3ECF8E" emissive="#3ECF8E" emissiveIntensity={0.4} roughness={0.25} />
      </mesh>
    </group>
  );
}

/** Individual item wrapper with miniature 3D pedestal + staggered CAD leader callout */
function TechItemNode({
  position,
  label,
  showItemLabel,
  accent,
  isWideView,
  overviewPos,
  focusPos,
  leaderFrom = [0, 0.28, 0],
  wideMaxW = "max-w-[84px]",
  children,
}: {
  position: [number, number, number];
  label: string;
  showItemLabel: boolean;
  accent: string;
  isWideView: boolean;
  overviewPos: [number, number, number];
  focusPos: [number, number, number];
  leaderFrom?: [number, number, number];
  wideMaxW?: string;
  children: React.ReactNode;
}) {
  const targetStagePos = isWideView ? overviewPos : focusPos;
  const relTarget: [number, number, number] = [
    targetStagePos[0] - position[0],
    targetStagePos[1] - position[1],
    targetStagePos[2] - position[2],
  ];
  const elbow: [number, number, number] =
    relTarget[1] >= leaderFrom[1]
      ? [
          leaderFrom[0] + (relTarget[0] - leaderFrom[0]) * 0.35,
          relTarget[1],
          leaderFrom[2] + (relTarget[2] - leaderFrom[2]) * 0.35,
        ]
      : [
          leaderFrom[0] + (relTarget[0] - leaderFrom[0]) * 0.45,
          leaderFrom[1] + 0.14,
          leaderFrom[2] + (relTarget[2] - leaderFrom[2]) * 0.72,
        ];

  return (
    <group position={position}>
      {children}
      {showItemLabel && (
        <>
          <Line
            points={[leaderFrom, elbow, relTarget]}
            color={accent}
            lineWidth={1.1}
            transparent
            opacity={0.85}
          />
          <Html position={relTarget} center zIndexRange={[10, 0]}>
            <div
              className={`px-1.5 py-0.5 border bg-surface/95 backdrop-blur-[2px] font-mono text-text-primary text-center leading-[1.15] pointer-events-none shadow-sm break-normal ${
                isWideView ? `text-[7.5px] ${wideMaxW}` : "text-[8.5px] max-w-[106px]"
              }`}
              style={{ borderColor: accent }}
            >
              {label}
            </div>
          </Html>
        </>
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

  const { camera } = useThree();
  const focusedIdx = TECH_PIPELINE_STAGES.findIndex((s) => s.id === selectedId);
  const focusX = focusedIdx >= 0 ? STAGE_X[focusedIdx] : 0;
  const [isWideView, setIsWideView] = React.useState(selectedId === "all");

  React.useEffect(() => {
    setIsWideView(selectedId === "all");
  }, [selectedId]);

  useFrame(() => {
    const dx = camera.position.x - focusX;
    const dy = camera.position.y - 0.5;
    const dz = camera.position.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!isWideView && dist > 15.0) {
      setIsWideView(true);
    } else if (isWideView && dist < 13.0 && selectedId !== "all") {
      setIsWideView(false);
    }
  });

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

      {/* STAGE 01: HARDWARE (5 detailed 3D hardware models) */}
      <group
        position={[STAGE_X[0], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("hardware");
        }}
      >
        <StagePlinth
          stageNum="01"
          stageColor={TECH_PIPELINE_STAGES[0].color}
          padColor={padColor}
          edgeColor={selectedId === "hardware" ? accent : edgeCol}
          isDark={isDark}
          hasLeftPort={false}
          hasRightPort
        />
        {/* 1. ESP32 DevKit V1 */}
        <TechItemNode
          position={[-1.4, 0.35 * spread, -1.1]}
          label="ESP32 DevKit V1"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[-1.15, 2.05, -1.65]}
          focusPos={[-1.55, 1.35, -1.35]}
        >
          <Esp32Mini3D accent={accent} />
        </TechItemNode>
        {/* 2. NEO-6M GPS */}
        <TechItemNode
          position={[0, 0.35 * spread, -1.1]}
          label="NEO-6M GPS"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
          isWideView={isWideView}
          overviewPos={[0, 3.05, -2.35]}
          focusPos={[0, 1.80, -1.60]}
        >
          <Neo6mGps3D />
        </TechItemNode>
        {/* 3. MicroSD Card */}
        <TechItemNode
          position={[1.4, 0.35 * spread, -1.1]}
          label="MicroSD Card"
          showItemLabel={showItemLabels}
          accent="#D8AE52"
          isWideView={isWideView}
          overviewPos={[1.15, 2.05, -1.65]}
          focusPos={[1.55, 1.35, -1.35]}
        >
          <MicroSdMini3D />
        </TechItemNode>
        {/* 4. Wi-Fi Router */}
        <TechItemNode
          position={[-0.95, 0.42 * spread, 1.05]}
          label="Wi-Fi Router"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[-1.05, -0.25, 2.65]}
          focusPos={[-1.15, 0.45, 2.25]}
          leaderFrom={[0, 0.22, 0.25]}
        >
          <WifiRouter3D accent={accent} />
        </TechItemNode>
        {/* 5. Laptop / PC */}
        <TechItemNode
          position={[1.05, 0.42 * spread, 1.05]}
          label="Laptop / PC"
          showItemLabel={showItemLabels}
          accent="#93C5FD"
          isWideView={isWideView}
          overviewPos={[1.05, -0.95, 3.35]}
          focusPos={[1.25, 0.45, 2.25]}
          leaderFrom={[0, 0.16, 0.35]}
        >
          <LaptopWorkstation3D />
        </TechItemNode>
      </group>

      {/* STAGE 02: FIRMWARE (4 detailed 3D logos/models) */}
      <group
        position={[STAGE_X[1], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("firmware");
        }}
      >
        <StagePlinth
          stageNum="02"
          stageColor={TECH_PIPELINE_STAGES[1].color}
          padColor={padColor}
          edgeColor={selectedId === "firmware" ? accent : "#D99621"}
          isDark={isDark}
          hasLeftPort
          hasRightPort
        />
        {/* 1. GhostESP Revival 3D Ghost Sculpture */}
        <TechItemNode
          position={[-1.1, 0.55 * spread, -0.95]}
          label="GhostESP Revival"
          showItemLabel={showItemLabels}
          accent="#F05E29"
          isWideView={isWideView}
          overviewPos={[-1.05, 2.05, -1.65]}
          focusPos={[-1.35, 1.60, -1.25]}
          leaderFrom={[0, 0.65, 0]}
        >
          <CadCylinder args={[0.48, 0.54, 0.08, 8]} position={[0, -0.4, 0]} color="#12151B" edgeColor="#D99621" />
          <CadCylinder args={[0.4, 0.48, 0.72, 24]} color="#1A1D24" edgeColor="#F3F2EE" metalness={0.45} />
          <mesh position={[0, 0.36, 0]} castShadow>
            <sphereGeometry args={[0.4, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#1A1D24" roughness={0.3} metalness={0.45} />
          </mesh>
          {/* Side heatsink ribs */}
          {[-0.44, 0.44].map((rx, i) => (
            <CadBox key={i} args={[0.06, 0.36, 0.16]} position={[rx, 0.06, 0]} color="#2D333E" edgeColor="#F05E29" />
          ))}
          <CadBox args={[0.48, 0.14, 0.12]} position={[0, 0.24, 0.4]} color="#07080A" edgeColor="#F05E29" />
          <mesh position={[0, 0.24, 0.47]}>
            <sphereGeometry args={[0.06, 14, 14]} />
            <meshStandardMaterial color="#F05E29" emissive="#F05E29" emissiveIntensity={1.2} />
          </mesh>
        </TechItemNode>
        {/* 2. ESP-IDF 3D Badge */}
        <TechItemNode
          position={[1.1, 0.55 * spread, -0.95]}
          label="ESP-IDF"
          showItemLabel={showItemLabels}
          accent="#E03A34"
          isWideView={isWideView}
          overviewPos={[1.05, 2.85, -2.25]}
          focusPos={[1.35, 1.60, -1.25]}
          leaderFrom={[0, 0.42, 0]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#7F1D1D" fg="#FCA5A5" text="IDF" sub="ESP-IDF" shape="hex" size={0.96} />
        </TechItemNode>
        {/* 3. FreeRTOS 3D Scheduler Ring + Orbiting Task Blocks */}
        <TechItemNode
          position={[-1.1, 0.55 * spread, 1.05]}
          label="FreeRTOS"
          showItemLabel={showItemLabels}
          accent="#3E8262"
          isWideView={isWideView}
          overviewPos={[-1.05, -0.25, 2.65]}
          focusPos={[-1.25, 0.45, 2.25]}
          leaderFrom={[0, 0.20, 0.25]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.46, 0.08, 16, 36]} />
            <meshStandardMaterial color="#3E8262" roughness={0.28} metalness={0.55} />
          </mesh>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
            <CadBox
              key={i}
              args={[0.16, 0.16, 0.16]}
              position={[Math.cos(ang) * 0.46, 0.04, Math.sin(ang) * 0.46]}
              color={["#F05E29", "#60A5FA", "#D99621"][i]}
              edgeColor="#FFFFFF"
            />
          ))}
          <CadCylinder args={[0.18, 0.22, 0.34, 8]} position={[0, 0.05, 0]} color="#D99621" edgeColor="#FDE68A" metalness={0.6} />
        </TechItemNode>
        {/* 4. C / C++ 3D Hexagon Logo */}
        <TechItemNode
          position={[1.1, 0.55 * spread, 1.05]}
          label="C / C++"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
          isWideView={isWideView}
          overviewPos={[1.05, -0.95, 3.35]}
          focusPos={[1.25, 0.45, 2.25]}
          leaderFrom={[0, 0.25, 0.1]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1E3A8A" fg="#93C5FD" text="C++" sub="C / C++" shape="hex" size={0.96} />
        </TechItemNode>
      </group>

      {/* STAGE 03: FIELD DATA EXPORT (3 detailed 3D objects) */}
      <group
        position={[STAGE_X[2], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("export");
        }}
      >
        <StagePlinth
          stageNum="03"
          stageColor={TECH_PIPELINE_STAGES[2].color}
          padColor={padColor}
          edgeColor={selectedId === "export" ? accent : edgeCol}
          isDark={isDark}
          hasLeftPort
          hasRightPort
        />
        {/* 1. GhostESP Companion App Terminal */}
        <TechItemNode
          position={[-1.1, 0.6 * spread, -0.75]}
          label="GhostESP Companion"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[-1.05, 2.05, -1.65]}
          focusPos={[-1.35, 1.60, -1.15]}
          leaderFrom={[0, 0.45, 0]}
        >
          <CompanionTerminal3D accent={accent} />
        </TechItemNode>
        {/* 2. WiGLE-Compatible CSV 3D Document */}
        <TechItemNode
          position={[1.1, 0.55 * spread, -0.75]}
          label="WiGLE-Compatible CSV"
          showItemLabel={showItemLabels}
          accent="#D99621"
          isWideView={isWideView}
          overviewPos={[1.05, 2.95, -2.25]}
          focusPos={[1.35, 1.60, -1.15]}
          leaderFrom={[0, 0.38, 0]}
        >
          <WigleCsvStack3D />
        </TechItemNode>
        {/* 3. MicroSD / USB Transfer */}
        <TechItemNode
          position={[0, 0.45 * spread, 1.15]}
          label="MicroSD / USB Transfer"
          showItemLabel={showItemLabels}
          accent="#E5E7EB"
          isWideView={isWideView}
          overviewPos={[0, -0.45, 2.85]}
          focusPos={[0, 0.45, 2.25]}
          leaderFrom={[0, 0.16, 0.2]}
        >
          {/* Detailed USB 3.0 MicroSD Reader */}
          <CadBox args={[1.28, 0.26, 0.74]} position={[-0.25, 0, 0]} color="#1B2028" edgeColor={accent} />
          {[-0.48, -0.32, -0.16].map((rx, i) => (
            <CadBox key={i} args={[0.07, 0.03, 0.56]} position={[rx, 0.14, 0]} color="#101318" edgeColor="#4B5563" />
          ))}
          {/* Side MicroSD slot + inserted card lip */}
          <CadBox args={[0.38, 0.06, 0.14]} position={[-0.45, 0.02, 0.39]} color="#D8AE52" edgeColor="#FEF08A" />
          {/* USB-A Metal Shroud + Blue 3.0 Tongue */}
          <CadBox args={[0.56, 0.2, 0.5]} position={[0.64, 0, 0]} color="#D1D5DB" edgeColor="#FFFFFF" metalness={0.9} />
          <CadBox args={[0.52, 0.06, 0.42]} position={[0.65, -0.02, 0]} color="#2563EB" edgeColor="#93C5FD" />
          <mesh position={[0.12, 0.145, 0.22]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color="#3ECF8E" emissive="#3ECF8E" emissiveIntensity={1.2} />
          </mesh>
        </TechItemNode>
      </group>

      {/* STAGE 04: DATA ENGINEERING (6 detailed 3D objects/logos) */}
      <group
        position={[STAGE_X[3], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("engineering");
        }}
      >
        <StagePlinth
          stageNum="04"
          stageColor={TECH_PIPELINE_STAGES[3].color}
          padColor={padColor}
          edgeColor={selectedId === "engineering" ? accent : "#3E8262"}
          isDark={isDark}
          hasLeftPort
          hasRightPort
        />
        {/* 1. TypeScript 3D Logo */}
        <TechItemNode
          position={[-1.4, 0.55 * spread, -1.05]}
          label="TypeScript"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
          isWideView={isWideView}
          overviewPos={[-1.15, 1.95, -1.55]}
          focusPos={[-1.60, 1.40, -1.35]}
          leaderFrom={[0, 0.34, 0]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1D4ED8" fg="#FFFFFF" text="TS" sub="TYPESCRIPT" shape="box" size={0.86} />
        </TechItemNode>
        {/* 2. RFC-4180 CSV Parser */}
        <TechItemNode
          position={[0, 0.55 * spread, -1.05]}
          label="RFC-4180 CSV Parser"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[0, 3.60, -2.65]}
          focusPos={[0, 1.85, -1.60]}
          leaderFrom={[0, 0.32, 0]}
          wideMaxW="max-w-[96px]"
        >
          <CadBox args={[1.02, 0.08, 0.72]} position={[0, -0.32, 0]} color="#14181F" edgeColor={accent} />
          {[-0.22, 0, 0.22].map((rz, i) => (
            <group key={i} position={[0, -0.14 + i * 0.2, rz]}>
              <CadBox args={[0.88, 0.13, 0.16]} color="#252A33" edgeColor={accent} />
              <CadBox args={[0.24, 0.06, 0.18]} position={[-0.22 + i * 0.22, 0.08, 0]} color={accent} edgeColor="#FED7AA" />
            </group>
          ))}
        </TechItemNode>
        {/* 3. SHA-256 Hashing Crystal */}
        <TechItemNode
          position={[1.4, 0.55 * spread, -1.05]}
          label="SHA-256 Hashing"
          showItemLabel={showItemLabels}
          accent="#D99621"
          isWideView={isWideView}
          overviewPos={[1.22, 2.55, -2.05]}
          focusPos={[1.60, 1.40, -1.35]}
          leaderFrom={[0, 0.36, 0]}
        >
          <CadCylinder args={[0.42, 0.48, 0.08, 6]} position={[0, -0.44, 0]} color="#161410" edgeColor="#D99621" />
          <mesh castShadow>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#D99621" roughness={0.2} metalness={0.75} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.46, 0]} />
            <meshStandardMaterial color="#FDE68A" wireframe />
          </mesh>
        </TechItemNode>
        {/* 4. Data Validation & Deduplication */}
        <TechItemNode
          position={[-1.4, 0.55 * spread, 1.05]}
          label="Data Validation & Dedup"
          showItemLabel={showItemLabels}
          accent="#3E8262"
          isWideView={isWideView}
          overviewPos={[-1.05, -0.25, 2.65]}
          focusPos={[-1.60, 0.85, 1.85]}
          leaderFrom={[0, 0.26, 0.2]}
        >
          <CadCylinder args={[0.48, 0.44, 0.1, 6]} position={[0, 0.28, 0]} color="#16241D" edgeColor="#86EFAC" />
          <CadCylinder args={[0.44, 0.22, 0.44, 6]} position={[0, 0.02, 0]} color="#2B5B44" edgeColor="#86EFAC" />
          <CadCylinder args={[0.2, 0.22, 0.2, 6]} position={[0, -0.28, 0]} color="#3ECF8E" edgeColor="#ECFDF5" />
          {/* Side rejected Bad-MAC / (0,0) drop */}
          <CadBox args={[0.24, 0.08, 0.14]} position={[0.36, 0.04, 0]} rotation={[0, 0, -0.35]} color="#7F1D1D" edgeColor="#FCA5A5" />
        </TechItemNode>
        {/* 5. Wireless Security Classifier */}
        <TechItemNode
          position={[0, 0.55 * spread, 1.05]}
          label="Wireless Security Classifier"
          showItemLabel={showItemLabels}
          accent="#3E8262"
          isWideView={isWideView}
          overviewPos={[0, -1.85, 4.15]}
          focusPos={[0, 0.45, 2.25]}
          leaderFrom={[0, 0.26, 0.25]}
        >
          <CadBox args={[0.96, 0.08, 0.7]} position={[0, -0.32, 0]} color="#14181F" edgeColor="#9CA3AF" />
          {["#3E8262", "#D99621", "#E03A34", "#8A8D91"].map((c, i) => (
            <group key={i} position={[-0.31 + i * 0.21, 0, 0]}>
              <CadBox args={[0.16, 0.56, 0.52]} color={c} edgeColor="#F3F2EE" />
              <CadBox args={[0.14, 0.06, 0.48]} position={[0, 0.31, 0]} color="#0F1318" edgeColor={c} />
            </group>
          ))}
        </TechItemNode>
        {/* 6. Geospatial Processing Globe */}
        <TechItemNode
          position={[1.4, 0.55 * spread, 1.05]}
          label="Geospatial Processing"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
          isWideView={isWideView}
          overviewPos={[1.05, -1.05, 3.40]}
          focusPos={[1.60, 0.45, 2.25]}
          leaderFrom={[0, 0.26, 0.25]}
        >
          <CadBox args={[0.82, 0.06, 0.82]} position={[0, -0.44, 0]} color="#0F172A" edgeColor="#60A5FA" />
          <mesh castShadow>
            <sphereGeometry args={[0.31, 20, 14]} />
            <meshStandardMaterial color="#0F294A" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.37, 16, 12]} />
            <meshStandardMaterial color="#60A5FA" wireframe />
          </mesh>
          <mesh rotation={[Math.PI / 2.3, 0.3, 0]}>
            <torusGeometry args={[0.48, 0.025, 10, 32]} />
            <meshStandardMaterial color="#F05E29" emissive="#F05E29" emissiveIntensity={0.35} />
          </mesh>
        </TechItemNode>
      </group>

      {/* STAGE 05: BACKEND & CLOUD (5 detailed 3D logos/models) */}
      <group
        position={[STAGE_X[4], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("backend");
        }}
      >
        <StagePlinth
          stageNum="05"
          stageColor={TECH_PIPELINE_STAGES[4].color}
          padColor={padColor}
          edgeColor={selectedId === "backend" ? accent : "#3E8262"}
          isDark={isDark}
          hasLeftPort
          hasRightPort
        />
        {/* 1. Supabase 3D Bolt */}
        <TechItemNode
          position={[-1.35, 0.6 * spread, -0.95]}
          label="Supabase"
          showItemLabel={showItemLabels}
          accent="#3ECF8E"
          isWideView={isWideView}
          overviewPos={[-1.15, 1.95, -1.55]}
          focusPos={[-1.55, 1.40, -1.35]}
          leaderFrom={[0, 0.36, 0]}
        >
          <SupabaseBolt3D position={[0, 0, 0]} />
        </TechItemNode>
        {/* 2. PostgreSQL 3D Database */}
        <TechItemNode
          position={[0, 0.55 * spread, -0.95]}
          label="PostgreSQL"
          showItemLabel={showItemLabels}
          accent="#93C5FD"
          isWideView={isWideView}
          overviewPos={[0, 3.45, -2.55]}
          focusPos={[0, 1.85, -1.60]}
          leaderFrom={[0, 0.42, 0]}
        >
          {[0, 0.24, 0.48].map((py, i) => (
            <group key={i} position={[0, py - 0.18, 0]}>
              <CadCylinder args={[0.48, 0.48, 0.17, 28]} color="#1E3F5C" edgeColor="#93C5FD" metalness={0.5} />
              <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.42, 0.46, 28]} />
                <meshStandardMaterial color="#60A5FA" emissive="#60A5FA" emissiveIntensity={0.6} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
          {/* 4 vertical data bus columns */}
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
            <CadCylinder
              key={i}
              args={[0.025, 0.025, 0.66, 8]}
              position={[Math.cos(ang) * 0.46, 0.06, Math.sin(ang) * 0.46]}
              color="#93C5FD"
              edgeColor="#FFFFFF"
            />
          ))}
        </TechItemNode>
        {/* 3. Supabase Authentication */}
        <TechItemNode
          position={[1.35, 0.55 * spread, -0.95]}
          label="Supabase Auth"
          showItemLabel={showItemLabels}
          accent="#3ECF8E"
          isWideView={isWideView}
          overviewPos={[1.15, 2.65, -2.05]}
          focusPos={[1.55, 1.40, -1.35]}
          leaderFrom={[0, 0.38, 0]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#064E3B" fg="#6EE7B7" text="AUTH" sub="JWT · RLS" shape="hex" size={0.88} />
        </TechItemNode>
        {/* 4. Row Level Security (RLS) */}
        <TechItemNode
          position={[-0.95, 0.55 * spread, 1.05]}
          label="Row Level Security (RLS)"
          showItemLabel={showItemLabels}
          accent="#3E8262"
          isWideView={isWideView}
          overviewPos={[-0.95, -0.25, 2.65]}
          focusPos={[-1.15, 0.45, 2.25]}
          leaderFrom={[0, 0.30, 0.35]}
        >
          <CadBox args={[0.96, 0.07, 0.96]} position={[0, -0.34, 0]} color="#102119" edgeColor="#86EFAC" />
          <CadBox args={[0.92, 0.62, 0.92]} color="#3E8262" edgeColor="#86EFAC" transparent opacity={0.24} />
          <CadCylinder args={[0.18, 0.22, 0.34, 14]} position={[0, -0.05, 0]} color="#D99621" edgeColor="#FDE68A" metalness={0.75} />
          <mesh position={[0, 0.14, 0]}>
            <torusGeometry args={[0.12, 0.032, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#FDE68A" metalness={0.85} roughness={0.2} />
          </mesh>
        </TechItemNode>
        {/* 5. Vercel 3D Triangle Prism */}
        <TechItemNode
          position={[0.95, 0.55 * spread, 1.05]}
          label="Vercel"
          showItemLabel={showItemLabels}
          accent="#F3F2EE"
          isWideView={isWideView}
          overviewPos={[0.95, -1.05, 3.35]}
          focusPos={[1.15, 0.45, 2.25]}
          leaderFrom={[0, 0.32, 0.15]}
        >
          <CadCylinder args={[0.52, 0.58, 0.09, 18]} position={[0, -0.38, 0]} color="#14171C" edgeColor="#F3F2EE" metalness={0.7} />
          <CadCylinder args={[0.02, 0.54, 0.72, 3]} position={[0, 0.02, 0]} color="#0B0C0D" edgeColor="#FFFFFF" metalness={0.65} roughness={0.2} />
        </TechItemNode>
      </group>

      {/* STAGE 06: INTELLIGENCE WORKSTATION (7 detailed 3D logos/models) */}
      <group
        position={[STAGE_X[5], 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("workstation");
        }}
      >
        <StagePlinth
          stageNum="06"
          stageColor={TECH_PIPELINE_STAGES[5].color}
          padColor={padColor}
          edgeColor={selectedId === "workstation" ? accent : edgeCol}
          isDark={isDark}
          hasLeftPort
          hasRightPort={false}
        />
        {/* 1. Next.js 3D Disc */}
        <TechItemNode
          position={[-1.45, 0.55 * spread, -1.15]}
          label="Next.js"
          showItemLabel={showItemLabels}
          accent="#F3F2EE"
          isWideView={isWideView}
          overviewPos={[-1.15, 1.95, -1.55]}
          focusPos={[-1.65, 1.40, -1.45]}
          leaderFrom={[0, 0.42, 0]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#0B0C0D" fg="#FFFFFF" text="N" sub="NEXT.JS" shape="disc" size={0.88} />
        </TechItemNode>
        {/* 2. React 3D Atom */}
        <TechItemNode
          position={[0, 0.58 * spread, -1.15]}
          label="React"
          showItemLabel={showItemLabels}
          accent="#61DAFB"
          isWideView={isWideView}
          overviewPos={[0, 3.45, -2.55]}
          focusPos={[0, 1.85, -1.70]}
          leaderFrom={[0, 0.42, 0]}
        >
          <ReactAtom3D position={[0, 0, 0]} />
        </TechItemNode>
        {/* 3. TypeScript 3D Cube */}
        <TechItemNode
          position={[1.45, 0.55 * spread, -1.15]}
          label="TypeScript"
          showItemLabel={showItemLabels}
          accent="#60A5FA"
          isWideView={isWideView}
          overviewPos={[1.15, 2.65, -2.05]}
          focusPos={[1.65, 1.40, -1.45]}
          leaderFrom={[0, 0.34, 0]}
        >
          <LogoPlaque3D position={[0, 0, 0]} bg="#1D4ED8" fg="#FFFFFF" text="TS" sub="STRICT" shape="box" size={0.84} />
        </TechItemNode>
        {/* 4. Three.js Wireframe + Core Pyramid + Axis Triad */}
        <TechItemNode
          position={[-1.45, 0.55 * spread, 0.25]}
          label="Three.js"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[-1.15, -0.15, 2.55]}
          focusPos={[-1.95, 1.00, 0.35]}
          leaderFrom={[0, 0.32, 0]}
        >
          <CadCylinder args={[0.42, 0.46, 0.06, 12]} position={[0, -0.36, 0]} color="#161A20" edgeColor={accent} />
          <mesh castShadow>
            <coneGeometry args={[0.24, 0.42, 3]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.3} roughness={0.25} />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.44, 0.72, 3]} />
            <meshStandardMaterial color={accent} wireframe />
          </mesh>
        </TechItemNode>
        {/* 5. React Three Fiber Hybrid Gimbal */}
        <TechItemNode
          position={[0, 0.55 * spread, 0.25]}
          label="React Three Fiber"
          showItemLabel={showItemLabels}
          accent="#61DAFB"
          isWideView={isWideView}
          overviewPos={[-0.75, -1.55, 3.75]}
          focusPos={[-0.95, 0.55, 1.55]}
          leaderFrom={[0, 0.35, 0.1]}
        >
          <CadCylinder args={[0.42, 0.46, 0.06, 8]} position={[0, -0.38, 0]} color="#0F172A" edgeColor="#61DAFB" />
          <CadCylinder args={[0.22, 0.38, 0.5, 4]} color="#1E293B" edgeColor="#61DAFB" metalness={0.5} />
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.48, 0.032, 12, 32]} />
            <meshStandardMaterial color={accent} metalness={0.5} />
          </mesh>
          <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
            <torusGeometry args={[0.46, 0.024, 10, 32]} />
            <meshStandardMaterial color="#61DAFB" metalness={0.5} />
          </mesh>
        </TechItemNode>
        {/* 6. Leaflet 3D Map Tile + Hovering Pin */}
        <TechItemNode
          position={[1.45, 0.45 * spread, 0.25]}
          label="Leaflet"
          showItemLabel={showItemLabels}
          accent="#3E8262"
          isWideView={isWideView}
          overviewPos={[1.15, -0.85, 3.15]}
          focusPos={[1.95, 1.00, 0.35]}
          leaderFrom={[0, 0.45, 0]}
        >
          <LeafletTile3D />
        </TechItemNode>
        {/* 7. Recharts 3D Bar Chart + CAD Axes & Trendline */}
        <TechItemNode
          position={[0, 0.42 * spread, 1.45]}
          label="Recharts"
          showItemLabel={showItemLabels}
          accent={accent}
          isWideView={isWideView}
          overviewPos={[0.85, -2.20, 4.35]}
          focusPos={[0, 0.55, 2.15]}
          leaderFrom={[0, 0.48, 0.1]}
        >
          <CadBox args={[1.05, 0.06, 0.55]} position={[0, -0.15, 0]} color="#14181F" edgeColor="#6B7280" />
          <CadBox args={[0.04, 0.78, 0.04]} position={[-0.48, 0.24, -0.2]} color="#9CA3AF" edgeColor="#F3F2EE" />
          {[
            [-0.3, 0.42, "#F05E29", "#FED7AA"],
            [-0.1, 0.68, "#D99621", "#FDE68A"],
            [0.1, 0.52, "#3E8262", "#86EFAC"],
            [0.3, 0.74, "#60A5FA", "#BFDBFE"],
          ].map(([bx, bh, col, ecol], i) => (
            <CadBox
              key={i}
              args={[0.15, bh as number, 0.18]}
              position={[bx as number, (bh as number) / 2 - 0.12, 0]}
              color={col as string}
              edgeColor={ecol as string}
            />
          ))}
          <Line
            points={[
              [-0.3, 0.34, 0.11],
              [-0.1, 0.60, 0.11],
              [0.1, 0.44, 0.11],
              [0.3, 0.66, 0.11],
            ]}
            color="#FFFFFF"
            lineWidth={1.6}
          />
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
                  [-2.48, 0.04, -2.38],
                  [2.48, 0.04, -2.38],
                  [2.48, 0.04, 2.38],
                  [-2.48, 0.04, 2.38],
                  [-2.48, 0.04, -2.38],
                ]}
                color={accent}
                lineWidth={2.4}
              />
            )}
            {showLabels && (
              <Html
                position={
                  showItemLabels
                    ? isWideView
                      ? [0, 4.65, -3.10]
                      : [0, 2.25, -2.1]
                    : [0, 1.88, -2.2]
                }
                center
                zIndexRange={[10, 0]}
              >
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
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[540px] z-20 border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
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
