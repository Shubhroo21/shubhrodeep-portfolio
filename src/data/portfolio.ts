export type SkillCategory = "language" | "ml" | "tool";

export interface SkillItem {
  /** Unique slug used to link skills with project tech tags (e.g. "pytorch"). */
  id: string;
  name: string;
  category: SkillCategory;
  /** Optional proficiency label (e.g. "Beginner", "Intermediate"). */
  level?: string;
  /** Optional explicit project IDs. Matched automatically against project.tech as well. */
  relatedProjects?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  problem: string;
  built: string;
  tech: string[];
  result?: string;
  github?: string;
  demo?: string;
}

export type JourneyType = "experience" | "achievement" | "education";

export interface JourneyItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  type: JourneyType;
  detail?: string;
}

export interface PortfolioLinks {
  email?: string;
  github?: string;
  linkedin?: string;
  kaggle?: string;
  /** Path under /public (e.g. "/resume/resume.pdf") or external URL. */
  resumePdf?: string;
}

export interface PortfolioData {
  identity: {
    name: string;
    role: string;
    yearGraduation: string;
    tagline: string;
    lookingFor: string;
    /** Path under /public (e.g. "/avatar/hero-character.png") for the interactive Hero character. */
    avatar?: string;
    avatarAlt?: string;
  };
  /** 2–3 short lines or paragraphs revealed on scroll. */
  about: string[];
  skills: SkillItem[];
  projects: ProjectItem[];
  /** Internships, clubs, open source, hackathons, certifications, ranks. */
  journey: JourneyItem[];
  links: PortfolioLinks;
  contactClosingLine: string;
}

/**
 * SINGLE SOURCE OF TRUTH
 * ---------------------------------------------------------------------------
 * Edit only this file to update your portfolio.
 * Leave any string blank ("") or any array empty ([]) and that item or
 * section will automatically hide itself from the page, navigation,
 * constellation, and Cmd/Ctrl + K command palette.
 */
export const portfolio: PortfolioData = {
  identity: {
    name: "Shubhrodeep Sur",
    role: "AI/ML Developer",
    yearGraduation: "Class of 2030",
    tagline: "First-year B.Tech CSE (AI/ML) student building privacy-first apps and learning machine learning by shipping.",
    lookingFor: "AI/ML Internships",
    avatar: "/avatar/hero-character.jpg",
    avatarAlt: "Shubhrodeep Sur animated avatar",
  },

  about: [
    "Motivated first-year B.Tech CSE (AI/ML) student from Lucknow, Uttar Pradesh, currently studying in Bengaluru and expected to graduate in 2030.",
    "Building strong foundations in Python, C++, HTML, and CSS while turning coursework into hands-on software like Zexor.",
    "Seeking an AI/ML internship to contribute curiosity, discipline, and collaborative problem-solving across ML workflows, data analysis, and software development.",
    "Languages: English, Hindi, Bengali · Outside code: Cricket and Football.",
  ],

  skills: [
    { id: "python", name: "Python", category: "language", level: "Intermediate" },
    { id: "cpp", name: "C++", category: "language", level: "Beginner" },
    { id: "html", name: "HTML", category: "language", level: "Beginner" },
    { id: "css", name: "CSS", category: "language", level: "Beginner" },
  ],

  projects: [
    {
      id: "zexor",
      name: "Zexor",
      problem: "A private messaging app enabling secure, real-time communication between users.",
      built: "Developed a private messaging application featuring an intuitive interface, efficient message handling, and privacy-focused functionality.",
      tech: [],
      github: "https://github.com/Shubhroo21/zexor",
    },
  ],

  journey: [
    {
      id: "college-nst",
      period: "08/2026 – Present",
      title: "B.Tech in CSE (AI/ML)",
      organization: "Newton School of Technology",
      type: "education",
      detail: "Bengaluru, Karnataka · Expected graduation 2030. Focusing on core CS, Artificial Intelligence, Machine Learning workflows, and hands-on development.",
    },
    {
      id: "school-12",
      period: "07/2025 – 07/2026",
      title: "High School Diploma (Class 12)",
      organization: "Swarajaya Senior Secondary School",
      type: "education",
      detail: "Alwar, Rajasthan.",
    },
    {
      id: "school-10",
      period: "06/2022 – 06/2023",
      title: "Class 10 Degree",
      organization: "City Montessori School",
      type: "education",
      detail: "Lucknow, Uttar Pradesh.",
    },
  ],

  links: {
    email: "shubhrodeep.sur21@gmail.com",
    github: "https://github.com/Shubhroo21",
    linkedin: "https://www.linkedin.com/in/shubhrodeep-sur-4921b7417/",
    kaggle: "",
    resumePdf: "/resume/resume.pdf",
  },

  contactClosingLine: "Let’s connect and build something meaningful.",
};

/* ---------------------------------------------------------------------------
 * Derived visibility helpers (no need to edit below)
 * ------------------------------------------------------------------------ */

export type SectionId = "hero" | "about" | "skills" | "projects" | "journey" | "contact";

export interface NavSection {
  id: SectionId;
  label: string;
  index: string;
}

export function cleanText(value?: string): string {
  return (value ?? "").trim();
}

export function getActiveAbout(data: PortfolioData = portfolio): string[] {
  return data.about.map((line) => line.trim()).filter(Boolean);
}

export function getActiveSkills(data: PortfolioData = portfolio): SkillItem[] {
  return data.skills.filter((skill) => cleanText(skill.name).length > 0);
}

export function getActiveProjects(data: PortfolioData = portfolio): ProjectItem[] {
  return data.projects.filter(
    (project) =>
      cleanText(project.name).length > 0 &&
      (cleanText(project.problem).length > 0 || cleanText(project.built).length > 0)
  );
}

export function getActiveJourney(data: PortfolioData = portfolio): JourneyItem[] {
  return data.journey.filter(
    (item) => cleanText(item.title).length > 0 && cleanText(item.period).length > 0
  );
}

export function getActiveLinks(data: PortfolioData = portfolio) {
  const email = cleanText(data.links.email);
  const github = cleanText(data.links.github);
  const linkedin = cleanText(data.links.linkedin);
  const kaggle = cleanText(data.links.kaggle);
  const resumePdf = cleanText(data.links.resumePdf);
  return { email, github, linkedin, kaggle, resumePdf };
}

export function hasAnyContactContent(data: PortfolioData = portfolio): boolean {
  const links = getActiveLinks(data);
  return Boolean(
    cleanText(data.contactClosingLine) ||
    cleanText(data.identity.lookingFor) ||
    links.email ||
    links.github ||
    links.linkedin ||
    links.kaggle ||
    links.resumePdf
  );
}

export function getVisibleSections(data: PortfolioData = portfolio): NavSection[] {
  const items: Array<{ id: SectionId; label: string; visible: boolean }> = [
    { id: "hero", label: "Overview", visible: true },
    { id: "about", label: "About", visible: getActiveAbout(data).length > 0 },
    { id: "skills", label: "Skills", visible: getActiveSkills(data).length > 0 },
    { id: "projects", label: "Projects", visible: getActiveProjects(data).length > 0 },
    { id: "journey", label: "Journey", visible: getActiveJourney(data).length > 0 },
    { id: "contact", label: "Contact", visible: hasAnyContactContent(data) },
  ];

  return items
    .filter((section) => section.visible)
    .map((section, idx) => ({
      id: section.id,
      label: section.label,
      index: String(idx + 1).padStart(2, "0"),
    }));
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

export function getProjectsForSkill(
  skill: SkillItem,
  projects: ProjectItem[]
): ProjectItem[] {
  const skillKey = normalizeToken(skill.name);
  const skillIdKey = normalizeToken(skill.id);
  const explicitIds = new Set((skill.relatedProjects ?? []).map((id) => id.toLowerCase()));

  return projects.filter((project) => {
    if (explicitIds.has(project.id.toLowerCase())) return true;
    return project.tech.some((tech) => {
      const techKey = normalizeToken(tech);
      return (
        techKey.length > 0 &&
        (techKey === skillKey || techKey === skillIdKey)
      );
    });
  });
}

export function getSiteTitle(data: PortfolioData = portfolio): string {
  const name = cleanText(data.identity.name);
  const role = cleanText(data.identity.role);
  if (name && role) return `${name} — ${role}`;
  if (name) return name;
  return role || "Portfolio";
}

export function getSiteDescription(data: PortfolioData = portfolio): string {
  const tagline = cleanText(data.identity.tagline);
  const role = cleanText(data.identity.role);
  const firstAbout = getActiveAbout(data)[0];
  if (tagline && role) return `${role}. ${tagline}`;
  if (firstAbout) return firstAbout;
  return role || "Personal portfolio";
}
