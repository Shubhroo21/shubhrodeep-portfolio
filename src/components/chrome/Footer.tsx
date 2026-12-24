"use client";

import { RotateCcw } from "lucide-react";

interface FooterProps {
  brand: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  onReplayIntro: () => void;
  onSoundClick?: () => void;
}

export function Footer({
  brand,
  soundEnabled,
  onToggleSound,
  onOpenPalette,
  onReplayIntro,
  onSoundClick,
}: FooterProps) {
  return (
    <footer className="relative z-10 w-full border-t border-white/10 bg-void px-6 py-6 sm:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted sm:flex-row sm:items-center">
        <span>{brand}</span>

        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              onOpenPalette();
            }}
            data-cursor="interactive"
            className="transition-colors hover:text-accent"
          >
            Command Palette [⌘K]
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            data-cursor="interactive"
            className="transition-colors hover:text-accent"
          >
            Sound: {soundEnabled ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              onReplayIntro();
            }}
            data-cursor="interactive"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
