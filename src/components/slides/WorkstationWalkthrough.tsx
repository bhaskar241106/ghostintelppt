"use client";

import * as React from "react";
import { WORKSTATION_MODULES } from "@/data/presentation-data";
import { DemoAnalyticsCharts } from "./DemoAnalyticsCharts";

export function WorkstationWalkthrough() {
  const [selectedRoute, setSelectedRoute] = React.useState(
    WORKSTATION_MODULES[0].route
  );
  const [imgError, setImgError] = React.useState<Record<string, boolean>>({});
  const [showCharts, setShowCharts] = React.useState(false);

  const active =
    WORKSTATION_MODULES.find((m) => m.route === selectedRoute) ??
    WORKSTATION_MODULES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {WORKSTATION_MODULES.map((m) => (
            <button
              key={m.route}
              type="button"
              onClick={() => {
                setSelectedRoute(m.route);
                setShowCharts(false);
              }}
              className={`px-2.5 py-1.5 border text-[11px] font-mono transition-colors ${
                !showCharts && selectedRoute === m.route
                  ? "border-telemetry bg-telemetry/15 text-telemetry"
                  : "border-border bg-surface text-text-secondary hover:text-text-primary"
              }`}
            >
              {m.route}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowCharts(true)}
            className={`px-2.5 py-1.5 border text-[11px] font-mono transition-colors ${
              showCharts
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            DEMO ANALYTICS CHARTS
          </button>
        </div>
      </div>

      {showCharts ? (
        <DemoAnalyticsCharts />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-border bg-surface">
          <div className="lg:col-span-8 bg-bg border-b lg:border-b-0 lg:border-r border-border p-3 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-text-secondary">
              <span>CAPTURED WORKSTATION UI: {active.route}</span>
              <span className="px-1.5 py-0.5 border border-border bg-surface">
                {active.status}
              </span>
            </div>

            {!imgError[active.route] ? (
              <div className="relative border border-border bg-surface overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.screenshot}
                  alt={`GHOST INTEL ${active.title} (${active.route}) screenshot`}
                  className="w-full h-auto max-h-[370px] object-cover object-top"
                  onError={() =>
                    setImgError((prev) => ({ ...prev, [active.route]: true }))
                  }
                />
              </div>
            ) : (
              <div className="h-[320px] border border-dashed border-border flex flex-col items-center justify-center p-6 text-center font-mono text-xs text-text-secondary">
                <div className="text-telemetry mb-2">
                  SCREENSHOT PLACEHOLDER ({active.route})
                </div>
                <p className="max-w-md">{active.summary}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="cad-label">MODULE SPECIFICATION</div>
              <h3 className="font-display text-lg font-semibold text-text-primary">
                {active.title}
              </h3>
              <div className="font-mono text-xs text-telemetry">
                ROUTE: {active.route}
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                {active.summary}
              </p>
            </div>

            <div className="border-t border-border pt-3 space-y-2 text-[11px] font-mono text-text-secondary">
              <div>
                • <span className="text-text-primary">/login</span> exists in source, but{" "}
                <code className="text-telemetry">middleware.ts</code> currently redirects to{" "}
                <code className="text-telemetry">/dashboard</code> for local IndexedDB mode.
              </div>
              <div>
                • <span className="text-text-primary">Resilience Lab</span> stores authorized PMF notes in isolated{" "}
                <code className="text-telemetry">lab_tests</code> — never mixed with passive scans.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
