"use client";

import * as React from "react";
import { Html, Line } from "@react-three/drei";
import { useTheme } from "next-themes";
import { VERIFIED_SCHEMA_TABLES, type SchemaTableSpec } from "@/data/presentation-data";
import { CadBox, CadCylinder, ConduitCurve } from "./CadPrimitives";
import {
  CadViewportCanvas,
  CameraRig,
  SceneToolbar,
  type CameraPreset,
} from "./SceneShell";

const TABLE_POSITIONS: Record<string, [number, number, number]> = {
  profiles: [-4.4, 0, -2.5],
  workspaces: [-1.4, 0, -2.5],
  workspace_members: [1.6, 0, -2.5],
  surveys: [-4.4, 0, 0.3],
  scan_batches: [-1.4, 0, 0.3],
  import_files: [1.6, 0, 0.3],
  processing_events: [4.6, 0, 0.3],
  access_points: [-3.0, 0, 3.0],
  observations: [0.4, 0, 3.0],
  lab_tests: [4.8, 0, 3.0],
};

const TABLE_LINKS: Array<[string, string, string]> = [
  ["workspaces", "workspace_members", "#3E8262"],
  ["workspaces", "surveys", "#3E8262"],
  ["surveys", "scan_batches", "#8A8D91"],
  ["scan_batches", "import_files", "#8A8D91"],
  ["import_files", "processing_events", "#D99621"],
  ["import_files", "observations", "#F05E29"],
  ["access_points", "observations", "#3E8262"],
  ["workspaces", "lab_tests", "#D99621"],
];

function DatabaseSceneContent({
  isDark,
  selectedTable,
  onSelect,
  exploded,
  showLabels,
}: {
  isDark: boolean;
  selectedTable: string;
  onSelect: (name: string) => void;
  exploded: boolean;
  showLabels: boolean;
}) {
  const accent = isDark ? "#F05E29" : "#E0531F";
  const bodyCol = isDark ? "#131517" : "#FFFFFF";
  const edgeCol = isDark ? "#4B5563" : "#9CA3AF";

  const layerColor = (layer: SchemaTableSpec["layer"], sel: boolean) => {
    if (sel) return accent;
    switch (layer) {
      case "TENANCY":
        return "#3E8262";
      case "SURVEY_INGEST":
        return "#8A8D91";
      case "INTELLIGENCE":
        return "#3E8262";
      case "ISOLATED_LAB":
        return "#D99621";
    }
  };

  return (
    <group position={[0, 0.15, 0]}>
      {/* PostgreSQL Relational Core Plinth */}
      <CadBox
        args={[12.8, 0.14, 8.6]}
        position={[0.1, -0.07, 0.25]}
        color={isDark ? "#101215" : "#DCDAD2"}
        edgeColor={isDark ? "#3E8262" : "#2B5B44"}
      />

      {/* Supabase RLS Perimeter Frame */}
      <Line
        points={[
          [-6.3, 0.05, -4.0],
          [6.5, 0.05, -4.0],
          [6.5, 0.05, 4.55],
          [-6.3, 0.05, 4.55],
          [-6.3, 0.05, -4.0],
        ]}
        color={isDark ? "#3E8262" : "#2B5B44"}
        lineWidth={2.2}
      />

      {/* Supabase Platform Core Marker (PostgreSQL Source of Truth + Managed Wrapper) */}
      <group position={[4.6, 0.45, -2.5]}>
        <CadCylinder
          args={[0.72, 0.72, 0.75, 24]}
          color="#2B5B44"
          edgeColor="#86EFAC"
        />
        {showLabels && (
          <Html position={[0, 0.65, 0]} center>
            <div className="px-1.5 py-0.5 border border-protected bg-surface/95 font-mono text-[8px] text-protected whitespace-nowrap">
              POSTGRESQL CORE + SUPABASE RLS
            </div>
          </Html>
        )}
      </group>

      {/* Isolated lab_tests Vault Boundary */}
      <Line
        points={[
          [3.15, 0.08, 1.75],
          [6.45, 0.08, 1.75],
          [6.45, 0.08, 4.45],
          [3.15, 0.08, 4.45],
          [3.15, 0.08, 1.75],
        ]}
        color="#D99621"
        lineWidth={2.2}
      />

      {/* Verified FK Conduits */}
      {TABLE_LINKS.map(([a, b, col], idx) => {
        const pa = TABLE_POSITIONS[a];
        const pb = TABLE_POSITIONS[b];
        if (!pa || !pb) return null;
        return (
          <ConduitCurve
            key={idx}
            points={[
              [pa[0], 0.25, pa[2]],
              [(pa[0] + pb[0]) / 2, 0.42, (pa[2] + pb[2]) / 2],
              [pb[0], 0.25, pb[2]],
            ]}
            color={col}
            radius={0.02}
            pulseCount={1}
            speed={0.25}
            opacity={0.55}
          />
        );
      })}

      {/* 10 Verified Tables */}
      {VERIFIED_SCHEMA_TABLES.map((t) => {
        const pos = TABLE_POSITIONS[t.name] ?? [0, 0, 0];
        const isSel = selectedTable === t.name;
        const height =
          t.name === "observations" ? 1.4 : t.name === "access_points" ? 1.18 : 0.86;
        const yLift =
          exploded && t.layer === "ISOLATED_LAB"
            ? 0.85
            : exploded && t.layer === "TENANCY"
            ? 0.45
            : 0;

        return (
          <group
            key={t.name}
            position={[pos[0], yLift, pos[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(t.name);
            }}
          >
            <CadBox
              args={[2.05, height, 1.28]}
              position={[0, height / 2, 0]}
              color={bodyCol}
              edgeColor={isSel ? accent : edgeCol}
            />
            <CadBox
              args={[2.08, 0.1, 1.3]}
              position={[0, height + 0.05, 0]}
              color={layerColor(t.layer, isSel)}
              edgeColor={isSel ? "#FDBA74" : "#E5E7EB"}
            />
            {showLabels && (
              <Html position={[0, height + 0.36, 0]} center>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(t.name);
                  }}
                  className={`px-1.5 py-0.5 border text-[9px] font-mono whitespace-nowrap bg-surface/95 ${
                    isSel
                      ? "border-telemetry text-telemetry font-bold"
                      : "border-border text-text-primary hover:border-telemetry"
                  }`}
                >
                  {t.name}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function DatabaseArchitectureScene({
  fullHeight = false,
}: {
  fullHeight?: boolean;
}) {
  const { theme } = useTheme();
  const isDark = theme !== "light";
  const [preset, setPreset] = React.useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [selectedTable, setSelectedTable] = React.useState<string>("observations");
  const [exploded, setExploded] = React.useState(false);
  const [showLabels, setShowLabels] = React.useState(true);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const table =
    VERIFIED_SCHEMA_TABLES.find((t) => t.name === selectedTable) ??
    VERIFIED_SCHEMA_TABLES[0];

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
        badge="10 VERIFIED TABLES · SUPABASE WRAPS POSTGRESQL"
      />
      <div className="relative">
        <div className={fullHeight ? "h-[460px] lg:h-[510px]" : "h-[410px]"}>
          <CadViewportCanvas
            isDark={isDark}
            cameraPosition={[0, 8.8, 11.2]}
            fov={35}
            gridSize={24}
            fallback={
              <div className="p-6 font-mono text-xs">
                STATIC FALLBACK: 10-Table PostgreSQL & Supabase Schema
              </div>
            }
          >
            <CameraRig
              preset={preset}
              presetTrigger={presetTrigger}
              isoPosition={[0, 8.8, 11.2]}
              topPosition={[0.01, 15.6, 0.01]}
              elevationPosition={[0, 2.6, 13.2]}
              target={[0.1, 0.4, 0.3]}
              minDistance={5}
              maxDistance={26}
              autoRotate={autoRotate}
            />
            <DatabaseSceneContent
              isDark={isDark}
              selectedTable={selectedTable}
              onSelect={setSelectedTable}
              exploded={exploded}
              showLabels={showLabels}
            />
          </CadViewportCanvas>
        </div>

        {/* Sleek Floating Table HUD */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[480px] border border-border bg-surface/95 backdrop-blur-sm p-3 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-telemetry font-semibold">
              public.{table.name} // {table.layer}
            </span>
            <span className="font-mono text-[9px] text-protected">
              {table.rlsPolicy}
            </span>
          </div>
          <p className="text-[11px] text-text-primary leading-snug">
            {table.purpose}
          </p>
          <div className="font-mono text-[10px] text-text-secondary truncate">
            PK: {table.primaryKey} {table.uniqueKeys.length > 0 ? `· UNIQUE: ${table.uniqueKeys.join(", ")}` : ""}
          </div>
          <div className="font-mono text-[9.5px] text-unknown">
            CAVEAT: SQL policies verified in 0001_initial_schema.sql · Local IndexedDB active by default.
          </div>
        </div>
      </div>
    </div>
  );
}
