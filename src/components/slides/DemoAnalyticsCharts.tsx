"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DEMO_AUTH_DISTRIBUTION, DEMO_SPATIAL_NODES } from "@/data/presentation-data";

export function DemoAnalyticsCharts() {
  const rssiData = React.useMemo(
    () =>
      DEMO_SPATIAL_NODES.map((n) => ({
        name: n.isHidden ? "<HIDDEN>" : (n.ssid ?? n.bssid).slice(0, 14),
        rssi: n.rssi,
        fill: "#F05E29",
      })),
    []
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="border border-border bg-surface p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="cad-label">AUTH CLASSIFICATION (BSSIDs)</span>
          <span className="px-1.5 py-0.5 border border-unknown text-unknown font-mono text-[9px]">
            DEMO / SIMULATED
          </span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DEMO_AUTH_DISTRIBUTION} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: "var(--text-secondary)", fontFamily: "monospace" }}
                axisLine={{ stroke: "var(--border-structural)" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: "var(--text-secondary)", fontFamily: "monospace" }}
                axisLine={{ stroke: "var(--border-structural)" }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-structural)",
                  fontSize: "11px",
                  fontFamily: "monospace",
                }}
              />
              <Bar dataKey="count">
                {DEMO_AUTH_DISTRIBUTION.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border border-border bg-surface p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="cad-label">PEAK RSSI (dBm) — NOT SECURITY SCORE</span>
          <span className="px-1.5 py-0.5 border border-unknown text-unknown font-mono text-[9px]">
            DEMO / SIMULATED
          </span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rssiData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: "var(--text-secondary)", fontFamily: "monospace" }}
                axisLine={{ stroke: "var(--border-structural)" }}
                tickLine={false}
              />
              <YAxis
                domain={[-100, -30]}
                tick={{ fontSize: 10, fill: "var(--text-secondary)", fontFamily: "monospace" }}
                axisLine={{ stroke: "var(--border-structural)" }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-structural)",
                  fontSize: "11px",
                  fontFamily: "monospace",
                }}
              />
              <Bar dataKey="rssi" fill="#F05E29" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
