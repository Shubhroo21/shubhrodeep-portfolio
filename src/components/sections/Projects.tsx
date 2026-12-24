"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProjectItem } from "@/data/portfolio";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface ProjectsProps {
  sectionIndex: string;
  projects: ProjectItem[];
  highlightedIds: string[];
  onSelectProject: (project: ProjectItem, index: number) => void;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
}

export function Projects({
  sectionIndex,
  projects,
  highlightedIds,
  onSelectProject,
  onSoundHover,
  onSoundClick,
}: ProjectsProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panels = el.querySelectorAll<HTMLElement>("[data-project-panel]");
      panels.forEach((panel) => {
        gsap.fromTo(
          panel.querySelectorAll("[data-panel-item]"),
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 74%",
              once: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, projects]);

  if (projects.length === 0) return null;

  const highlightSet = new Set(highlightedIds);

  return (
    <section id="projects" ref={containerRef} className="relative w-full border-t border-white/10">
      {/* Section intro header */}
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-6 pb-8 pt-24 sm:px-10 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            {sectionIndex} {"//"} Selected Work
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.035em] text-ink">
            Projects
          </h2>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          {String(projects.length).padStart(2, "0")} Case{" "}
          {projects.length === 1 ? "Study" : "Studies"}
        </p>
      </div>

      {/* Full-screen cinematic panels */}
      <div>
        {projects.map((project, idx) => {
          const isHighlighted = highlightSet.has(project.id);
          const indexLabel = String(idx + 1).padStart(2, "0");

          return (
            <article
              key={project.id}
              data-project-panel
              className={`relative flex min-h-[82dvh] w-full flex-col justify-between border-t px-6 py-16 transition-[background-color,border-color] duration-300 sm:px-10 sm:py-24 ${
                isHighlighted
                  ? "border-accent/55 bg-accent/[0.035]"
                  : "border-white/10 bg-transparent"
              }`}
            >
              {/* Soft background ambient glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isHighlighted ? "opacity-100" : "opacity-35"
                }`}
                style={{
                  background:
                    idx % 2 === 0
                      ? "radial-gradient(ellipse 46% 52% at 80% 45%, rgba(0,229,255,0.08) 0%, rgba(5,5,7,0) 70%)"
                      : "radial-gradient(ellipse 46% 52% at 22% 52%, rgba(0,229,255,0.075) 0%, rgba(5,5,7,0) 70%)",
                }}
              />

              {/* Top index row */}
              <div
                data-panel-item
                className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-muted"
              >
                <span className={isHighlighted ? "text-accent" : ""}>
                  Project // {indexLabel}
                </span>
                {isHighlighted && (
                  <span className="text-accent">Matched with selected skill</span>
                )}
              </div>

              {/* Center panel focal typography */}
              <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 gap-10 py-14 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-8">
                  <h3
                    data-panel-item
                    className="font-display text-[clamp(2.4rem,6vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.038em] text-ink"
                  >
                    {project.name}
                  </h3>
                  {project.problem.trim() && (
                    <p
                      data-panel-item
                      className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-secondary sm:text-xl"
                    >
                      {project.problem}
                    </p>
                  )}
                </div>

                <div
                  data-panel-item
                  className="flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right"
                >
                  {project.result?.trim() && (
                    <div className="border-l border-accent/60 pl-4 lg:border-l-0 lg:border-r lg:pl-0 lg:pr-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                        Result
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {project.result}
                      </p>
                    </div>
                  )}

                  {project.tech.length > 0 && (
                    <ul
                      className="flex flex-wrap gap-2 lg:justify-end"
                      role="list"
                      aria-label={`${project.name} technologies`}
                    >
                      {project.tech.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-sm border border-white/12 bg-void/60 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Bottom action row */}
              <div
                data-panel-item
                className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"
              >
                <MagneticButton
                  onClick={() => onSelectProject(project, idx)}
                  onSoundHover={onSoundHover}
                  onSoundClick={onSoundClick}
                  className="rounded-sm border border-accent/70 bg-accent/10 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-accent hover:bg-accent hover:text-void"
                >
                  <span>Open Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>

                <div className="flex items-center gap-4">
                  {project.github?.trim() && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="interactive"
                      onClick={onSoundClick}
                      className="inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.79-.25.79-.55v-2.16c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                      </svg>
                      <span>GitHub</span>
                    </a>
                  )}
                  {project.demo?.trim() && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="interactive"
                      onClick={onSoundClick}
                      className="inline-flex min-h-9 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-accent"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
