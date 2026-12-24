"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface AboutProps {
  sectionIndex: string;
  lines: string[];
}

export function About({ sectionIndex, lines }: AboutProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>("[data-reveal-word]");
      if (words.length === 0) return;

      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 72%",
            end: "bottom 56%",
            scrub: 0.65,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, lines]);

  if (lines.length === 0) return null;

  return (
    <section
      id="about"
      ref={containerRef}
      className="relative w-full border-t border-white/10 px-6 py-28 sm:px-10 sm:py-40"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            {sectionIndex} {"//"} About
          </p>
        </div>

        <div className="space-y-8 lg:col-span-9">
          <h2 className="visually-hidden">About</h2>
          {lines.map((paragraph, pIdx) => (
            <p
              key={pIdx}
              className="font-display text-[clamp(1.65rem,3.4vw,2.9rem)] font-normal leading-[1.22] tracking-[-0.028em] text-ink"
            >
              {paragraph.split(/\s+/).map((word, wIdx) => (
                <span
                  key={`${pIdx}-${wIdx}`}
                  data-reveal-word
                  className="inline-block mr-[0.28em]"
                >
                  {word}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
