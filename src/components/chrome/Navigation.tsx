"use client";

import { useEffect, useState } from "react";
import { Command, Volume2, VolumeX } from "lucide-react";
import type { NavSection } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

interface NavigationProps {
  brand: string;
  sections: NavSection[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
}

export function Navigation({
  brand,
  sections,
  soundEnabled,
  onToggleSound,
  onOpenPalette,
  onSoundHover,
  onSoundClick,
}: NavigationProps) {
  const { scrollToId } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (sections.length <= 1) return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const navLinks = sections.filter((s) => s.id !== "hero");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-void/78 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 sm:h-20 sm:px-10">
        {/* Brand */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onSoundClick?.();
            scrollToId("hero");
          }}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className="inline-flex min-h-10 items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-ink transition-colors hover:text-accent"
        >
          <span className="status-dot-live h-1.5 w-1.5 rounded-full" aria-hidden="true" />
          <span className="truncate">{brand}</span>
        </a>

        {/* Primary nav links (auto-hidden if no extra sections exist) */}
        {navLinks.length > 0 && (
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-7" role="list">
              {navLinks.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSoundClick?.();
                        scrollToId(section.id);
                      }}
                      onMouseEnter={onSoundHover}
                      data-cursor="interactive"
                      className={`font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                        isActive ? "text-accent" : "text-muted hover:text-ink"
                      }`}
                    >
                      <span className="mr-1.5 text-white/30">{section.index}</span>
                      {section.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              onOpenPalette();
            }}
            onMouseEnter={onSoundHover}
            data-cursor="interactive"
            aria-label="Open command palette"
            className="inline-flex min-h-9 items-center gap-2 rounded-sm border border-white/12 bg-white/[0.02] px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-secondary transition-colors hover:border-accent/50 hover:text-accent"
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Menu</span>
            <kbd className="rounded-sm border border-white/15 px-1.5 py-0.5 text-[10px] text-muted">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            onMouseEnter={onSoundHover}
            data-cursor="interactive"
            aria-label={soundEnabled ? "Mute interface sound" : "Enable interface sound"}
            aria-pressed={soundEnabled}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-sm border transition-colors ${
              soundEnabled
                ? "border-accent/60 bg-accent/10 text-accent"
                : "border-white/12 bg-white/[0.02] text-muted hover:border-white/30 hover:text-ink"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
