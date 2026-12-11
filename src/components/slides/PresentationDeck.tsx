"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Layers,
  MessageSquare,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SLIDES, TEAM_NAME } from "@/data/presentation-data";
import { soundFx } from "@/lib/sound-fx";
import { ThemeToggle } from "./ThemeToggle";
import { WelcomePreloader } from "./WelcomePreloader";
import { SmokeCanvas } from "./SmokeCanvas";
import { IntelChatbotDrawer } from "./IntelChatbotDrawer";
import { ProblemTransformLab } from "./ProblemTransformLab";
import { AuthClassifierSandbox } from "./AuthClassifierSandbox";
import { WorkstationWalkthrough } from "./WorkstationWalkthrough";

const Esp32HardwareScene = dynamic(
  () =>
    import("@/components/three/Esp32HardwareScene").then(
      (m) => m.Esp32HardwareScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D ESP32 SCHEMATIC...
      </div>
    ),
  }
);

const ArchitectureFlowScene = dynamic(
  () =>
    import("@/components/three/ArchitectureFlowScene").then(
      (m) => m.ArchitectureFlowScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D ARCHITECTURE FLOW...
      </div>
    ),
  }
);

const IngestionPipelineScene = dynamic(
  () =>
    import("@/components/three/IngestionPipelineScene").then(
      (m) => m.IngestionPipelineScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D INGESTION PIPELINE...
      </div>
    ),
  }
);

const DatabaseArchitectureScene = dynamic(
  () =>
    import("@/components/three/DatabaseArchitectureScene").then(
      (m) => m.DatabaseArchitectureScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D POSTGRESQL / SUPABASE SCHEMA...
      </div>
    ),
  }
);

const RfSpatialFieldScene = dynamic(
  () =>
    import("@/components/three/RfSpatialFieldScene").then(
      (m) => m.RfSpatialFieldScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D RF SPATIAL FIELD...
      </div>
    ),
  }
);

const TechStackScene = dynamic(
  () =>
    import("@/components/three/TechStackScene").then(
      (m) => m.TechStackScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] border border-border bg-bg flex items-center justify-center font-mono text-xs text-text-secondary">
        INITIALIZING 3D TECHNOLOGY STACK...
      </div>
    ),
  }
);

function SlideHeader({
  kicker,
  title,
  tag,
}: {
  kicker: string;
  title: string;
  tag?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2 pb-2.5 border-b border-border">
      <div>
        <div className="cad-label text-telemetry">{kicker}</div>
        <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-text-primary mt-0.5">
          {title}
        </h1>
      </div>
      {tag && (
        <span className="px-2 py-0.5 border border-border bg-surface font-mono text-[10px] text-text-secondary">
          {tag}
        </span>
      )}
    </div>
  );
}

export function PresentationDeck() {
  const [showPreloader, setShowPreloader] = React.useState(true);
  const [sfxEnabled, setSfxEnabled] = React.useState(true);
  const [slideIndex, setSlideIndex] = React.useState(0);
  const [showOverview, setShowOverview] = React.useState(false);
  const [showNotes, setShowNotes] = React.useState(false);
  const [showChat, setShowChat] = React.useState(false);

  const currentSlide = SLIDES[slideIndex];

  const go = React.useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, next));
      if (clamped !== slideIndex) {
        soundFx.playSlideTick();
        setSlideIndex(clamped);
      }
    },
    [slideIndex]
  );

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    soundFx.setEnabled(next);
    if (next) soundFx.playNodeSelect();
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (showOverview) {
        if (e.key === "Escape" || e.key === "g" || e.key === "G") {
          setShowOverview(false);
          e.preventDefault();
        }
        return;
      }

      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
          go(slideIndex + 1);
          e.preventDefault();
          break;
        case "ArrowLeft":
        case "PageUp":
          go(slideIndex - 1);
          e.preventDefault();
          break;
        case "Home":
          go(0);
          e.preventDefault();
          break;
        case "End":
          go(SLIDES.length - 1);
          e.preventDefault();
          break;
        case "g":
        case "G":
          setShowOverview((v) => !v);
          e.preventDefault();
          break;
        case "n":
        case "N":
          setShowNotes((v) => !v);
          e.preventDefault();
          break;
        case "c":
        case "C":
          setShowChat((v) => !v);
          e.preventDefault();
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go, showOverview, slideIndex]);

  const progressPct = ((slideIndex + 1) / SLIDES.length) * 100;

  return (
    <div className="min-h-screen bg-bg text-text-primary cad-grid-bg flex flex-col relative overflow-x-hidden">
      <SmokeCanvas intensity="ambient" className="z-0 opacity-60" />
      {showPreloader && (
        <WelcomePreloader onComplete={() => setShowPreloader(false)} />
      )}
      {/* Compact Presentation Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-text-primary shrink-0"
              aria-hidden="true"
            >
              <path
                d="M12 2.5C7.85786 2.5 4.5 5.85786 4.5 10V19.5L7.5 17.5L10 19.5L12 17.5L14 19.5L16.5 17.5L19.5 19.5V10C19.5 5.85786 16.1421 2.5 12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="12" cy="9.5" r="1.75" fill="var(--accent-telemetry)" />
            </svg>
            <span className="font-display text-sm font-semibold tracking-[0.14em]">
              GHOST INTEL
            </span>
            <span className="hidden md:inline font-mono text-[10px] text-text-muted">
              // OBSERVE · STRUCTURE · UNDERSTAND
            </span>
          </div>

          {/* Direct Slide Step Pills */}
          <div className="hidden lg:flex items-center gap-1 font-mono text-[10px]">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(idx)}
                title={`${s.number} — ${s.title}`}
                className={`px-2 py-1 border transition-colors ${
                  idx === slideIndex
                    ? "border-telemetry bg-telemetry text-white font-semibold"
                    : "border-border bg-bg text-text-secondary hover:text-text-primary hover:border-telemetry"
                }`}
              >
                {s.number}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowPreloader(true)}
              className="px-2 py-1 border border-border bg-surface text-[10px] font-mono text-text-secondary hover:text-telemetry hover:border-telemetry inline-flex items-center gap-1"
              title="Replay Ghost Smoke Intro"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden xl:inline">INTRO</span>
            </button>
            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxEnabled}
              className={`px-2 py-1 border text-[10px] font-mono inline-flex items-center gap-1 ${
                sfxEnabled
                  ? "border-protected/70 bg-protected/10 text-protected"
                  : "border-border bg-surface text-text-secondary"
              }`}
              title="Toggle UI Sound FX"
            >
              {sfxEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
              <span className="hidden xl:inline">SFX</span>
            </button>
            <button
              type="button"
              onClick={() => setShowChat(true)}
              className="px-2 py-1 border border-telemetry/70 bg-telemetry/10 text-[10px] font-mono text-telemetry hover:bg-telemetry/20 inline-flex items-center gap-1"
              title="Open AI Q&A Assistant (C)"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ASK AI</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOverview(true)}
              className="px-2 py-1 border border-border bg-surface text-[10px] font-mono text-text-secondary hover:text-text-primary hover:border-telemetry inline-flex items-center gap-1"
              title="Slide index (G)"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">INDEX</span>
            </button>
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              aria-pressed={showNotes}
              className={`px-2 py-1 border text-[10px] font-mono inline-flex items-center gap-1 ${
                showNotes
                  ? "border-telemetry bg-telemetry/15 text-telemetry"
                  : "border-border bg-surface text-text-secondary hover:text-text-primary"
              }`}
              title="Speaker notes (N)"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">NOTES</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
        <div className="h-[2px] w-full bg-border-subtle">
          <div
            className="h-full bg-telemetry transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Visual Stage */}
      <main className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-4 py-4 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            {/* SLIDE 01 — Product Reveal */}
            {currentSlide.id === "reveal" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                <div className="lg:col-span-4 border border-border bg-surface p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="inline-block px-2 py-0.5 border border-telemetry/70 bg-telemetry/10 font-mono text-[10px] text-telemetry tracking-widest">
                      TEAM // {TEAM_NAME}
                    </div>
                    <div className="cad-label text-text-secondary">
                      01 // ENGINEERING PRESENTATION
                    </div>
                    <h1 className="font-display text-4xl font-bold tracking-tight text-text-primary leading-none">
                      GHOST INTEL
                    </h1>
                    <p className="font-display text-sm text-text-primary leading-snug">
                      Tactical Geospatial Wi-Fi Intelligence &amp; Wireless Security Posture Workstation
                    </p>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Converts passive GhostESP Companion CSV telemetry into structured, BSSID-indexed spatial intelligence — preserving uncertainty.
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border">
                    <div className="font-display text-base font-bold tracking-wide text-telemetry">
                      OBSERVE. STRUCTURE. UNDERSTAND.
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 font-mono text-[9.5px]">
                      <div className="border border-border bg-bg p-2">
                        <div className="text-text-muted">DEVICE</div>
                        <div className="text-text-primary mt-0.5">ESP32 V1</div>
                      </div>
                      <div className="border border-border bg-bg p-2">
                        <div className="text-text-muted">PIPELINE</div>
                        <div className="text-text-primary mt-0.5">6-STAGE</div>
                      </div>
                      <div className="border border-border bg-bg p-2">
                        <div className="text-text-muted">SCHEMA</div>
                        <div className="text-text-primary mt-0.5">10 TABLES</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <Esp32HardwareScene fullHeight />
                </div>
              </div>
            )}

            {/* SLIDE 02 — The Problem */}
            {currentSlide.id === "problem" && (
              <div className="space-y-3.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="Why Raw Wireless CSV Exports Fail as an Intelligence Workspace"
                  tag="CLICK CASES BELOW TO INSPECT NORMALIZATION"
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {[
                    ["SSID ≠ Identity", "Multiple radios share SSIDs; hidden SSIDs arrive blank."],
                    ["[ESS] ≠ Open", "Capability flags alone never prove unencrypted access."],
                    ["RSSI ≠ Security", "Signal strength (dBm) depends on range & walls, not crypto."],
                    ["GPS ≠ Router", "Coordinates record scanner position, often missing or (0,0)."],
                  ].map(([t, b]) => (
                    <div key={t} className="border border-border bg-surface p-3">
                      <div className="font-display text-xs font-semibold text-telemetry">
                        {t}
                      </div>
                      <div className="text-[11px] text-text-secondary mt-1 leading-snug">
                        {b}
                      </div>
                    </div>
                  ))}
                </div>
                <ProblemTransformLab />
              </div>
            )}

            {/* SLIDE 03 — Technology Stack Pipeline */}
            {currentSlide.id === "techstack" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="GHOST INTEL | From Edge Capture to Wireless Intelligence"
                  tag="6-STAGE HORIZONTAL 3D TECHNOLOGY PIPELINE"
                />
                <TechStackScene fullHeight />
              </div>
            )}

            {/* SLIDE 04 — End-to-End Architecture */}
            {currentSlide.id === "architecture" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="3D End-to-End Hardware-to-Software Architecture"
                  tag="CLICK ANY 3D LAYER · DRAG TO ORBIT · EXPLODE"
                />
                <ArchitectureFlowScene fullHeight />
              </div>
            )}

            {/* SLIDE 05 — Six-Stage Ingestion Pipeline */}
            {currentSlide.id === "pipeline" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="3D Six-Stage Deterministic Ingestion Pipeline"
                  tag="CLICK STAGES 1–6 TO INSPECT MECHANISM & GUARDS"
                />
                <IngestionPipelineScene fullHeight />
              </div>
            )}

            {/* SLIDE 06 — Authentication Intelligence */}
            {currentSlide.id === "auth" && (
              <div className="space-y-3.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="Conservative Authentication Metadata Classification"
                  tag="INTERACTIVE CLASSIFIER ENGINE"
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {[
                    ["PROTECTED", "border-protected text-protected", "WPA / WPA2 / WPA3 / SAE / PSK / EAP / WEP (flags WEP & WPA1 deprecated)."],
                    ["ENHANCED_OPEN", "border-unknown text-unknown", "Explicit OWE without conflicting protected tokens."],
                    ["OPEN", "border-exposure text-exposure", "Only explicit OPEN, OPN, NONE, or UNENCRYPTED."],
                    ["UNKNOWN", "border-border text-text-secondary", "Blank, malformed, or [ESS] alone (never OPEN)."],
                  ].map(([cat, cls, desc]) => (
                    <div key={cat} className="border border-border bg-surface p-3 space-y-1.5">
                      <span className={`inline-block px-2 py-0.5 border font-mono text-[10px] font-semibold ${cls}`}>
                        {cat}
                      </span>
                      <p className="text-[11px] text-text-secondary leading-snug">{desc}</p>
                    </div>
                  ))}
                </div>
                <AuthClassifierSandbox />
              </div>
            )}

            {/* SLIDE 07 — Geospatial & 3D RF Intelligence */}
            {currentSlide.id === "geospatial" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="3D RF Spatial Field, GPS Uncertainty & RSSI Scale"
                  tag="DEMO / SIMULATED 9-ROW CAMPUS SCAN"
                />
                <RfSpatialFieldScene fullHeight />
              </div>
            )}

            {/* SLIDE 08 — PostgreSQL & Supabase Architecture */}
            {currentSlide.id === "database" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="3D PostgreSQL Core, Supabase RLS & 10-Table Schema"
                  tag="CLICK ANY TABLE MONOLITH TO INSPECT PK / FK / RLS"
                />
                <DatabaseArchitectureScene fullHeight />
              </div>
            )}

            {/* SLIDE 09 — Workstation Walkthrough */}
            {currentSlide.id === "workstation" && (
              <div className="space-y-2.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="Workstation Walkthrough — Captured UI & Demo Analytics"
                  tag="REAL CAPTURES FROM ghostesp/Ghost"
                />
                <WorkstationWalkthrough />
              </div>
            )}

            {/* SLIDE 11 — Validation, Limitations & Future Scope */}
            {currentSlide.id === "validation" && (
              <div className="space-y-3.5">
                <SlideHeader
                  kicker={currentSlide.kicker}
                  title="Validation Evidence, Honest Limitations & Next Steps"
                  tag="EVIDENCE-VERIFIED SUMMARY"
                />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 font-mono">
                  {[
                    ["ghostesp/Ghost Tests", "11 / 11 PASS", "text-protected"],
                    ["Presentation Tests", "9 / 9 PASS", "text-protected"],
                    ["Verified SQL Schema", "10 TABLES", "text-telemetry"],
                    ["GHOSTINTEL Prototype", "15 / 15 PASS", "text-protected"],
                  ].map(([k, v, c]) => (
                    <div key={k} className="border border-border bg-surface p-3">
                      <div className="text-[10px] text-text-muted">{k}</div>
                      <div className={`text-lg font-bold mt-0.5 ${c}`}>{v}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="border border-border bg-surface p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-protected">
                      <ShieldCheck className="w-4 h-4" /> VERIFIED IN CODE
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      6-stage CSV pipeline, `[ESS]` = UNKNOWN rules, local projection, isolated `lab_tests`, and clean `tsc --noEmit` + `next build`.
                    </p>
                  </div>
                  <div className="border border-border bg-surface p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-unknown">
                      <AlertTriangle className="w-4 h-4" /> HONEST CAVEATS
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      Local IndexedDB mode is active (`WorkspaceProvider.tsx`), live Supabase RLS tests are unrun, and hardware 3D is a representative schematic.
                    </p>
                  </div>
                  <div className="border border-border bg-surface p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-telemetry">
                      <Layers className="w-4 h-4" /> NEXT STEPS
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      Wire env-based Supabase Auth toggle, run multi-tenant live RLS integration tests, and archive physical ESP32 field CSV fixtures.
                    </p>
                  </div>
                </div>

                <div className="border border-telemetry bg-surface p-4 text-center">
                  <div className="font-display text-2xl font-bold tracking-wide text-telemetry">
                    OBSERVE. STRUCTURE. UNDERSTAND.
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Speaker Notes Drawer */}
      {showNotes && (
        <div className="border-t border-border bg-surface px-4 py-2.5">
          <div className="max-w-[1400px] mx-auto flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <div className="cad-label text-telemetry">
                NOTES // {currentSlide.number} — {currentSlide.title}
              </div>
              <p className="text-xs text-text-secondary leading-relaxed max-w-4xl">
                {currentSlide.notes}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="p-1 border border-border text-text-secondary hover:text-text-primary"
              aria-label="Close speaker notes"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <IntelChatbotDrawer
        open={showChat}
        onClose={() => setShowChat(false)}
        slideNumber={currentSlide.number}
        slideTitle={currentSlide.title}
      />

      {/* Compact Footer Navigation */}
      <footer className="relative z-10 border-t border-border bg-surface">
        <div className="max-w-[1400px] mx-auto px-4 h-11 flex items-center justify-between gap-3 text-[11px] font-mono">
          <div className="text-text-muted hidden md:block">
            {TEAM_NAME} · ←/→ SLIDE · C ASK AI · G INDEX · N NOTES
          </div>

          <div className="flex items-center gap-2 mx-auto md:mx-0">
            <button
              type="button"
              onClick={() => go(slideIndex - 1)}
              disabled={slideIndex === 0}
              className="px-2.5 py-1 border border-border bg-bg text-text-primary disabled:opacity-40 hover:border-telemetry inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>PREV</span>
            </button>
            <span className="px-2 tabular-nums text-text-secondary">
              {currentSlide.number} / {String(SLIDES.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => go(slideIndex + 1)}
              disabled={slideIndex === SLIDES.length - 1}
              className="px-2.5 py-1 border border-border bg-bg text-text-primary disabled:opacity-40 hover:border-telemetry inline-flex items-center gap-1"
            >
              <span>NEXT</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* Slide Overview Modal */}
      {showOverview && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowOverview(false)}
        >
          <div
            className="max-w-4xl w-full border border-border bg-surface p-5 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="cad-label">SLIDE INDEX</div>
                <h2 className="font-display text-lg font-semibold">
                  GHOST INTEL — 10-Slide 3D Presentation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="p-1.5 border border-border text-text-secondary hover:text-text-primary"
                aria-label="Close slide index"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    go(idx);
                    setShowOverview(false);
                  }}
                  className={`p-3 border text-left transition-colors ${
                    idx === slideIndex
                      ? "border-telemetry bg-telemetry/10"
                      : "border-border bg-bg hover:border-telemetry"
                  }`}
                >
                  <div className="font-mono text-[10px] text-telemetry">
                    SLIDE {s.number}
                  </div>
                  <div className="font-display text-sm font-semibold text-text-primary mt-0.5">
                    {s.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
