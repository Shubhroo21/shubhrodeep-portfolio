"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { InteractiveAvatar } from "@/components/ui/InteractiveAvatar";
import { NeuralFallback } from "@/components/three/NeuralFallback";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

const NeuralCanvas = dynamic(() => import("@/components/three/NeuralCanvas"), {
  ssr: false,
  loading: () => <NeuralFallback />,
});

interface HeroProps {
  name: string;
  role: string;
  yearGraduation: string;
  tagline: string;
  avatar?: string;
  avatarAlt?: string;
  nextSectionId?: string;
  hasProjects: boolean;
  hasContact: boolean;
  motionPaused: boolean;
  onToggleMotion: () => void;
  onOpenPalette: () => void;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
}

export function Hero({
  name,
  role,
  yearGraduation,
  tagline,
  avatar,
  avatarAlt,
  nextSectionId,
  hasProjects,
  hasContact,
  motionPaused,
  onToggleMotion,
  onOpenPalette,
  onSoundHover,
  onSoundClick,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);
  const [avatarLook, setAvatarLook] = useState<{ x: number; y: number } | null>(null);
  const { scrollToId } = useSmoothScroll();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const hasName = name.trim().length > 0;
  const hasAvatar = Boolean(avatar?.trim());
  const metaParts = [role, yearGraduation].filter((item) => item.trim().length > 0);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-6 pb-8 pt-24 sm:px-10 sm:pb-10 sm:pt-28"
    >
      {/* Interactive 3D neural network backdrop */}
      <NeuralCanvas paused={motionPaused} inView={inView} />

      {/* Decorative top hairline divider */}
      <div className="relative z-10 mx-auto w-full max-w-7xl border-b border-white/10" aria-hidden="true" />

      {/* Center hero composition */}
      <div
        className={`relative z-10 mx-auto my-auto w-full max-w-7xl py-10 sm:py-14 ${hasAvatar
          ? "grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10"
          : "flex flex-col items-start"
          }`}
      >
        <div className={hasAvatar ? "flex flex-col items-start lg:col-span-7" : "flex flex-col items-start"}>
          <p className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-accent sm:text-xs">
            <span className="status-dot-live h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            <span>{hasName ? metaParts.join(" · ") : "AI / ML"}</span>
          </p>

          <h1
            id="hero-heading"
            tabIndex={-1}
            className={`mt-6 font-display font-medium leading-[0.94] tracking-[-0.04em] text-ink focus:outline-none ${hasAvatar
              ? "max-w-3xl text-[clamp(2.8rem,6.8vw,6rem)]"
              : "max-w-5xl text-[clamp(2.9rem,8.8vw,7.4rem)]"
              }`}
          >
            {hasName ? name : "Shubhrodeep Sur"}
          </h1>

          {!hasName && (
            <p className="mt-5 font-display text-[clamp(1.35rem,3vw,2.35rem)] font-normal leading-[1.18] tracking-[-0.025em] text-ink-secondary">
              {role}
            </p>
          )}

          {tagline.trim().length > 0 && (
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-secondary sm:text-xl">
              {tagline}
            </p>
          )}

          {/* Primary actions */}
          <div
            className="mt-10 flex flex-wrap items-center gap-3 sm:gap-4"
            onMouseEnter={() => setAvatarLook({ x: -0.92, y: 0.24 })}
            onMouseLeave={() => setAvatarLook(null)}
          >
            {hasProjects && (
              <MagneticButton
                onClick={() => scrollToId("projects")}
                onSoundHover={onSoundHover}
                onSoundClick={onSoundClick}
                className="rounded-sm border border-accent bg-accent/12 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-accent hover:bg-accent hover:text-void"
              >
                <span>View Work</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </MagneticButton>
            )}

            {hasContact && (
              <MagneticButton
                onClick={() => scrollToId("contact")}
                onSoundHover={onSoundHover}
                onSoundClick={onSoundClick}
                className="rounded-sm border border-white/16 bg-void/40 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ink backdrop-blur-sm hover:border-accent/55 hover:text-accent"
              >
                <span>Get in Touch</span>
              </MagneticButton>
            )}

            {!hasProjects && !hasContact && (
              <MagneticButton
                onClick={onOpenPalette}
                onSoundHover={onSoundHover}
                onSoundClick={onSoundClick}
                className="rounded-sm border border-accent/60 bg-accent/10 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-accent hover:bg-accent hover:text-void"
              >
                <span>Open Command Palette</span>
                <kbd className="rounded-sm border border-current/35 px-1.5 py-0.5 text-[10px]">
                  ⌘K
                </kbd>
              </MagneticButton>
            )}
          </div>
        </div>

        {hasAvatar && avatar && (
          <div className="lg:col-span-5">
            <InteractiveAvatar
              alt={avatarAlt?.trim() || (hasName ? `${name} animated avatar` : "Animated avatar")}
              label={hasName ? name : "Shubhrodeep Sur"}
              role={role}
              paused={motionPaused}
              externalLook={avatarLook}
              onSoundHover={onSoundHover}
              onSoundClick={onSoundClick}
              onNavigate={scrollToId}
            />
          </div>
        )}
      </div>

      {/* Bottom control rail */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => {
            onSoundClick?.();
            onToggleMotion();
          }}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className="inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
        >
          {motionPaused ? (
            <>
              <Play className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Resume Motion</span>
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause Motion</span>
            </>
          )}
        </button>

        {nextSectionId ? (
          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              scrollToId(nextSectionId);
            }}
            onMouseEnter={onSoundHover}
            data-cursor="interactive"
            className="inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent"
          >
            <span>Scroll</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Neural Network · Move cursor
          </span>
        )}
      </div>
    </section>
  );
}
