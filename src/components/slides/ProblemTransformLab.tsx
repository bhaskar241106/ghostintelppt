"use client";

import * as React from "react";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { RAW_VS_STRUCTURED_SAMPLE } from "@/data/presentation-data";

export function ProblemTransformLab() {
  const [selectedId, setSelectedId] = React.useState(RAW_VS_STRUCTURED_SAMPLE[0].id);
  const current =
    RAW_VS_STRUCTURED_SAMPLE.find((r) => r.id === selectedId) ??
    RAW_VS_STRUCTURED_SAMPLE[0];

  return (
    <div className="border border-border bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <span className="cad-label text-telemetry">
          RAW CSV → STRUCTURED INTELLIGENCE TRANSFORM
        </span>
        <div className="flex gap-1.5 font-mono text-[10px]">
          {RAW_VS_STRUCTURED_SAMPLE.map((row, idx) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setSelectedId(row.id)}
              className={`px-2.5 py-1 border transition-colors ${
                selectedId === row.id
                  ? "border-telemetry bg-telemetry/15 text-telemetry"
                  : "border-border bg-bg text-text-secondary hover:text-text-primary"
              }`}
            >
              CASE 0{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-stretch font-mono text-[11px]">
        <div className="md:col-span-5 border border-border bg-bg p-3 flex flex-col justify-between gap-2">
          <div className="cad-label text-exposure">RAW WIGLE / GHOSTESP ROW</div>
          <code className="text-text-primary break-all leading-relaxed">
            {current.rawCsv}
          </code>
          <div className="flex items-start gap-1.5 text-[10px] text-unknown pt-2 border-t border-border-subtle">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{current.issue}</span>
          </div>
        </div>

        <div className="md:col-span-1 flex items-center justify-center">
          <ArrowRight className="w-4 h-4 text-telemetry rotate-90 md:rotate-0" />
        </div>

        <div className="md:col-span-5 border border-border bg-bg p-3 space-y-1">
          <div className="cad-label text-protected mb-1.5">
            NORMALIZED + TRACEABLE RECORD
          </div>
          <div>BSSID: <span className="text-text-primary">{current.structured.bssid}</span></div>
          <div>SSID: <span className="text-text-primary">{current.structured.ssid}</span></div>
          <div>AUTH: <span className="text-telemetry">{current.structured.authClassification}</span></div>
          <div>GPS: <span className="text-text-secondary">{current.structured.gpsStatus}</span></div>
          <div>RSSI: <span className="text-text-secondary">{current.structured.rssi}</span></div>
        </div>
      </div>
    </div>
  );
}
