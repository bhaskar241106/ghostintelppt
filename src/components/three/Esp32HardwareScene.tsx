"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import {
  CadBox,
  CadCylinder,
  CadLeaderLine,
  ConduitCurve,
  useSilkscreenTexture,
} from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

export interface HardwarePart {
  id: string;
  code: string;
  name: string;
  summary: string;
  spec: string;
  caveat: string;
}

export const ESP32_PARTS: HardwarePart[] = [
  {
    id: "rf-shield",
    code: "HW-01",
    name: "RF Module, Castellated Pads & Shield",
    summary:
      "2.4 GHz SoC enclosure with castellated perimeter pads, stepped shield can, and 40 MHz crystal.",
    spec: "ESP32 DevKit V1 · GhostESP Revival v2.2.2 (reported)",
    caveat: "Representative schematic; verify exact firmware version on physical board.",
  },
  {
    id: "antenna",
    code: "HW-02",
    name: "PCB Meander Antenna & Keep-Out",
    summary:
      "Impedance-matched gold meander trace inside copper ground keep-out zone at board tip.",
    spec: "2.4 GHz ISM PCB trace · ground-free keep-out",
    caveat: "Representative layout — do not substitute unverified S3/WROOM variants.",
  },
  {
    id: "usb-port",
    code: "HW-03",
    name: "Micro-USB, Schottky Diode & PWR LED",
    summary:
      "Stainless-shielded Micro-USB with 5 internal contact pins, protection diode, and power LED.",
    spec: "5V VBUS + D+/D- serial · NO direct browser-to-ESP32 link",
    caveat: "Companion exports CSVs for manual /upload ingestion.",
  },
  {
    id: "uart-bridge",
    code: "HW-04",
    name: "USB-UART QFN-28, Crystal & 3.3V LDO",
    summary:
      "28-lead QFN USB-to-UART bridge with 12 MHz crystal, SOT-223 AMS1117 LDO, and decoupling caps.",
    spec: "CP2102-class UART + 3.3V SOT-223 regulator + SMD passives",
    caveat: "Representative DevKit V1 power & serial bridge topology.",
  },
  {
    id: "buttons",
    code: "HW-05",
    name: "EN & BOOT SMD Tactile Switches",
    summary:
      "4-leg gull-wing tactile switches for hardware reset (EN) and flash boot (IO0 / BOOT).",
    spec: "EN (Reset) / IO0 (Flash Boot) + pull-up resistors",
    caveat: "Located flanking the Micro-USB connector.",
  },
  {
    id: "headers",
    code: "HW-06",
    name: "30 Gold Pin Headers & Silkscreen Rails",
    summary:
      "Dual 15-pin 2.54mm headers with copper annular solder pads, pin labels (3V3/VIN/GND/GPIO).",
    spec: "2 × 15 gold-plated pins · 2.54mm pitch",
    caveat: "Representative 30-pin DevKit V1 pinout markings.",
  },
];

// Representative 30-pin ESP32 DevKit V1 silkscreen labels (15 per side)
const LEFT_PINS = [
  "3V3",
  "EN",
  "VP",
  "VN",
  "D34",
  "D35",
  "D32",
  "D33",
  "D25",
  "D26",
  "D27",
  "D14",
  "D12",
  "GND",
  "D13",
];
const RIGHT_PINS = [
  "VIN",
  "GND",
  "D13",
  "D12",
  "D14",
  "D27",
  "D26",
  "D25",
  "D33",
  "D32",
  "TX2",
  "RX2",
  "D4",
  "D2",
  "D15",
];

function ExplodablePart({
  targetY,
  children,
}: {
  targetY: number;
  children: React.ReactNode;
}) {
  const ref = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.lerp(
      ref.current.position.y,
      targetY,
      0.12
    );
  });
  return <group ref={ref}>{children}</group>;
}

/** Tiny 0805 SMD Capacitor / Resistor with silver solder end-caps */
function SmdPassive({
  position,
  rotationY = 0,
  bodyColor = "#B47B44",
}: {
  position: [number, number, number];
  rotationY?: number;
  bodyColor?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.11, 0.045, 0.06]} />
        <meshStandardMaterial color={bodyColor} roughness={0.45} metalness={0.15} />
      </mesh>
      {[-0.048, 0.048].map((ox, i) => (
        <mesh key={i} position={[ox, 0, 0]}>
          <boxGeometry args={[0.024, 0.048, 0.064]} />
          <meshStandardMaterial color="#D1D5DB" roughness={0.22} metalness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function Esp32BoardAssembly({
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
  const accent = isDark ? "#F05E29" : "#E0531F";
  const pcbColor = isDark ? "#13171D" : "#1F242C";
  const edgeCol = isDark ? "#4B5563" : "#6B7280";
  const shieldCol = isDark ? "#A1A9B4" : "#B8C0CA";
  const goldPin = "#D8AE52";
  const silverCol = "#D1D5DB";

  const isSel = (id: string) => selectedId === id;
  const hi = (id: string, base: string) => (isSel(id) ? accent : base);

  // High-contrast laser-etched RF shield silkscreen
  const shieldTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#A3ABB6";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 10;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.strokeStyle = "#6B7280";
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, w - 64, h - 64);

      ctx.fillStyle = "#111317";
      ctx.font = "bold 36px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ESP32-WROOM", w / 2, h * 0.36);
      ctx.font = "bold 22px monospace";
      ctx.fillText("2.4 GHz Wi-Fi / BLE", w / 2, h * 0.52);
      ctx.fillStyle = "#9A2E0D";
      ctx.font = "bold 20px monospace";
      ctx.fillText("SCHEMATIC MODEL", w / 2, h * 0.72);
      ctx.fillStyle = "#1F2937";
      ctx.font = "16px monospace";
      ctx.fillText("FCC / PASSIVE RX", w / 2, h * 0.85);
    },
    512,
    512,
    []
  );

  // Detailed PCB top silkscreen with per-pin labels, traces, and board revision notice
  const pcbSilkTex = useSilkscreenTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#14181F";
      ctx.fillRect(0, 0, w, h);

      // Keep-out dashed border at antenna tip
      ctx.strokeStyle = "#D8AE52";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(86, 16, w - 172, 118);
      ctx.setLineDash([]);

      // PCB subtle copper trace artwork under solder mask
      ctx.strokeStyle = "#1E2632";
      ctx.lineWidth = 4;
      for (let i = 0; i < 15; i++) {
        const y = 175 + i * 53;
        ctx.beginPath();
        ctx.moveTo(64, y);
        ctx.lineTo(130, y);
        ctx.lineTo(185, y - 14);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(w - 64, y);
        ctx.lineTo(w - 130, y);
        ctx.lineTo(w - 185, y - 14);
        ctx.stroke();
      }

      // Per-pin silkscreen markings on both sides
      ctx.font = "bold 17px monospace";
      for (let i = 0; i < 15; i++) {
        const y = 180 + i * 53;
        const lName = LEFT_PINS[i];
        const rName = RIGHT_PINS[i];

        ctx.textAlign = "left";
        ctx.fillStyle =
          lName === "3V3" || lName === "GND" ? "#F05E29" : "#E5E7EB";
        ctx.fillText(lName, 64, y);

        ctx.textAlign = "right";
        ctx.fillStyle =
          rName === "VIN" || rName === "GND" ? "#F05E29" : "#E5E7EB";
        ctx.fillText(rName, w - 64, y);
      }

      // Component silkscreen labels
      ctx.textAlign = "center";
      ctx.fillStyle = "#9CA3AF";
      ctx.font = "bold 16px monospace";
      ctx.fillText("AMS1117", 132, 665);
      ctx.fillText("CP2102", w / 2, 760);
      ctx.fillText("PWR", 345, 800);
      ctx.fillText("EN", 125, 920);
      ctx.fillText("BOOT", w - 125, 920);

      ctx.fillStyle = "#F05E29";
      ctx.font = "bold 15px monospace";
      ctx.fillText("ESP32 DEVKIT V1 // REPRESENTATIVE", w / 2, 635);
    },
    512,
    1024,
    []
  );

  const pinBadge = (
    id: string,
    code: string,
    pos: [number, number, number],
    anchor?: [number, number, number]
  ) => {
    if (!showLabels) return null;
    return (
      <>
        {anchor && (
          <CadLeaderLine
            from={anchor}
            to={pos}
            color={isSel(id) ? accent : "#8A8D91"}
          />
        )}
        <Html position={pos} center>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(id);
            }}
            className={`px-1.5 py-0.5 border text-[9px] font-mono whitespace-nowrap shadow-sm transition-colors bg-surface/95 ${
              isSel(id)
                ? "border-telemetry text-telemetry font-bold"
                : "border-border text-text-primary hover:border-telemetry"
            }`}
          >
            {code}
          </button>
        </Html>
      </>
    );
  };

  return (
    <group position={[0, 0.58, 0]}>
      {/* Main PCB Substrate with Silkscreen + Edges */}
      <CadBox
        args={[2.84, 0.13, 5.26]}
        position={[0, 0, 0]}
        color={pcbColor}
        edgeColor={edgeCol}
        roughness={0.55}
        metalness={0.22}
      />
      {pcbSilkTex && (
        <mesh position={[0, 0.067, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.8, 5.22]} />
          <meshStandardMaterial map={pcbSilkTex} roughness={0.62} metalness={0.12} />
        </mesh>
      )}

      {/* 4 Corner Mounting Holes + Copper Annular Rings + Dark Drill Throughs */}
      {[
        [-1.2, -2.4],
        [1.2, -2.4],
        [-1.2, 2.4],
        [1.2, 2.4],
      ].map(([mx, mz], i) => (
        <group key={i} position={[mx, 0.068, mz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.065, 0.12, 24]} />
            <meshStandardMaterial color={goldPin} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.063, 24]} />
            <meshBasicMaterial color="#07080A" />
          </mesh>
        </group>
      ))}

      {/* PCB Meander Antenna Region + Impedance Feed Line */}
      <ExplodablePart targetY={exploded ? 0.38 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("antenna");
          }}
        >
          <CadBox
            args={[1.76, 0.036, 0.68]}
            position={[0, 0.084, -2.26]}
            color={hi("antenna", "#1D242E")}
            edgeColor={isSel("antenna") ? accent : goldPin}
            roughness={0.38}
            metalness={0.42}
          />
          <Line
            points={[
              [-0.64, 0.112, -2.02],
              [-0.64, 0.112, -2.46],
              [-0.38, 0.112, -2.46],
              [-0.38, 0.112, -2.1],
              [-0.12, 0.112, -2.1],
              [-0.12, 0.112, -2.46],
              [0.14, 0.112, -2.46],
              [0.14, 0.112, -2.1],
              [0.4, 0.112, -2.1],
              [0.4, 0.112, -2.46],
              [0.64, 0.112, -2.46],
            ]}
            color={isSel("antenna") ? accent : goldPin}
            lineWidth={3}
          />
          {pinBadge("antenna", "ANTENNA", [0.95, 0.56, -2.55], [0.3, 0.12, -2.28])}
        </group>
      </ExplodablePart>

      {/* RF Module, Castellated Half-Moon Pads & Metallic Shield Can */}
      <ExplodablePart targetY={exploded ? 0.98 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("rf-shield");
          }}
        >
          {/* Module Dark Carrier */}
          <CadBox
            args={[1.86, 0.075, 1.9]}
            position={[0, 0.105, -1.14]}
            color="#0F1216"
            edgeColor="#4B5563"
          />

          {/* Castellated Gold Solder Pads around Module Left, Right & Bottom Edges */}
          {Array.from({ length: 10 }).map((_, idx) => {
            const cz = -1.9 + idx * 0.175;
            return (
              <React.Fragment key={idx}>
                <mesh position={[-0.935, 0.105, cz]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.08, 10]} />
                  <meshStandardMaterial color={goldPin} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.935, 0.105, cz]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.08, 10]} />
                  <meshStandardMaterial color={goldPin} metalness={0.9} roughness={0.2} />
                </mesh>
              </React.Fragment>
            );
          })}
          {Array.from({ length: 8 }).map((_, idx) => {
            const cx = -0.7 + idx * 0.2;
            return (
              <mesh key={`b-${idx}`} position={[cx, 0.105, -0.19]}>
                <cylinderGeometry args={[0.032, 0.032, 0.08, 10]} />
                <meshStandardMaterial color={goldPin} metalness={0.9} roughness={0.2} />
              </mesh>
            );
          })}

          {/* Metallic Shield Stepped Lip + Main Can */}
          <CadBox
            args={[1.64, 0.05, 1.64]}
            position={[0, 0.165, -1.08]}
            color={silverCol}
            edgeColor="#E5E7EB"
            roughness={0.25}
            metalness={0.85}
          />
          <CadBox
            args={[1.56, 0.27, 1.56]}
            position={[0, 0.31, -1.08]}
            color={hi("rf-shield", shieldCol)}
            edgeColor={isSel("rf-shield") ? accent : "#F3F4F6"}
            roughness={0.25}
            metalness={0.82}
          />
          {shieldTex && (
            <mesh position={[0, 0.448, -1.08]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.48, 1.48]} />
              <meshStandardMaterial
                map={shieldTex}
                roughness={0.32}
                metalness={0.55}
                color={isSel("rf-shield") ? "#FED7AA" : "#FFFFFF"}
              />
            </mesh>
          )}
          {pinBadge("rf-shield", "ESP32 SHIELD + PADS", [-1.05, 0.96, -1.1], [0, 0.45, -1.08])}
        </group>
      </ExplodablePart>

      {/* USB-to-UART QFN-28 IC + Crystal + AMS1117 SOT-223 Regulator + SMD Passives */}
      <ExplodablePart targetY={exploded ? 0.68 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("uart-bridge");
          }}
        >
          {/* CP2102 QFN-28 IC Body + Pin-1 Dot */}
          <CadBox
            args={[0.52, 0.1, 0.52]}
            position={[0, 0.12, 1.05]}
            color={hi("uart-bridge", "#12151A")}
            edgeColor={isSel("uart-bridge") ? accent : "#64748B"}
          />
          <mesh position={[-0.18, 0.172, 0.87]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.032, 16]} />
            <meshBasicMaterial color={accent} />
          </mesh>
          {/* 28 QFN Edge Solder Leads (7 per side) */}
          {Array.from({ length: 7 }).map((_, i) => {
            const offset = -0.18 + i * 0.06;
            return (
              <React.Fragment key={i}>
                <mesh position={[offset, 0.08, 1.33]}>
                  <boxGeometry args={[0.028, 0.028, 0.06]} />
                  <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[offset, 0.08, 0.77]}>
                  <boxGeometry args={[0.028, 0.028, 0.06]} />
                  <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[-0.28, 0.08, 1.05 + offset]}>
                  <boxGeometry args={[0.06, 0.028, 0.028]} />
                  <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.28, 0.08, 1.05 + offset]}>
                  <boxGeometry args={[0.06, 0.028, 0.028]} />
                  <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
                </mesh>
              </React.Fragment>
            );
          })}

          {/* 12 MHz / 40 MHz Metallic Crystal Oscillator */}
          <CadBox
            args={[0.24, 0.09, 0.34]}
            position={[0.56, 0.115, 0.96]}
            color={silverCol}
            edgeColor="#F3F4F6"
            roughness={0.22}
            metalness={0.9}
          />

          {/* AMS1117 SOT-223 3.3V Regulator + Copper Heatsink Tab + 3 Leads */}
          <group position={[-0.68, 0.125, 0.56]}>
            <CadBox
              args={[0.38, 0.11, 0.56]}
              color={hi("uart-bridge", "#15181E")}
              edgeColor={isSel("uart-bridge") ? accent : goldPin}
            />
            {/* Top copper heatsink tab */}
            <mesh position={[-0.23, -0.02, 0]}>
              <boxGeometry args={[0.1, 0.04, 0.34]} />
              <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.22} />
            </mesh>
            {/* 3 gull-wing leads */}
            {[-0.18, 0, 0.18].map((lz, lIdx) => (
              <mesh key={lIdx} position={[0.24, -0.03, lz]}>
                <boxGeometry args={[0.12, 0.028, 0.055]} />
                <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* 0805 SMD Ceramic Capacitors & Resistors */}
          <SmdPassive position={[-0.68, 0.09, 0.08]} bodyColor="#B47B44" />
          <SmdPassive position={[-0.68, 0.09, 1.04]} bodyColor="#B47B44" />
          <SmdPassive position={[0.52, 0.09, 0.42]} rotationY={Math.PI / 2} bodyColor="#1F2937" />
          <SmdPassive position={[0.52, 0.09, 0.56]} rotationY={Math.PI / 2} bodyColor="#B47B44" />
          <SmdPassive position={[0.02, 0.09, 0.34]} bodyColor="#1F2937" />
          <SmdPassive position={[-0.22, 0.09, 0.34]} bodyColor="#B47B44" />

          {/* Serial Conduit from USB to UART to ESP32 */}
          <ConduitCurve
            points={[
              [0, 0.1, 2.02],
              [0, 0.12, 1.05],
              [0, 0.12, -0.22],
            ]}
            color={accent}
            radius={0.02}
            pulseCount={2}
            speed={0.45}
          />
          {pinBadge("uart-bridge", "CP2102 + AMS1117", [-1.45, 0.64, 0.85], [-0.45, 0.16, 0.82])}
        </group>
      </ExplodablePart>

      {/* Micro-USB Connector + 5 Internal Pins + Protection Diode + PWR/IO2 LEDs */}
      <ExplodablePart targetY={exploded ? 0.5 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("usb-port");
          }}
        >
          {/* Outer Stamped Steel Micro-USB Shell */}
          <CadBox
            args={[0.84, 0.28, 0.7]}
            position={[0, 0.2, 2.35]}
            color={hi("usb-port", "#B4BBC4")}
            edgeColor={isSel("usb-port") ? accent : "#F9FAFB"}
            roughness={0.2}
            metalness={0.9}
          />
          {/* Side Shield Anchor Tabs */}
          {[-0.44, 0.44].map((sx, i) => (
            <mesh key={i} position={[sx, 0.09, 2.35]}>
              <boxGeometry args={[0.06, 0.06, 0.36]} />
              <meshStandardMaterial color={silverCol} metalness={0.88} roughness={0.25} />
            </mesh>
          ))}
          {/* Dark Recessed Port Cavity */}
          <CadBox
            args={[0.66, 0.18, 0.08]}
            position={[0, 0.2, 2.67]}
            color="#07080A"
            edgeColor="#4B5563"
          />
          {/* Inner Plastic Contact Tongue + 5 Gold USB Pins */}
          <mesh position={[0, 0.2, 2.64]}>
            <boxGeometry args={[0.48, 0.045, 0.12]} />
            <meshStandardMaterial color="#181B20" roughness={0.6} />
          </mesh>
          {[-0.16, -0.08, 0, 0.08, 0.16].map((px, i) => (
            <mesh key={i} position={[px, 0.226, 2.65]}>
              <boxGeometry args={[0.025, 0.012, 0.1]} />
              <meshStandardMaterial color={goldPin} metalness={0.92} roughness={0.18} />
            </mesh>
          ))}

          {/* Schottky Protection Diode near USB VBUS */}
          <CadBox
            args={[0.24, 0.08, 0.14]}
            position={[-0.48, 0.105, 1.56]}
            color="#111317"
            edgeColor={silverCol}
          />
          {/* Power LED (Red) + GPIO2 Status LED (Amber) */}
          <CadBox
            args={[0.11, 0.055, 0.16]}
            position={[0.48, 0.095, 1.52]}
            color="#E03A34"
            emissive="#E03A34"
            emissiveIntensity={0.75}
            edgeColor="#FCA5A5"
          />
          <CadBox
            args={[0.11, 0.055, 0.16]}
            position={[0.48, 0.095, 1.3]}
            color="#D99621"
            emissive="#D99621"
            emissiveIntensity={0.35}
            edgeColor="#FDE68A"
          />
          {pinBadge("usb-port", "MICRO-USB (5-PIN)", [-1.25, 0.68, 2.55], [0, 0.34, 2.35])}
        </group>
      </ExplodablePart>

      {/* EN & BOOT Tactile Buttons with 4 SMD Corner Legs */}
      <ExplodablePart targetY={exploded ? 0.58 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("buttons");
          }}
        >
          {[-0.8, 0.8].map((x, idx) => (
            <group key={idx} position={[x, 0.13, 1.94]}>
              <CadBox
                args={[0.34, 0.11, 0.44]}
                color={hi("buttons", "#94A3B8")}
                edgeColor={isSel("buttons") ? accent : "#E2E8F0"}
                roughness={0.28}
                metalness={0.8}
              />
              {/* 4 Corner Gull-Wing Solder Legs */}
              {[
                [-0.19, -0.15],
                [0.19, -0.15],
                [-0.19, 0.15],
                [0.19, 0.15],
              ].map(([lx, lz], lIdx) => (
                <mesh key={lIdx} position={[lx, -0.04, lz]}>
                  <boxGeometry args={[0.07, 0.025, 0.06]} />
                  <meshStandardMaterial color={silverCol} metalness={0.9} roughness={0.2} />
                </mesh>
              ))}
              {/* Tactile Actuator Cap */}
              <CadCylinder
                args={[0.082, 0.082, 0.085, 18]}
                position={[0, 0.085, 0]}
                color="#111315"
                edgeColor={goldPin}
              />
            </group>
          ))}
          {pinBadge("buttons", "EN / BOOT SWITCHES", [1.55, 0.7, 2.15], [0.8, 0.24, 1.94])}
        </group>
      </ExplodablePart>

      {/* Dual 15-Pin Header Rails + Copper Solder Pads + 30 Gold Pins */}
      <ExplodablePart targetY={exploded ? -0.35 : 0}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect("headers");
          }}
        >
          {[-1.22, 1.22].map((railX, railIdx) => (
            <group key={railIdx}>
              {/* Top & Bottom Plastic Insulator Blocks */}
              <CadBox
                args={[0.24, 0.15, 4.18]}
                position={[railX, 0.14, 0.15]}
                color={isSel("headers") ? accent : "#16191E"}
                edgeColor={isSel("headers") ? "#FDBA74" : "#4B5563"}
              />
              <CadBox
                args={[0.24, 0.12, 4.18]}
                position={[railX, -0.13, 0.15]}
                color="#111317"
                edgeColor="#374151"
              />
              {Array.from({ length: 15 }).map((_, pinIdx) => {
                const pz = -1.74 + pinIdx * 0.27;
                const label =
                  railIdx === 0 ? LEFT_PINS[pinIdx] : RIGHT_PINS[pinIdx];
                const isPowerPin =
                  label === "3V3" || label === "VIN" || label === "GND";
                return (
                  <group key={pinIdx} position={[railX, 0, pz]}>
                    {/* Top PCB Annular Copper Solder Pad */}
                    <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[0.045, 0.088, 16]} />
                      <meshStandardMaterial color={goldPin} metalness={0.9} roughness={0.2} />
                    </mesh>
                    {/* Square Gold Pin Post (top nub + long underside header pin) */}
                    <mesh position={[0, 0.24, 0]} castShadow>
                      <boxGeometry args={[0.048, 0.12, 0.048]} />
                      <meshStandardMaterial
                        color={isPowerPin ? accent : goldPin}
                        metalness={0.92}
                        roughness={0.18}
                      />
                    </mesh>
                    <mesh position={[0, -0.32, 0]} castShadow>
                      <boxGeometry args={[0.048, 0.44, 0.048]} />
                      <meshStandardMaterial
                        color={isPowerPin ? accent : goldPin}
                        metalness={0.92}
                        roughness={0.18}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          ))}
          {pinBadge("headers", "30-PIN HEADERS (3V3/GND/GPIO)", [1.75, 0.5, -0.25], [1.22, 0.24, -0.25])}
        </group>
      </ExplodablePart>
    </group>
  );
}

export function Esp32HardwareScene({ fullHeight = false }: { fullHeight?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<string>("rf-shield");
  const [exploded, setExploded] = React.useState(false);
  const [showLabels, setShowLabels] = React.useState(true);
  const [autoRotate, setAutoRotate] = React.useState(true);

  const selected =
    ESP32_PARTS.find((p) => p.id === selectedId) ?? ESP32_PARTS[0];

  const handlePreset = (p: CameraPreset) => {
    setPreset(p);
    setPresetTrigger((n) => n + 1);
  };

  const fallback = (
    <div className="p-6 border border-border bg-bg font-mono text-xs">
      WEBGL FALLBACK // REPRESENTATIVE ESP32 DEVKIT V1 SCHEMATIC
    </div>
  );

  return (
    <div className="border border-border bg-surface flex flex-col h-full">
      <SceneToolbar
        preset={preset}
        onPreset={handlePreset}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        badge="REPRESENTATIVE SCHEMATIC MODEL"
      />
      <div className="relative flex-1 min-h-[380px]">
        <div className={fullHeight ? "h-[460px] lg:h-[520px]" : "h-[380px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[5.0, 3.9, 5.2]}
            fov={33}
            gridSize={16}
            fallback={fallback}
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={[5.0, 3.9, 5.2]}
              topPosition={[0.01, 8.2, 0.01]}
              elevationPosition={[7.0, 1.5, 0.01]}
              target={[0, 0.58, 0]}
              minDistance={2.6}
              maxDistance={16}
              autoRotate={autoRotate}
            />
            <Esp32BoardAssembly
              isDark={isDark}
              selectedId={selectedId}
              onSelect={setSelectedId}
              exploded={exploded}
              showLabels={showLabels}
            />
          </CadViewportCanvas>
        </div>

        {/* Sleek Floating 3D Component HUD */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[375px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-telemetry font-semibold">
              {selected.code} // {selected.name}
            </span>
            <div className="flex gap-1">
              {ESP32_PARTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-5 h-5 border font-mono text-[9px] ${
                    selectedId === p.id
                      ? "border-telemetry bg-telemetry text-white"
                      : "border-border bg-bg text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-text-primary leading-snug">
            {selected.summary}
          </p>
          <div className="text-[10px] font-mono text-text-secondary">
            {selected.spec} · <span className="text-unknown">{selected.caveat}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
