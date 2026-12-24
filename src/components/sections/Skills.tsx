"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  getProjectsForSkill,
  type ProjectItem,
  type SkillCategory,
  type SkillItem,
} from "@/data/portfolio";

interface SkillsProps {
  sectionIndex: string;
  skills: SkillItem[];
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem, index: number) => void;
  onActiveSkillChange?: (skillId: string | null) => void;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
}

const CATEGORY_LABELS: Record<SkillCategory, string> = {
  language: "Languages",
  ml: "ML Libraries",
  tool: "Tools",
};

interface NodePos {
  skill: SkillItem;
  x: number;
  y: number;
  related: ProjectItem[];
}

export function Skills({
  sectionIndex,
  skills,
  projects,
  onSelectProject,
  onActiveSkillChange,
  onSoundHover,
  onSoundClick,
}: SkillsProps) {
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);

  const selectSkill = (next: string | null) => {
    setActiveSkillId(next);
    onActiveSkillChange?.(next);
  };

  const layout = useMemo<NodePos[]>(() => {
    const groups: Record<SkillCategory, SkillItem[]> = {
      language: [],
      ml: [],
      tool: [],
    };
    skills.forEach((skill) => groups[skill.category].push(skill));

    const orderedCategories: SkillCategory[] = ["language", "ml", "tool"];
    const activeCategories = orderedCategories.filter((cat) => groups[cat].length > 0);
    const width = 960;
    const height = 460;
    const result: NodePos[] = [];

    activeCategories.forEach((cat, catIdx) => {
      const items = groups[cat];
      const cx =
        activeCategories.length === 1
          ? width * 0.5
          : 180 + (catIdx / (activeCategories.length - 1)) * (width - 360);
      const cy = height * 0.5 + (catIdx % 2 === 0 ? -18 : 24);
      const rx = items.length <= 2 ? 78 : 118;
      const ry = items.length <= 2 ? 64 : 115;

      items.forEach((skill, idx) => {
        if (items.length === 1) {
          result.push({
            skill,
            x: cx,
            y: cy,
            related: getProjectsForSkill(skill, projects),
          });
          return;
        }
        const angle = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
        result.push({
          skill,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          related: getProjectsForSkill(skill, projects),
        });
      });
    });

    return result;
  }, [skills, projects]);

  // Build constellation edges connecting skills in the same category or sharing a project
  const edges = useMemo(() => {
    const list: Array<{ a: NodePos; b: NodePos; sharedProject: boolean }> = [];
    for (let i = 0; i < layout.length; i++) {
      for (let j = i + 1; j < layout.length; j++) {
        const a = layout[i];
        const b = layout[j];
        const shared = a.related.some((pa) => b.related.some((pb) => pb.id === pa.id));
        const sameCat = a.skill.category === b.skill.category;
        if (shared || (sameCat && j - i <= 2)) {
          list.push({ a, b, sharedProject: shared });
        }
      }
    }
    return list;
  }, [layout]);

  if (skills.length === 0) return null;

  const activeNode = layout.find((n) => n.skill.id === activeSkillId) ?? null;

  return (
    <section
      id="skills"
      className="relative w-full border-t border-white/10 px-6 py-28 sm:px-10 sm:py-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              {sectionIndex} {"//"} Skills
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.035em] text-ink">
              Constellation
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Hover or focus any node to highlight connected tools and the projects that use it.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Interactive SVG Constellation */}
          <div className="relative overflow-hidden rounded-sm border border-white/10 bg-elevated/70 p-4 sm:p-6 lg:col-span-8">
            <div className="cyan-aura pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <svg
              viewBox="0 0 960 460"
              className="relative z-10 h-auto w-full select-none"
              role="img"
              aria-label="Interactive skill constellation"
            >
              {/* Edges */}
              {edges.map(({ a, b, sharedProject }, i) => {
                const isConnected =
                  activeSkillId !== null &&
                  (a.skill.id === activeSkillId || b.skill.id === activeSkillId);
                return (
                  <line
                    key={i}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isConnected ? "#00e5ff" : "#f2f2f0"}
                    strokeOpacity={
                      activeSkillId === null
                        ? sharedProject
                          ? 0.22
                          : 0.1
                        : isConnected
                        ? 0.72
                        : 0.05
                    }
                    strokeWidth={isConnected ? 1.5 : 0.9}
                    className="transition-[stroke-opacity,stroke] duration-200"
                  />
                );
              })}

              {/* Nodes */}
              {layout.map((node) => {
                const isActive = node.skill.id === activeSkillId;
                const isDimmed =
                  activeSkillId !== null &&
                  !isActive &&
                  !edges.some(
                    (e) =>
                      (e.a.skill.id === activeSkillId && e.b.skill.id === node.skill.id) ||
                      (e.b.skill.id === activeSkillId && e.a.skill.id === node.skill.id)
                  );
                return (
                  <g
                    key={node.skill.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${node.skill.name} (${CATEGORY_LABELS[node.skill.category]})${
                      node.related.length
                        ? ` — used in ${node.related.map((p) => p.name).join(", ")}`
                        : ""
                    }`}
                    onMouseEnter={() => {
                      onSoundHover?.();
                      selectSkill(node.skill.id);
                    }}
                    onMouseLeave={() => selectSkill(null)}
                    onFocus={() => selectSkill(node.skill.id)}
                    onBlur={() => selectSkill(null)}
                    onClick={() => {
                      onSoundClick?.();
                      selectSkill(activeSkillId === node.skill.id ? null : node.skill.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSoundClick?.();
                        selectSkill(activeSkillId === node.skill.id ? null : node.skill.id);
                      }
                    }}
                    data-cursor="interactive"
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: isDimmed ? 0.34 : 1, transition: "opacity 200ms ease" }}
                  >
                    {isActive && (
                      <circle
                        r={26}
                        fill="#00e5ff"
                        fillOpacity={0.14}
                        stroke="#00e5ff"
                        strokeOpacity={0.5}
                        strokeWidth={1}
                      />
                    )}
                    <circle
                      r={isActive ? 7 : 4.8}
                      fill={isActive ? "#00e5ff" : "#f2f2f0"}
                      fillOpacity={isActive ? 1 : 0.78}
                    />
                    <text
                      y={24}
                      textAnchor="middle"
                      fill={isActive ? "#00e5ff" : "#c9ccd2"}
                      fontSize="13"
                      fontFamily="var(--font-jetbrains-mono), monospace"
                      className="transition-colors duration-200"
                    >
                      {node.skill.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Readout + Keyboard-accessible list */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="rounded-sm border border-white/10 bg-elevated/50 p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                {activeNode ? CATEGORY_LABELS[activeNode.skill.category] : "Selection"}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-2xl font-medium text-ink">
                  {activeNode ? activeNode.skill.name : "Select a node"}
                </h3>
                {activeNode?.skill.level && (
                  <span className="rounded-sm border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                    {activeNode.skill.level}
                  </span>
                )}
              </div>

              {activeNode ? (
                activeNode.related.length > 0 ? (
                  <div className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                      Used In
                    </p>
                    <ul className="space-y-2" role="list">
                      {activeNode.related.map((project) => {
                        const idx = projects.findIndex((p) => p.id === project.id);
                        return (
                          <li key={project.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onSoundClick?.();
                                onSelectProject(project, idx);
                              }}
                              data-cursor="interactive"
                              className="group flex w-full items-center justify-between gap-3 rounded-sm border border-white/10 px-3.5 py-2.5 text-left text-sm text-ink transition-colors hover:border-accent/60 hover:bg-accent/8"
                            >
                              <span className="truncate">{project.name}</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-accent"
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-muted">
                    No linked projects listed for this skill yet.
                  </p>
                )
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Choose any skill below or directly on the constellation map to see where it connects.
                </p>
              )}
            </div>

            {/* Category chip list for quick tap/keyboard selection */}
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => {
                const isActive = activeSkillId === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onMouseEnter={() => {
                      onSoundHover?.();
                      selectSkill(skill.id);
                    }}
                    onFocus={() => selectSkill(skill.id)}
                    onClick={() => {
                      onSoundClick?.();
                      selectSkill(activeSkillId === skill.id ? null : skill.id);
                    }}
                    data-cursor="interactive"
                    aria-pressed={isActive}
                    className={`rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "border-accent bg-accent/12 text-accent"
                        : "border-white/12 text-ink-secondary hover:border-white/30 hover:text-ink"
                    }`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
