"use client";

import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SESSION_KEY = "portfolio-intro-seen";
const BOOT_STEPS = [
  "Initializing interface",
  "Mounting neural canvas",
  "Synchronizing viewport",
  "System ready",
];

interface IntroBootProps {
  forceShow?: boolean;
  onComplete: () => void;
  displayLabel: string;
}

export function IntroBoot({
  forceShow = false,
  onComplete,
  displayLabel,
}: IntroBootProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const dismiss = useCallback(() => {
    setFading(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 320);
  }, [onComplete]);

  useEffect(() => {
    if (reducedMotion && !forceShow) {
      onComplete();
      return;
    }

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (seen && !forceShow) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 2300;
    let rafId = 0;
    let completed = false;

    const tick = (now: number) => {
      if (completed) return;
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      setVisible(true);
      setFading(false);
      setProgress(ratio);
      setStepIndex(Math.min(BOOT_STEPS.length - 1, Math.floor(ratio * BOOT_STEPS.length)));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        completed = true;
        window.setTimeout(dismiss, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      completed = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [forceShow, reducedMotion, dismiss, onComplete]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Portfolio loading sequence"
      onClick={dismiss}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-void px-6 py-8 transition-opacity duration-300 sm:px-12 sm:py-10 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Top rail */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          {displayLabel}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          data-cursor="interactive"
          className="rounded-sm border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-secondary transition-colors hover:border-accent/60 hover:text-accent"
        >
          Skip [Esc]
        </button>
      </div>

      {/* Center readout */}
      <div className="mx-auto w-full max-w-xl">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-accent">
          <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_rgba(0,229,255,0.85)]" />
          <span>System Boot</span>
        </div>

        <p className="mt-5 font-display text-2xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
          {BOOT_STEPS[stepIndex]}
        </p>

        {/* Progress hairline */}
        <div className="mt-8 h-px w-full overflow-hidden bg-white/12">
          <div
            className="h-full origin-left bg-accent shadow-[0_0_14px_rgba(0,229,255,0.8)] transition-transform duration-75"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <span>
            Stage {stepIndex + 1} / {BOOT_STEPS.length}
          </span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
      </div>

      {/* Bottom hint */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span>Click anywhere or press Enter to skip</span>
      </div>
    </div>
  );
}
