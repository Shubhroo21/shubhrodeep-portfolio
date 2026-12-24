"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { Hand, Send, Zap, ScanFace, Brain } from "lucide-react";
import {
  StylizedAvatar,
  type AvatarMood,
  type GazeTarget,
} from "@/components/ui/StylizedAvatar";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface InteractiveAvatarProps {
  src?: string;
  alt?: string;
  label?: string;
  role?: string;
  paused: boolean;
  externalLook?: GazeTarget | null;
  onSoundHover?: () => void;
  onSoundClick?: () => void;
  onNavigate?: (sectionId: string) => void;
}

const CLICK_CYCLE: Array<{ mood: AvatarMood; line: string }> = [
  { mood: "wave", line: "Hey! Move your cursor around — I’m tracking you." },
  { mood: "wink", line: "Built for AI, ML, and interfaces that feel alive." },
  { mood: "scan", line: "AR visor online. Scanning curiosity levels: 100%." },
  { mood: "think", line: "Ask me about projects, skills, or just say hi below." },
  { mood: "surprised", line: "Whoa! Double-click me for neural overdrive." },
  { mood: "hype", line: "Let’s build something seriously cool together." },
];

const SCROLL_UP_REACTIONS: Array<{ mood: AvatarMood; line: string }> = [
  { mood: "wave", line: "Welcome back up! Missed me already?" },
  { mood: "wink", line: "Scrolling up? I’m right here watching!" },
  { mood: "surprised", line: "Whoa — smooth scroll up! What caught your eye?" },
  { mood: "hype", line: "Back to the top! Let’s build something great." },
];

const SCROLL_UP_FAST_REACTIONS: Array<{ mood: AvatarMood; line: string }> = [
  { mood: "surprised", line: "Whoa, easy on the scroll wheel! Head spinning!" },
  { mood: "hype", line: "Zooming back up at full speed!" },
];

const MOOD_STATUS: Record<AvatarMood, string> = {
  idle: "Tracking",
  wave: "Greeting",
  wink: "Playful",
  think: "Processing",
  scan: "Scanning",
  surprised: "Alert",
  hype: "Charged",
  overdrive: "Overdrive",
};

function buildReply(
  input: string,
  name: string
): { text: string; mood: AvatarMood; navigateTo?: string; toggleVisor?: boolean } {
  const q = input.toLowerCase().trim();
  const who = name && name !== "Neural Twin" ? name : "Shubhrodeep Sur";

  if (!q) {
    return { text: "Say hi, ask what I build, or type “scan”!", mood: "wink" };
  }
  if (/^(hi|hey|hello|yo|sup|hola|namaste)\b/.test(q)) {
    return { text: `Hey there! Welcome to ${who === name ? `${name}’s` : "my"} space.`, mood: "wave" };
  }
  if (q.includes("visor") || q.includes("scan") || q.includes("cyber")) {
    return {
      text: "AR visor engaged. Looking sharp, right?",
      mood: "scan",
      toggleVisor: true,
    };
  }
  if (q.includes("overdrive") || q.includes("boost") || q.includes("hyper")) {
    return {
      text: "NEURAL OVERDRIVE activated! Telemetry spiking.",
      mood: "overdrive",
    };
  }
  if (q.includes("project") || q.includes("work") || q.includes("build") || q.includes("zexor")) {
    return {
      text: "Check out Zexor — a privacy-first chatting app! Scrolling down to Projects.",
      mood: "hype",
      navigateTo: "projects",
    };
  }
  if (q.includes("skill") || q.includes("stack") || q.includes("python") || q.includes("c++") || q.includes("html") || q.includes("css") || q.includes("ml") || q.includes("ai")) {
    return {
      text: "Python (Intermediate), C++, HTML, and CSS — exploring AI/ML every day!",
      mood: "think",
      navigateTo: "skills",
    };
  }
  if (q.includes("contact") || q.includes("hire") || q.includes("email") || q.includes("connect")) {
    return {
      text: "Always open to cool collaborations and internships. Let’s connect!",
      mood: "wave",
      navigateTo: "contact",
    };
  }
  if (q.includes("who") || q.includes("about") || q.includes("name")) {
    return {
      text: `I’m the animated avatar for ${who}.`,
      mood: "wink",
      navigateTo: "about",
    };
  }
  if (q.includes("joke") || q.includes("funny")) {
    return {
      text: "Why did the neural net break up? Too many vanishing gradients.",
      mood: "wink",
    };
  }
  if (q.includes("thanks") || q.includes("cool") || q.includes("awesome") || q.includes("nice")) {
    return {
      text: "Appreciate that! Try clicking me or hitting any reaction button.",
      mood: "hype",
    };
  }

  return {
    text: `“${input.slice(0, 28)}${input.length > 28 ? "…" : ""}” — interesting signal! Try “scan”, “joke”, or “projects”.`,
    mood: "think",
  };
}

export function InteractiveAvatar({
  label = "Shubhrodeep Sur",
  paused,
  externalLook,
  onSoundHover,
  onSoundClick,
  onNavigate,
}: InteractiveAvatarProps) {
  const reducedMotion = useReducedMotion();
  const motionOff = reducedMotion || paused;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const recoilRef = useRef<HTMLDivElement | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const scrollLookTimerRef = useRef<number | null>(null);
  const cycleRef = useRef(0);
  const scrollCycleRef = useRef(0);
  const lastScrollReactRef = useRef(0);
  const lastScrollYRef = useRef(0);

  const [mood, setMood] = useState<AvatarMood>("idle");
  const [visorOn, setVisorOn] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [scrollLook, setScrollLook] = useState<GazeTarget | null>(null);
  const [bubbleText, setBubbleText] = useState<string>(
    "Tap me, scroll up, or say hi ↓"
  );
  const [displayedText, setDisplayedText] = useState<string>(
    "Tap me, scroll up, or say hi ↓"
  );
  const [chatInput, setChatInput] = useState("");
  const [inputFocused, setInputFocused] = useState(false);

  const clearTimers = useCallback(() => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    if (typingTimerRef.current) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (scrollLookTimerRef.current) {
      window.clearTimeout(scrollLookTimerRef.current);
      scrollLookTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Smooth typewriter speech bubble synced with mouth lip-sync
  const speak = useCallback(
    (text: string, nextMood: AvatarMood, holdMs = 3800) => {
      clearTimers();
      setMood(nextMood);
      setBubbleText(text);
      setPulseSignal((p) => p + 1);

      if (motionOff) {
        setDisplayedText(text);
        setSpeaking(false);
        return;
      }

      setDisplayedText("");
      setSpeaking(true);
      let idx = 0;
      typingTimerRef.current = window.setInterval(() => {
        idx += 2;
        if (idx >= text.length) {
          setDisplayedText(text);
          setSpeaking(false);
          if (typingTimerRef.current) {
            window.clearInterval(typingTimerRef.current);
            typingTimerRef.current = null;
          }
        } else {
          setDisplayedText(text.slice(0, idx));
        }
      }, 28);

      resetTimerRef.current = window.setTimeout(() => {
        setMood("idle");
      }, holdMs);
    },
    [clearTimers, motionOff]
  );

  // Subtle 3D tilt on the outer frame card
  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;

    if (motionOff) {
      gsap.set(card, { rotateX: 0, rotateY: 0, x: 0, y: 0 });
      return;
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    const rotXTo = gsap.quickTo(card, "rotateX", { duration: 0.55, ease: "power3.out" });
    const rotYTo = gsap.quickTo(card, "rotateY", { duration: 0.55, ease: "power3.out" });
    const xTo = gsap.quickTo(card, "x", { duration: 0.65, ease: "power3.out" });
    const yTo = gsap.quickTo(card, "y", { duration: 0.65, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1.4, Math.min(1.4, (e.clientX - cx) / Math.max(200, rect.width)));
      const ny = Math.max(-1.4, Math.min(1.4, (e.clientY - cy) / Math.max(200, rect.height)));
      rotYTo(nx * 6.5);
      rotXTo(-ny * 5);
      xTo(nx * 4);
      yTo(ny * 3);
    };

    const onLeave = () => {
      rotXTo(0);
      rotYTo(0);
      xTo(0);
      yTo(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [motionOff]);

  // React dynamically whenever the user scrolls UP (or flicks wheel up, even at scrollY = 0)
  useEffect(() => {
    if (motionOff) return;
    lastScrollYRef.current = window.scrollY;
    const recoil = recoilRef.current;

    const triggerScrollUp = (intensity: number) => {
      const now = performance.now();
      if (recoil) {
        gsap.fromTo(
          recoil,
          { y: -Math.min(18, 6 + intensity * 0.25), rotateX: Math.min(10, 3 + intensity * 0.14) },
          { y: 0, rotateX: 0, duration: 0.65, ease: "elastic.out(1, 0.55)", overwrite: "auto" }
        );
      }

      // Immediately look up toward the scroll motion
      setScrollLook({ x: intensity > 45 ? -0.18 : 0, y: -0.92 });
      if (scrollLookTimerRef.current) window.clearTimeout(scrollLookTimerRef.current);
      scrollLookTimerRef.current = window.setTimeout(() => {
        setScrollLook(null);
      }, 1500);

      // Cooldown prevents speech/expression strobe while keeping physical recoil live
      if (now - lastScrollReactRef.current < 2400) return;
      lastScrollReactRef.current = now;

      const isFast = intensity > 55;
      const pool = isFast ? SCROLL_UP_FAST_REACTIONS : SCROLL_UP_REACTIONS;
      const choice = pool[scrollCycleRef.current % pool.length];
      scrollCycleRef.current += 1;

      onSoundHover?.();
      speak(choice.line, choice.mood, 3000);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < -14) {
        triggerScrollUp(Math.abs(e.deltaY));
      } else if (e.deltaY > 18) {
        setScrollLook({ x: 0, y: 0.65 });
        if (scrollLookTimerRef.current) window.clearTimeout(scrollLookTimerRef.current);
        scrollLookTimerRef.current = window.setTimeout(() => {
          setScrollLook(null);
        }, 700);
      }
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;
      if (delta < -6) {
        triggerScrollUp(Math.abs(delta));
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, [motionOff, speak, onSoundHover]);

  const handleAvatarClick = () => {
    onSoundClick?.();
    const step = CLICK_CYCLE[cycleRef.current % CLICK_CYCLE.length];
    cycleRef.current += 1;
    if (step.mood === "scan") {
      setVisorOn(true);
    }
    speak(step.line, step.mood, 3800);
  };

  const handleDoubleClick = () => {
    onSoundClick?.();
    setVisorOn(true);
    speak("NEURAL OVERDRIVE ENGAGED // All systems peaked!", "overdrive", 3600);
  };

  const handleQuickAction = (action: "wave" | "scan" | "think" | "hype") => {
    onSoundClick?.();
    if (action === "wave") {
      speak("Hey! Great to see you here. Explore my work!", "wave", 3600);
    } else if (action === "scan") {
      const nextVisor = !visorOn;
      setVisorOn(nextVisor);
      speak(
        nextVisor
          ? "AR visor online. Enhanced telemetry active."
          : "AR visor retracted. Back to natural view.",
        nextVisor ? "scan" : "idle",
        3000
      );
    } else if (action === "think") {
      speak("Running inference… thinking through the next ML build.", "think", 3800);
    } else if (action === "hype") {
      speak("Let’s go! Shipping smart models & killer UI.", "hype", 3800);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSoundClick?.();
    const reply = buildReply(trimmed, label);
    if (reply.toggleVisor) setVisorOn((v) => !v);
    setChatInput("");
    speak(reply.text, reply.mood, 4500);
    if (reply.navigateTo && onNavigate) {
      window.setTimeout(() => onNavigate(reply.navigateTo!), 1200);
    }
  };

  const lookTarget: GazeTarget | null = inputFocused
    ? { x: 0, y: 0.72 }
    : scrollLook ?? externalLook ?? null;

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-[350px] flex-col gap-3 sm:max-w-[395px] lg:max-w-[430px]"
      style={{ perspective: "1100px" }}
    >
      {/* Ambient cyan halo behind avatar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-10 rounded-full transition-opacity duration-500 ${
          hovered || mood === "overdrive" ? "opacity-100" : "opacity-65"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(0, 229, 255, 0.16) 0%, rgba(0, 229, 255, 0.04) 44%, rgba(5, 5, 7, 0) 72%)",
        }}
      />

      {/* Top status line */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-0.5 font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="text-muted">{label}</span>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span className="status-dot-live h-1.5 w-1.5 rounded-full" aria-hidden="true" />
          <span className="text-accent">{MOOD_STATUS[mood]}</span>
        </span>
      </div>

      {/* Main Interactive Frame */}
      <div
        ref={cardRef}
        style={{ transformStyle: "preserve-3d" }}
        className="relative will-change-transform"
      >
        <div ref={recoilRef} style={{ transformStyle: "preserve-3d" }} className="will-change-transform">
        <button
          type="button"
          onClick={handleAvatarClick}
          onDoubleClick={handleDoubleClick}
          onMouseEnter={() => {
            setHovered(true);
            onSoundHover?.();
          }}
          onMouseLeave={() => setHovered(false)}
          data-cursor="interactive"
          aria-label={`Interact with ${label}. Click to cycle reactions, double-click for neural overdrive.`}
          className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-sm border bg-void/70 text-left backdrop-blur-[2px] transition-[border-color,box-shadow] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-void ${
            mood === "overdrive"
              ? "border-accent shadow-[0_0_64px_rgba(0,229,255,0.28)]"
              : "border-white/12 group-hover:border-accent/45 hover:border-accent/45 hover:shadow-[0_0_52px_rgba(0,229,255,0.16)]"
          }`}
        >
          {/* Radial dark cyber backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(0, 229, 255, 0.08) 0%, rgba(11, 13, 17, 0.45) 52%, rgba(5, 5, 7, 0.96) 100%)",
            }}
          />

          {/* Live animated stylized avatar */}
          <div className="relative h-full w-full">
            <StylizedAvatar
              mood={mood}
              speaking={speaking}
              hovered={hovered}
              paused={motionOff}
              visorOn={visorOn}
              externalLook={lookTarget}
              pulseSignal={pulseSignal}
            />
          </div>

          {/* Click ripple shockwave */}
          {pulseSignal > 0 && !motionOff && (
            <span
              key={pulseSignal}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-[ping_0.75s_ease-out_1] rounded-sm border border-accent/70"
            />
          )}

          {/* Live speech bubble */}
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10 rounded-sm border border-accent/30 bg-void/82 px-3.5 py-2.5 backdrop-blur-md transition-colors duration-300"
          >
            <div className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent ${
                  speaking ? "animate-ping" : ""
                }`}
              />
              <p className="min-h-[2.1em] font-mono text-[11px] leading-[1.45] text-ink">
                {displayedText}
                {speaking && (
                  <span className="ml-0.5 inline-block h-3 w-1.5 bg-accent align-middle" />
                )}
              </p>
            </div>
            <span className="sr-only">{bubbleText}</span>
          </div>

          {/* Subtle corner reticles */}
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l border-t border-accent/70" />
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-3.5 w-3.5 border-r border-t border-accent/70" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 border-b border-l border-accent/40" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 border-b border-r border-accent/40" />
        </button>
        </div>
      </div>

      {/* Quick reaction pills */}
      <div className="relative z-10 grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => handleQuickAction("wave")}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className={`inline-flex items-center justify-center gap-1 rounded-sm border px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
            mood === "wave"
              ? "border-accent bg-accent/15 text-accent"
              : "border-white/10 bg-elevated/55 text-ink-secondary hover:border-accent/45 hover:text-accent"
          }`}
        >
          <Hand className="h-3 w-3" aria-hidden="true" />
          <span>Wave</span>
        </button>

        <button
          type="button"
          onClick={() => handleQuickAction("scan")}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className={`inline-flex items-center justify-center gap-1 rounded-sm border px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
            visorOn || mood === "scan"
              ? "border-accent bg-accent/15 text-accent"
              : "border-white/10 bg-elevated/55 text-ink-secondary hover:border-accent/45 hover:text-accent"
          }`}
        >
          <ScanFace className="h-3 w-3" aria-hidden="true" />
          <span>Scan</span>
        </button>

        <button
          type="button"
          onClick={() => handleQuickAction("think")}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className={`inline-flex items-center justify-center gap-1 rounded-sm border px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
            mood === "think"
              ? "border-accent bg-accent/15 text-accent"
              : "border-white/10 bg-elevated/55 text-ink-secondary hover:border-accent/45 hover:text-accent"
          }`}
        >
          <Brain className="h-3 w-3" aria-hidden="true" />
          <span>Think</span>
        </button>

        <button
          type="button"
          onClick={() => handleQuickAction("hype")}
          onMouseEnter={onSoundHover}
          data-cursor="interactive"
          className={`inline-flex items-center justify-center gap-1 rounded-sm border px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
            mood === "hype" || mood === "overdrive"
              ? "border-accent bg-accent/15 text-accent"
              : "border-white/10 bg-elevated/55 text-ink-secondary hover:border-accent/45 hover:text-accent"
          }`}
        >
          <Zap className="h-3 w-3" aria-hidden="true" />
          <span>Hype</span>
        </button>
      </div>

      {/* Interactive talk prompt input */}
      <form
        onSubmit={handleChatSubmit}
        className="relative z-10 flex items-center gap-2 rounded-sm border border-white/12 bg-elevated/70 px-3 py-1.5 backdrop-blur-sm transition-colors focus-within:border-accent/60"
      >
        <span aria-hidden="true" className="font-mono text-xs text-accent">
          &gt;
        </span>
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          placeholder="Say hi, type “scan”, “joke”, or “projects”…"
          aria-label="Talk to animated avatar"
          maxLength={80}
          className="w-full bg-transparent py-1 font-mono text-[11px] text-ink placeholder:text-muted/80 focus:outline-none"
        />
        <button
          type="submit"
          data-cursor="interactive"
          aria-label="Send message to avatar"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-accent/35 bg-accent/10 text-accent transition-colors hover:bg-accent hover:text-void"
        >
          <Send className="h-3 w-3" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
