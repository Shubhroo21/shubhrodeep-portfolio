"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

interface CaseStudyDialogProps {
  project: ProjectItem | null;
  projectIndex: number;
  onClose: () => void;
  onSoundClick?: () => void;
}

export function CaseStudyDialog({
  project,
  projectIndex,
  onClose,
  onSoundClick,
}: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
        stop();
      }
    } else if (dialog.open) {
      dialog.close();
      start();
    }
  }, [project, stop, start]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      start();
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose, start]);

  const indexLabel = String(projectIndex + 1).padStart(2, "0");

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="case-study-title"
      data-lenis-prevent
      className="app-dialog w-[min(92vw,52rem)] max-h-[88dvh] overflow-y-auto rounded-sm"
    >
      {project && (
        <div className="relative p-6 sm:p-10">
          {/* Header hairline row */}
          <div className="flex items-start justify-between gap-6 border-b border-white/10 pb-6">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                Case Study // {indexLabel}
              </p>
              <h1
                id="case-study-title"
                className="mt-3 font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl"
              >
                {project.name}
              </h1>
            </div>
            <button
              type="button"
              autoFocus
              aria-label="Close case study"
              data-cursor="interactive"
              onClick={() => {
                onSoundClick?.();
                dialogRef.current?.close();
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-white/15 text-muted transition-colors hover:border-accent/60 hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body sections */}
          <div className="mt-8 space-y-8">
            {project.problem.trim() && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Problem
                </p>
                <p className="mt-2.5 max-w-[65ch] text-base leading-relaxed text-ink-secondary">
                  {project.problem}
                </p>
              </div>
            )}

            {project.built.trim() && (
              <div className="border-t border-white/10 pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  What I Built
                </p>
                <p className="mt-2.5 max-w-[65ch] text-base leading-relaxed text-ink">
                  {project.built}
                </p>
              </div>
            )}

            {project.result?.trim() && (
              <div className="border-t border-white/10 pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  Result
                </p>
                <p className="mt-2.5 max-w-[65ch] text-base leading-relaxed text-ink">
                  {project.result}
                </p>
              </div>
            )}

            {project.tech.length > 0 && (
              <div className="border-t border-white/10 pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Stack
                </p>
                <ul className="mt-3 flex flex-wrap gap-2" role="list">
                  {project.tech.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-sm border border-white/12 bg-white/[0.02] px-3 py-1.5 font-mono text-xs text-ink-secondary"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(project.github?.trim() || project.demo?.trim()) && (
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
                {project.demo?.trim() && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="interactive"
                    onClick={onSoundClick}
                    className="inline-flex items-center gap-2 rounded-sm border border-accent bg-accent/10 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-accent transition-colors hover:bg-accent hover:text-void"
                  >
                    Live Demo
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {project.github?.trim() && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="interactive"
                    onClick={onSoundClick}
                    className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.79-.25.79-.55v-2.16c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                    </svg>
                    Source Code
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
