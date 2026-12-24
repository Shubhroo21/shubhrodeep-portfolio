"use client";

import { ArrowUpRight, FileDown, Mail } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface ContactProps {
  sectionIndex: string;
  closingLine: string;
  lookingFor: string;
  links: {
    email: string;
    github: string;
    linkedin: string;
    kaggle: string;
    resumePdf: string;
  };
  onSoundHover?: () => void;
  onSoundClick?: () => void;
}

export function Contact({
  sectionIndex,
  closingLine,
  lookingFor,
  links,
  onSoundHover,
  onSoundClick,
}: ContactProps) {
  const hasAny =
    closingLine.trim() ||
    lookingFor.trim() ||
    links.email ||
    links.github ||
    links.linkedin ||
    links.kaggle ||
    links.resumePdf;

  if (!hasAny) return null;

  const socialLinks = [
    links.github ? { label: "GitHub", href: links.github } : null,
    links.linkedin ? { label: "LinkedIn", href: links.linkedin } : null,
    links.kaggle ? { label: "Kaggle", href: links.kaggle } : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item));

  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden border-t border-white/10 px-6 py-28 sm:px-10 sm:py-40"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 48% at 50% 88%, rgba(0,229,255,0.11) 0%, rgba(5,5,7,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
          {sectionIndex} {"//"} Contact
        </p>

        {lookingFor.trim() && (
          <p className="mt-6 inline-flex items-center gap-2.5 rounded-sm border border-accent/40 bg-accent/8 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            <span className="status-dot-live h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            <span>Open to {lookingFor}</span>
          </p>
        )}

        <h2 className="mt-8 max-w-4xl font-display text-[clamp(2.3rem,6vw,5.2rem)] font-medium leading-[1.0] tracking-[-0.038em] text-ink">
          {closingLine.trim() || "Let’s connect."}
        </h2>

        <div className="mt-12 flex flex-wrap items-center gap-3 sm:gap-4">
          {links.email && (
            <MagneticButton
              href={`mailto:${links.email}`}
              onSoundHover={onSoundHover}
              onSoundClick={onSoundClick}
              className="rounded-sm border border-accent bg-accent/12 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-accent hover:bg-accent hover:text-void"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{links.email}</span>
            </MagneticButton>
          )}

          {links.resumePdf && (
            <MagneticButton
              href={links.resumePdf}
              download
              external
              onSoundHover={onSoundHover}
              onSoundClick={onSoundClick}
              className="rounded-sm border border-white/18 bg-elevated px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-ink hover:border-accent/60 hover:text-accent"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Resume</span>
            </MagneticButton>
          )}
        </div>

        {socialLinks.length > 0 && (
          <ul
            className="mt-14 flex w-full flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-8"
            role="list"
          >
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  onMouseEnter={onSoundHover}
                  onClick={onSoundClick}
                  className="group inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-ink-secondary transition-colors hover:text-accent"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
