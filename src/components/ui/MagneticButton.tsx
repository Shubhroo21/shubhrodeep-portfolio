"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type CommonProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
  ariaLabel?: string;
};

type ButtonProps = CommonProps & {
  href?: undefined;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

type AnchorProps = CommonProps & {
  href: string;
  external?: boolean;
  download?: boolean | string;
  onClick?: () => void;
};

export function MagneticButton(props: ButtonProps | AnchorProps) {
  const {
    children,
    className = "",
    strength = 0.28,
    onSoundHover,
    onSoundClick,
    ariaLabel,
  } = props;
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove as EventListener);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      el.removeEventListener("pointermove", onMove as EventListener);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion, strength]);

  const baseClass =
    "group relative inline-flex items-center justify-center gap-2.5 transition-colors duration-200 will-change-transform " +
    className;

  if (typeof props.href === "string") {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        target={props.external ? "_blank" : undefined}
        rel={props.external ? "noopener noreferrer" : undefined}
        download={props.download}
        aria-label={ariaLabel}
        data-cursor="interactive"
        className={baseClass}
        onMouseEnter={onSoundHover}
        onClick={() => {
          onSoundClick?.();
          props.onClick?.();
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={props.type ?? "button"}
      disabled={props.disabled}
      aria-label={ariaLabel}
      data-cursor="interactive"
      className={baseClass}
      onMouseEnter={onSoundHover}
      onClick={() => {
        onSoundClick?.();
        props.onClick?.();
      }}
    >
      {children}
    </button>
  );
}
