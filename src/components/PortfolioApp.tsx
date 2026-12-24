"use client";

import { useCallback, useMemo, useState } from "react";
import {
  cleanText,
  getActiveAbout,
  getActiveJourney,
  getActiveLinks,
  getActiveProjects,
  getActiveSkills,
  getProjectsForSkill,
  getVisibleSections,
  type PortfolioData,
  type ProjectItem,
} from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSound } from "@/hooks/useSound";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { IntroBoot } from "@/components/chrome/IntroBoot";
import { Navigation } from "@/components/chrome/Navigation";
import { CustomCursor } from "@/components/chrome/CustomCursor";
import { CommandPalette } from "@/components/chrome/CommandPalette";
import { Footer } from "@/components/chrome/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import { CaseStudyDialog } from "@/components/ui/CaseStudyDialog";

interface PortfolioAppProps {
  data: PortfolioData;
}

export function PortfolioApp({ data }: PortfolioAppProps) {
  const reducedMotion = useReducedMotion();
  const sound = useSound();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [forceIntro, setForceIntro] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [selectedProject, setSelectedProject] = useState<{
    project: ProjectItem;
    index: number;
  } | null>(null);
  const [highlightedProjectIds, setHighlightedProjectIds] = useState<string[]>([]);

  const motionPaused = motionOverride ?? reducedMotion;
  const toggleMotion = useCallback(() => {
    setMotionOverride((prev) => !(prev ?? reducedMotion));
  }, [reducedMotion]);

  const sections = useMemo(() => getVisibleSections(data), [data]);
  const aboutLines = useMemo(() => getActiveAbout(data), [data]);
  const skills = useMemo(() => getActiveSkills(data), [data]);
  const projects = useMemo(() => getActiveProjects(data), [data]);
  const journey = useMemo(() => getActiveJourney(data), [data]);
  const links = useMemo(() => getActiveLinks(data), [data]);

  const sectionIndex = useCallback(
    (id: string) => sections.find((s) => s.id === id)?.index ?? "01",
    [sections]
  );

  const brand = cleanText(data.identity.name) || "Shubhrodeep Sur";

  const handleSelectProject = useCallback((project: ProjectItem, index: number) => {
    setSelectedProject({ project, index });
  }, []);

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setForceIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setForceIntro(true);
    setIntroKey((k) => k + 1);
  }, []);

  const handleSkillHighlight = useCallback(
    (skillId: string | null) => {
      if (!skillId) {
        setHighlightedProjectIds([]);
        return;
      }
      const skill = skills.find((s) => s.id === skillId);
      if (!skill) {
        setHighlightedProjectIds([]);
        return;
      }
      setHighlightedProjectIds(getProjectsForSkill(skill, projects).map((p) => p.id));
    },
    [skills, projects]
  );

  return (
    <SmoothScroll>
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />

      <IntroBoot
        key={introKey}
        forceShow={forceIntro}
        onComplete={handleIntroComplete}
        displayLabel={brand}
      />

      <Navigation
        brand={brand}
        sections={sections}
        soundEnabled={sound.enabled}
        onToggleSound={sound.toggle}
        onOpenPalette={() => setPaletteOpen(true)}
        onSoundHover={sound.playHover}
        onSoundClick={() => sound.playTick(680)}
      />

      <main className="flex flex-1 flex-col">
        <Hero
          name={data.identity.name}
          role={data.identity.role}
          yearGraduation={data.identity.yearGraduation}
          tagline={data.identity.tagline}
          avatar={data.identity.avatar}
          avatarAlt={data.identity.avatarAlt}
          nextSectionId={sections.find((s) => s.id !== "hero")?.id}
          hasProjects={projects.length > 0}
          hasContact={sections.some((s) => s.id === "contact")}
          motionPaused={motionPaused}
          onToggleMotion={toggleMotion}
          onOpenPalette={() => setPaletteOpen(true)}
          onSoundHover={sound.playHover}
          onSoundClick={() => sound.playTick(620)}
        />

        {aboutLines.length > 0 && (
          <About sectionIndex={sectionIndex("about")} lines={aboutLines} />
        )}

        {skills.length > 0 && (
          <Skills
            sectionIndex={sectionIndex("skills")}
            skills={skills}
            projects={projects}
            onSelectProject={handleSelectProject}
            onActiveSkillChange={handleSkillHighlight}
            onSoundHover={sound.playHover}
            onSoundClick={() => sound.playOpen()}
          />
        )}

        {projects.length > 0 && (
          <Projects
            sectionIndex={sectionIndex("projects")}
            projects={projects}
            highlightedIds={highlightedProjectIds}
            onSelectProject={handleSelectProject}
            onSoundHover={sound.playHover}
            onSoundClick={() => sound.playOpen()}
          />
        )}

        {journey.length > 0 && (
          <Journey sectionIndex={sectionIndex("journey")} items={journey} />
        )}

        {sections.some((s) => s.id === "contact") && (
          <Contact
            sectionIndex={sectionIndex("contact")}
            closingLine={data.contactClosingLine}
            lookingFor={data.identity.lookingFor}
            links={links}
            onSoundHover={sound.playHover}
            onSoundClick={() => sound.playTick(700)}
          />
        )}
      </main>

      <Footer
        brand={cleanText(data.identity.name) || "Shubhrodeep Sur"}
        soundEnabled={sound.enabled}
        onToggleSound={sound.toggle}
        onOpenPalette={() => setPaletteOpen(true)}
        onReplayIntro={handleReplayIntro}
        onSoundClick={() => sound.playTick(580)}
      />

      <CaseStudyDialog
        project={selectedProject?.project ?? null}
        projectIndex={selectedProject?.index ?? 0}
        onClose={handleCloseProject}
        onSoundClick={() => sound.playTick(520)}
      />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        sections={sections}
        projects={projects}
        links={links}
        soundEnabled={sound.enabled}
        motionPaused={motionPaused}
        onToggleSound={sound.toggle}
        onToggleMotion={toggleMotion}
        onReplayIntro={handleReplayIntro}
        onSelectProject={handleSelectProject}
        onSoundClick={() => sound.playOpen()}
      />
    </SmoothScroll>
  );
}
