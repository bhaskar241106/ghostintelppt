"use client";

import * as React from "react";
import { ShieldAlert, ShieldCheck, HelpCircle, Lock } from "lucide-react";
import { classifyAuthMode, type AuthClassification } from "@/lib/ghost-engine";

const PRESETS = [
  { label: "[ESS] alone", value: "[ESS]" },
  { label: "Blank", value: "" },
  { label: "[OWE][ESS]", value: "[OWE][ESS]" },
  { label: "[WPA2-PSK-CCMP][ESS]", value: "[WPA2-PSK-CCMP][ESS]" },
  { label: "[WPA3-SAE-CCMP][ESS]", value: "[WPA3-SAE-CCMP][ESS]" },
  { label: "[WEP][ESS]", value: "[WEP][ESS]" },
  { label: "[WPA-PSK-TKIP][ESS]", value: "[WPA-PSK-TKIP][ESS]" },
  { label: "[OPEN][ESS]", value: "[OPEN][ESS]" },
];

const BADGE_STYLE: Record<AuthClassification, string> = {
  OPEN: "border-exposure text-exposure bg-exposure/10",
  ENHANCED_OPEN: "border-unknown text-unknown bg-unknown/10",
  PROTECTED: "border-protected text-protected bg-protected/10",
  UNKNOWN: "border-border text-text-secondary bg-surface-muted",
};

export function AuthClassifierSandbox() {
  const [rawInput, setRawInput] = React.useState("[ESS]");
  const result = React.useMemo(() => classifyAuthMode(rawInput), [rawInput]);

  return (
    <div className="border border-border bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <span className="cad-label text-telemetry">
          CONSERVATIVE CLASSIFIER SANDBOX (classifyAuthMode)
        </span>
        <span className="px-2 py-0.5 border border-unknown text-unknown font-mono text-[10px]">
          [ESS] ALONE → UNKNOWN (NEVER OPEN)
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setRawInput(p.value)}
            className={`px-2 py-1 border text-[10px] font-mono transition-colors ${
              rawInput === p.value
                ? "border-telemetry bg-telemetry/15 text-telemetry"
                : "border-border bg-bg text-text-secondary hover:text-text-primary"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <input
          id="auth-test-input"
          type="text"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="Raw AuthMode string..."
          aria-label="Raw AuthMode input string"
          className="md:col-span-5 h-10 px-3 border border-border bg-bg font-mono text-xs text-text-primary focus:outline-none focus:border-telemetry"
        />

        <div className="md:col-span-7 border border-border bg-bg p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="font-mono text-[11px] text-text-primary">
              {result.reason}
            </div>
            {result.deprecatedCrypto && (
              <div className="text-[10px] font-mono text-unknown">
                DEPRECATED: {result.deprecatedCryptoDetails}
              </div>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-xs font-semibold shrink-0 ${BADGE_STYLE[result.classification]}`}
          >
            {result.classification === "OPEN" && <ShieldAlert className="w-3.5 h-3.5" />}
            {result.classification === "PROTECTED" && <ShieldCheck className="w-3.5 h-3.5" />}
            {result.classification === "ENHANCED_OPEN" && <Lock className="w-3.5 h-3.5" />}
            {result.classification === "UNKNOWN" && <HelpCircle className="w-3.5 h-3.5" />}
            <span>{result.classification}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
