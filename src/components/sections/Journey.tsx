"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { JourneyItem, JourneyType } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface JourneyProps {
  sectionIndex: string;
  items: JourneyItem[];
}

const TYPE_LABELS: Record<JourneyType, string> = {
  experience: "Experience",
  achievement: "Achievement",
  education: "Education",
};

export function Journey({ sectionIndex, items }: JourneyProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    const line = lineRef.current;
    if (!el || !line || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el.querySelector("[data-timeline-list]"),
            start: "top 72%",
            end: "bottom 65%",
            scrub: 0.4,
          },
        }
      );

      el.querySelectorAll<HTMLElement>("[data-timeline-item]").forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0.25, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top 78%",
              once: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, items]);

  if (items.length === 0) return null;

  return (
    <section
      id="journey"
      ref={containerRef}
      className="relative w-full border-t border-white/10 px-6 py-28 sm:px-10 sm:py-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              {sectionIndex} {"//"} Journey
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.035em] text-ink">
              Timeline
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Experience, achievements, and milestones along the path.
            </p>
          </div>

          <div className="relative lg:col-span-8" data-timeline-list>
            {/* Base hairline spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-[7px] top-2 w-px bg-white/12"
            />
            {/* Self-drawing electric cyan spine */}
            <div
              ref={lineRef}
              aria-hidden="true"
              className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-accent shadow-[0_0_12px_rgba(0,229,255,0.65)]"
            />

            <ol className="space-y-12" role="list">
              {items.map((item) => (
                <li
                  key={item.id}
                  data-timeline-item
                  className="relative pl-10 sm:pl-12"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border border-accent bg-void shadow-[0_0_14px_rgba(0,229,255,0.45)]"
                  />

                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
                    <span className="text-accent">{item.period}</span>
                    <span className="text-white/25">/</span>
                    <span className="text-muted">{TYPE_LABELS[item.type]}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-ink sm:text-[1.7rem]">
                    {item.title}
                  </h3>

                  {item.organization.trim() && (
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
                      {item.organization}
                    </p>
                  )}

                  {item.detail?.trim() && (
                    <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted sm:text-base">
                      {item.detail}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
