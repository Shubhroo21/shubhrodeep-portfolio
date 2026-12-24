"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CornerDownLeft,
  FileDown,
  Pause,
  Play,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { NavSection, ProjectItem } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

interface CommandItem {
  id: string;
  group: "Sections" | "Projects" | "Links" | "Actions";
  label: string;
  hint?: string;
  icon: "jump" | "project" | "link" | "resume" | "sound" | "motion" | "intro";
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: NavSection[];
  projects: ProjectItem[];
  links: {
    email: string;
    github: string;
    linkedin: string;
    kaggle: string;
    resumePdf: string;
  };
  soundEnabled: boolean;
  motionPaused: boolean;
  onToggleSound: () => void;
  onToggleMotion: () => void;
  onReplayIntro: () => void;
  onSelectProject: (project: ProjectItem, index: number) => void;
  onSoundClick?: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  sections,
  projects,
  links,
  soundEnabled,
  motionPaused,
  onToggleSound,
  onToggleMotion,
  onReplayIntro,
  onSelectProject,
  onSoundClick,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollToId, stop, start } = useSmoothScroll();

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        stop();
      }
    } else if (dialog.open) {
      dialog.close();
      start();
    }
  }, [open, stop, start]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      start();
      onOpenChange(false);
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for Safari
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
        if (pressedOutside && isOutside(e)) dialog.close();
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
  }, [onOpenChange, start]);

  const commands = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [];

    sections.forEach((section) => {
      list.push({
        id: `section-${section.id}`,
        group: "Sections",
        label: section.label,
        hint: section.index,
        icon: "jump",
        run: () => scrollToId(section.id),
      });
    });

    projects.forEach((project, idx) => {
      list.push({
        id: `project-${project.id}`,
        group: "Projects",
        label: project.name,
        hint: "Case study",
        icon: "project",
        run: () => onSelectProject(project, idx),
      });
    });

    if (links.email) {
      list.push({
        id: "link-email",
        group: "Links",
        label: "Send email",
        hint: links.email,
        icon: "link",
        run: () => {
          window.location.href = `mailto:${links.email}`;
        },
      });
    }
    if (links.github) {
      list.push({
        id: "link-github",
        group: "Links",
        label: "GitHub",
        hint: "External",
        icon: "link",
        run: () => {
          window.open(links.github, "_blank", "noopener,noreferrer");
        },
      });
    }
    if (links.linkedin) {
      list.push({
        id: "link-linkedin",
        group: "Links",
        label: "LinkedIn",
        hint: "External",
        icon: "link",
        run: () => {
          window.open(links.linkedin, "_blank", "noopener,noreferrer");
        },
      });
    }
    if (links.kaggle) {
      list.push({
        id: "link-kaggle",
        group: "Links",
        label: "Kaggle",
        hint: "External",
        icon: "link",
        run: () => {
          window.open(links.kaggle, "_blank", "noopener,noreferrer");
        },
      });
    }
    if (links.resumePdf) {
      list.push({
        id: "link-resume",
        group: "Links",
        label: "Download resume",
        hint: "PDF",
        icon: "resume",
        run: () => {
          window.open(links.resumePdf, "_blank", "noopener,noreferrer");
        },
      });
    }

    list.push(
      {
        id: "action-sound",
        group: "Actions",
        label: soundEnabled ? "Mute interface sound" : "Enable interface sound",
        hint: soundEnabled ? "ON" : "OFF",
        icon: "sound",
        run: onToggleSound,
      },
      {
        id: "action-motion",
        group: "Actions",
        label: motionPaused ? "Resume 3D neural motion" : "Pause 3D neural motion",
        hint: motionPaused ? "Paused" : "Live",
        icon: "motion",
        run: onToggleMotion,
      },
      {
        id: "action-intro",
        group: "Actions",
        label: "Replay boot sequence",
        hint: "Intro",
        icon: "intro",
        run: onReplayIntro,
      }
    );

    return list;
  }, [
    sections,
    projects,
    links,
    soundEnabled,
    motionPaused,
    scrollToId,
    onSelectProject,
    onToggleSound,
    onToggleMotion,
    onReplayIntro,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint ?? "").toLowerCase().includes(q)
    );
  }, [commands, query]);

  const execute = (item: CommandItem) => {
    onSoundClick?.();
    setQuery("");
    setActiveIndex(0);
    onOpenChange(false);
    window.setTimeout(() => item.run(), 40);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  const renderIcon = (icon: CommandItem["icon"]) => {
    const cls = "h-3.5 w-3.5 shrink-0";
    switch (icon) {
      case "resume":
        return <FileDown className={cls} aria-hidden="true" />;
      case "sound":
        return soundEnabled ? (
          <Volume2 className={cls} aria-hidden="true" />
        ) : (
          <VolumeX className={cls} aria-hidden="true" />
        );
      case "motion":
        return motionPaused ? (
          <Play className={cls} aria-hidden="true" />
        ) : (
          <Pause className={cls} aria-hidden="true" />
        );
      case "intro":
        return <RotateCcw className={cls} aria-hidden="true" />;
      case "link":
      case "project":
        return <ArrowUpRight className={cls} aria-hidden="true" />;
      default:
        return <CornerDownLeft className={cls} aria-hidden="true" />;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="command-palette-title"
      data-lenis-prevent
      onKeyDown={handleKeyDown}
      className="app-dialog w-[min(92vw,36rem)] rounded-sm overflow-hidden"
    >
      <div className="flex flex-col">
        <h1 id="command-palette-title" className="visually-hidden">
          Command Palette
        </h1>

        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <label htmlFor="palette-search" className="visually-hidden">
            Jump to section, project, or action
          </label>
          <input
            id="palette-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a section or action…"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close command palette"
            data-cursor="interactive"
            onClick={() => dialogRef.current?.close()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/12 text-muted transition-colors hover:border-accent/50 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60dvh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs uppercase tracking-[0.18em] text-muted">
              No matching commands
            </p>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              return (
                <div key={item.id}>
                  {item.group !== prevGroup && (
                    <p className="px-3 pb-1.5 pt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted first:pt-1.5">
                      {item.group}
                    </p>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-cursor="interactive"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => execute(item)}
                    className={`flex w-full items-center justify-between gap-4 rounded-sm px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-accent/12 text-ink"
                        : "text-ink-secondary hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={isSelected ? "text-accent" : "text-muted"}>
                        {renderIcon(item.icon)}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.hint && (
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                        {item.hint}
                      </span>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          <div className="flex items-center gap-4">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>Esc Close</span>
        </div>
      </div>
    </dialog>
  );
}
