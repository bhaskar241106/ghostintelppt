"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);
  const isDark = mounted ? theme !== "light" : true;

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="px-2.5 py-1.5 border border-border bg-surface text-[11px] font-mono text-text-primary hover:border-telemetry inline-flex items-center gap-1.5 transition-colors"
      aria-label="Toggle dark/light theme"
      title="Toggle theme (T)"
    >
      {isDark ? <Sun className="w-3.5 h-3.5 text-telemetry" /> : <Moon className="w-3.5 h-3.5 text-telemetry" />}
      <span className="hidden sm:inline">
        {isDark ? "OBSIDIAN" : "DOSSIER"}
      </span>
    </button>
  );
}
