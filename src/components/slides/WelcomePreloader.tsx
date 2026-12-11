"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Volume2 } from "lucide-react";
import { TEAM_NAME } from "@/data/presentation-data";
import { soundFx } from "@/lib/sound-fx";
import { SmokeCanvas } from "./SmokeCanvas";

const BOOT_CHECKS = [
  "VOLUMETRIC SMOKE & CAD ENGINE",
  "ESP32 HARDWARE SCHEMATIC",
  "6-STAGE CSV + SHA-256 PIPELINE",
  "10-TABLE POSTGRESQL / SUPABASE",
];

export function WelcomePreloader({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [progress, setProgress] = React.useState(0);
  const [exiting, setExiting] = React.useState(false);
  const [audioTriggered, setAudioTriggered] = React.useState(false);

  const triggerSoundOnce = React.useCallback(() => {
    setAudioTriggered((already) => {
      if (!already) {
        soundFx.playScaryGhostIntro();
      }
      return true;
    });
  }, []);

  // Attempt auto-playing the scary ghost sound immediately on preload mount,
  // and bind first pointer/key gesture as immediate fallback if browser blocked autoplay.
  React.useEffect(() => {
    const playedImmediately = soundFx.tryAutoPlayScaryIntro();
    if (playedImmediately) {
      setAudioTriggered(true);
      return;
    }

    const onFirstGesture = () => {
      triggerSoundOnce();
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });
    window.addEventListener("keydown", onFirstGesture, { once: true });
    window.addEventListener("touchstart", onFirstGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      window.removeEventListener("touchstart", onFirstGesture);
    };
  }, [triggerSoundOnce]);

  const finish = React.useCallback(() => {
    if (exiting) return;
    if (!audioTriggered) {
      triggerSoundOnce();
    }
    setExiting(true);
    setTimeout(onComplete, 650);
  }, [audioTriggered, exiting, onComplete, triggerSoundOnce]);

  React.useEffect(() => {
    const start = performance.now();
    const duration = 2600;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  const activeStep = Math.min(
    BOOT_CHECKS.length - 1,
    Math.floor((progress / 100) * BOOT_CHECKS.length)
  );

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={
        exiting
          ? { opacity: 0, scale: 1.05, filter: "blur(12px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" }
      }
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#060709] text-[#F3F2EE] flex flex-col justify-between p-6 sm:p-10 overflow-hidden select-none"
      data-preloader="true"
    >
      {/* Volumetric Drifting Smoke */}
      <SmokeCanvas intensity="high" className="z-0 opacity-95" />

      {/* Subtle Architectural CAD Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(243,242,238,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,242,238,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#8A8D91] border-b border-[#24272B] pb-3">
        <span className="tracking-[0.2em]">GH-01 // SYSTEM INITIALIZATION</span>
        <span className="text-[#F05E29] tabular-nums tracking-widest inline-flex items-center gap-2">
          <Volume2 className="w-3.5 h-3.5 animate-pulse" />
          <span>LOAD {String(progress).padStart(3, "0")}%</span>
        </span>
      </div>

      {/* Center Cinematic Ghost Materialization */}
      <div className="relative z-10 max-w-3xl w-full mx-auto flex flex-col items-center text-center space-y-6 my-auto">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 border border-[#F05E29]/70 bg-[#131517]/85 backdrop-blur-sm font-mono text-xs text-[#F05E29] tracking-[0.22em]"
        >
          <span className="w-2 h-2 bg-[#F05E29] animate-pulse" />
          <span>{TEAM_NAME}</span>
        </motion.div>

        {/* Ghost Emerging From Smoke */}
        <motion.div
          initial={{ opacity: 0, y: 44, scale: 0.65, filter: "blur(18px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center"
        >
          <div
            className="absolute -inset-14 rounded-full blur-3xl opacity-45 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(224,58,52,0.5) 0%, rgba(240,94,41,0.22) 45%, rgba(0,0,0,0) 75%)",
            }}
          />

          <motion.svg
            width="112"
            height="112"
            viewBox="0 0 24 24"
            fill="none"
            className="relative text-[#F3F2EE] drop-shadow-[0_0_26px_rgba(224,58,52,0.35)]"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <circle
              cx="12"
              cy="12"
              r="11.2"
              stroke="#24272B"
              strokeWidth="0.35"
              strokeDasharray="1.5 1.2"
            />
            <path
              d="M12 2.75C7.95 2.75 4.75 5.95 4.75 10V19.25L7.6 17.4L10 19.25L12 17.4L14 19.25L16.4 17.4L19.25 19.25V10C19.25 5.95 16.05 2.75 12 2.75Z"
              fill="#111316"
              stroke="#F3F2EE"
              strokeWidth="0.9"
            />
            <rect
              x="6.7"
              y="7.8"
              width="10.6"
              height="3.2"
              rx="1.2"
              fill="#060709"
              stroke="#3A3E45"
              strokeWidth="0.45"
            />
            <motion.circle
              cx="12"
              cy="9.4"
              r="1.35"
              fill="#E03A34"
              animate={{ cx: [9.4, 14.6, 12] }}
              transition={{
                duration: 2.1,
                ease: "easeInOut",
                repeat: Infinity,
                repeatDelay: 1.0,
              }}
            />
          </motion.svg>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-2"
        >
          <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-[-0.03em] leading-none">
            GHOST INTEL
          </h1>
          <p className="font-mono text-xs sm:text-sm tracking-[0.26em] text-[#F05E29] uppercase">
            OBSERVE. STRUCTURE. UNDERSTAND.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="w-full max-w-xl space-y-4"
        >
          <div className="border border-[#24272B] bg-[#131517]/85 backdrop-blur-sm p-3.5 space-y-2.5 text-left">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-[#8A8D91]">{BOOT_CHECKS[activeStep]}</span>
              <span className="text-[#F05E29] tabular-nums">{progress}%</span>
            </div>
            <div className="h-1 w-full bg-[#0B0C0D] overflow-hidden">
              <div
                className="h-full bg-[#F05E29] transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={finish}
              data-skip-preloader="true"
              className="group px-7 py-3 border border-[#F05E29] bg-[#F05E29] text-[#0B0C0D] font-mono text-xs font-bold tracking-[0.16em] uppercase inline-flex items-center gap-2.5 hover:bg-[#ff6d38] transition-all shadow-[0_0_32px_rgba(240,94,41,0.35)]"
            >
              <span>ENTER EXPERIENCE</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Corner Telemetry */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#5F6368] border-t border-[#24272B] pt-3">
        <span>PRESENTED BY {TEAM_NAME}</span>
        <span>
          {audioTriggered ? "AUDIO ACTIVE" : "CLICK OR PRESS ANY KEY FOR AUDIO"}
        </span>
      </div>
    </motion.div>
  );
}
