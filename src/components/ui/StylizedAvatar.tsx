"use client";

import { useEffect, useId, useRef } from "react";

export type AvatarMood =
  | "idle"
  | "wave"
  | "wink"
  | "think"
  | "scan"
  | "surprised"
  | "hype"
  | "overdrive";

export interface GazeTarget {
  /** Normalized client viewport coords (-1 to 1) relative to avatar center */
  x: number;
  y: number;
}

interface StylizedAvatarProps {
  mood: AvatarMood;
  speaking: boolean;
  hovered: boolean;
  paused: boolean;
  visorOn: boolean;
  externalLook?: GazeTarget | null;
  pulseSignal: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  alpha: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function StylizedAvatar({
  mood,
  speaking,
  hovered,
  paused,
  visorOn,
  externalLook,
  pulseSignal,
  className = "",
}: StylizedAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    bgAura: `${uid}-bg-aura`,
    skinGrad: `${uid}-skin`,
    skinShadow: `${uid}-skin-shadow`,
    neckGrad: `${uid}-neck`,
    jacketGrad: `${uid}-jacket`,
    hairGrad: `${uid}-hair`,
    hairSheen: `${uid}-hair-sheen`,
    irisGrad: `${uid}-iris`,
    cyanGlow: `${uid}-cyan-glow`,
    softGlow: `${uid}-soft-glow`,
    visorGrad: `${uid}-visor`,
    eyeClipL: `${uid}-eye-clip-l`,
    eyeClipR: `${uid}-eye-clip-r`,
    portraitClip: `${uid}-portrait-clip`,
    scanGrad: `${uid}-scan-grad`,
    lipGrad: `${uid}-lip`,
    cheekGlowL: `${uid}-cheek-l`,
    cheekGlowR: `${uid}-cheek-r`,
    beardGrad: `${uid}-beard`,
    rimFilter: `${uid}-rim`,
  };

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Refs for GPU-smooth SVG manipulation at 60fps
  const headGroupRef = useRef<SVGGElement | null>(null);
  const hairFrontRef = useRef<SVGGElement | null>(null);
  const hairBackRef = useRef<SVGGElement | null>(null);
  const faceFeaturesRef = useRef<SVGGElement | null>(null);
  const torsoRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const leftLidRef = useRef<SVGRectElement | null>(null);
  const rightLidRef = useRef<SVGRectElement | null>(null);
  const leftBrowRef = useRef<SVGPathElement | null>(null);
  const rightBrowRef = useRef<SVGPathElement | null>(null);
  const mouthPathRef = useRef<SVGPathElement | null>(null);
  const mouthInnerRef = useRef<SVGPathElement | null>(null);
  const teethPathRef = useRef<SVGPathElement | null>(null);
  const outerRingRef = useRef<SVGGElement | null>(null);
  const innerRingRef = useRef<SVGGElement | null>(null);
  const waveHandRef = useRef<SVGGElement | null>(null);
  const scanBeamRef = useRef<SVGRectElement | null>(null);
  const visorGroupRef = useRef<SVGGElement | null>(null);
  const circuitGlowRef = useRef<SVGPathElement | null>(null);
  const rimLightRef = useRef<SVGEllipseElement | null>(null);

  // Dynamic state kept in refs for zero React re-render overhead
  const propsRef = useRef({ mood, speaking, hovered, paused, visorOn, externalLook });
  useEffect(() => {
    propsRef.current = { mood, speaking, hovered, paused, visorOn, externalLook };
  }, [mood, speaking, hovered, paused, visorOn, externalLook]);

  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, inside: false });
  const scrollVelRef = useRef({ target: 0, current: 0 });
  const blinkRef = useRef({ nextAt: 2.2, closing: false, progress: 0, hold: 0 });
  const idleGlanceRef = useRef({ nextAt: 3.5, x: 0, y: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const lastPulseRef = useRef(0);

  // Track pointer across the viewport so eyes follow the user anywhere on screen
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.44;
      const nx = clamp((e.clientX - cx) / Math.max(220, rect.width * 0.95), -1.15, 1.15);
      const ny = clamp((e.clientY - cy) / Math.max(220, rect.height * 0.95), -1.15, 1.15);
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
      pointerRef.current.inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
    };

    const onLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
      pointerRef.current.inside = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Track real-time scroll & wheel velocity for head/hair inertia (works with Lenis & at scrollY=0)
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY; // negative = scrolling UP
      lastY = y;
      scrollVelRef.current.target = clamp(delta * 0.45, -22, 22);
    };
    const onWheel = (e: WheelEvent) => {
      scrollVelRef.current.target = clamp(e.deltaY * 0.16, -24, 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  // Burst cyan energy particles on interaction pulse
  useEffect(() => {
    if (pulseSignal === 0 || pulseSignal === lastPulseRef.current) return;
    lastPulseRef.current = pulseSignal;
    const count = 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = 1.2 + Math.random() * 2.8;
      particlesRef.current.push({
        x: 200 + Math.cos(angle) * 28,
        y: 220 + Math.sin(angle) * 28,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        r: 1.5 + Math.random() * 2.6,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
        alpha: 0.95,
      });
    }
  }, [pulseSignal]);

  // Seed ambient neural particles
  useEffect(() => {
    const initial: Particle[] = [];
    for (let i = 0; i < 24; i++) {
      initial.push({
        x: 35 + Math.random() * 330,
        y: 35 + Math.random() * 410,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.18 - Math.random() * 0.28,
        r: 1 + Math.random() * 1.9,
        life: Math.random() * 4,
        maxLife: 3.5 + Math.random() * 3,
        alpha: 0.22 + Math.random() * 0.42,
      });
    }
    particlesRef.current = initial;
  }, []);

  // Main 60fps animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let visProgress = 0;
    let waveProgress = 0;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { mood: m, speaking: isSpeaking, hovered: isHovered, paused: isPaused, visorOn: showVisor, externalLook: extLook } =
        propsRef.current;

      if (!isPaused) {
        elapsed += dt;
      }

      // Compute desired gaze vector (externalLook overrides gently when hovering Hero buttons)
      let desiredX = isPaused ? 0 : extLook ? extLook.x : pointerRef.current.tx;
      let desiredY = isPaused ? 0 : extLook ? extLook.y : pointerRef.current.ty;

      if (!pointerRef.current.inside && !extLook && !isPaused) {
        if (elapsed > idleGlanceRef.current.nextAt) {
          idleGlanceRef.current.nextAt = elapsed + 2.8 + Math.random() * 2.6;
          idleGlanceRef.current.x = (Math.random() - 0.5) * 0.36;
          idleGlanceRef.current.y = (Math.random() - 0.5) * 0.2;
        }
        desiredX += idleGlanceRef.current.x * 0.35;
        desiredY += idleGlanceRef.current.y * 0.35;
      }

      // Mood-based micro head offsets
      if (m === "think") {
        desiredX = lerp(desiredX, 0.48, 0.45);
        desiredY = lerp(desiredY, -0.45, 0.45);
      }

      const smooth = isPaused ? 1 : 1 - Math.exp(-8.5 * dt);
      pointerRef.current.cx = lerp(pointerRef.current.cx, desiredX, smooth);
      pointerRef.current.cy = lerp(pointerRef.current.cy, desiredY, smooth);
      const gx = pointerRef.current.cx;
      const gy = pointerRef.current.cy;

      // Smooth spring decay for scroll velocity inertia (negative = scrolling UP)
      const sv = scrollVelRef.current;
      sv.target = isPaused ? 0 : sv.target * Math.exp(-6.5 * dt);
      sv.current = isPaused ? 0 : lerp(sv.current, sv.target, 1 - Math.exp(-10 * dt));
      const scrollKick = sv.current;

      // Breathing wave
      const breath = isPaused ? 0 : Math.sin(elapsed * 1.9);
      const sway = isPaused ? 0 : Math.sin(elapsed * 0.95);
      const bob = isPaused ? 0 : Math.cos(elapsed * 1.55);

      // Head tilt & 2.5D parallax (+ subtle upward lift & tilt when scrolling up)
      const moodTilt =
        m === "wink" ? -5.5 : m === "think" ? 7.5 : m === "wave" ? -4 : m === "hype" ? Math.sin(elapsed * 7) * 2.5 : m === "overdrive" ? Math.sin(elapsed * 10) * 1.8 : 0;
      const headRot = gx * 5.2 + moodTilt + sway * 1.1 + scrollKick * 0.14;
      const headX = gx * 6.5;
      const headY = gy * 5.2 + breath * 2.1 + (m === "surprised" ? -4 : 0) + scrollKick * 0.48;

      if (headGroupRef.current) {
        headGroupRef.current.setAttribute(
          "transform",
          `translate(${headX.toFixed(2)}, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)}, 200, 250)`
        );
      }

      if (hairFrontRef.current) {
        const bounce = m === "hype" ? Math.abs(Math.sin(elapsed * 9)) * -3.5 : breath * -1.4;
        hairFrontRef.current.setAttribute(
          "transform",
          `translate(${(gx * 3.8).toFixed(2)}, ${(gy * 2.8 + bounce - scrollKick * 0.32).toFixed(2)})`
        );
      }

      if (hairBackRef.current) {
        hairBackRef.current.setAttribute(
          "transform",
          `translate(${(-gx * 2.8).toFixed(2)}, ${(-gy * 2 + breath * 0.8).toFixed(2)})`
        );
      }

      if (faceFeaturesRef.current) {
        faceFeaturesRef.current.setAttribute(
          "transform",
          `translate(${(gx * 5.5).toFixed(2)}, ${(gy * 4.4).toFixed(2)})`
        );
      }

      if (torsoRef.current) {
        const scaleY = 1 + breath * 0.008;
        torsoRef.current.setAttribute(
          "transform",
          `translate(${(gx * 2.1).toFixed(2)}, ${(breath * 1.4).toFixed(2)}) scale(1, ${scaleY.toFixed(4)})`
        );
      }

      if (rimLightRef.current) {
        rimLightRef.current.setAttribute("cx", (200 + gx * 48).toFixed(1));
        rimLightRef.current.setAttribute("cy", (185 + gy * 40).toFixed(1));
      }

      // Orbiting HUD rings
      if (outerRingRef.current) {
        outerRingRef.current.setAttribute(
          "transform",
          `rotate(${(elapsed * (m === "overdrive" ? 42 : 9)).toFixed(2)}, 200, 212)`
        );
      }
      if (innerRingRef.current) {
        innerRingRef.current.setAttribute(
          "transform",
          `rotate(${(-elapsed * (m === "overdrive" ? 64 : 14)).toFixed(2)}, 200, 212)`
        );
      }

      // Eye gaze tracking
      const pupilX = clamp(gx * 5.6, -5.8, 5.8);
      const pupilY = clamp(gy * 3.8, -3.9, 3.9);
      const pupilScale = m === "surprised" ? 1.15 : m === "scan" || m === "overdrive" ? 0.92 : 1;

      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute(
          "transform",
          `translate(${pupilX.toFixed(2)}, ${pupilY.toFixed(2)}) scale(${pupilScale.toFixed(2)})`
        );
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute(
          "transform",
          `translate(${pupilX.toFixed(2)}, ${pupilY.toFixed(2)}) scale(${pupilScale.toFixed(2)})`
        );
      }

      // Natural blinking engine
      if (!isPaused) {
        const b = blinkRef.current;
        if (elapsed >= b.nextAt && !b.closing) {
          b.closing = true;
          b.progress = 0;
          b.hold = 0.04;
        }
        if (b.closing) {
          b.progress += dt * 11;
          if (b.progress >= 1 && b.hold > 0) {
            b.progress = 1;
            b.hold -= dt;
          } else if (b.progress >= 2) {
            b.closing = false;
            b.progress = 0;
            b.nextAt = elapsed + 2.4 + Math.random() * 3.2;
          }
        }
      }
      const blinkAmt = blinkRef.current.closing
        ? blinkRef.current.progress <= 1
          ? blinkRef.current.progress
          : Math.max(0, 2 - blinkRef.current.progress)
        : 0;

      const leftLidH =
        m === "hype"
          ? 7
          : m === "scan"
          ? 5
          : Math.max(0, blinkAmt * 28);
      const rightLidH =
        m === "wink"
          ? 24
          : m === "hype"
          ? 7
          : m === "scan"
          ? 5
          : Math.max(0, blinkAmt * 28);

      if (leftLidRef.current) leftLidRef.current.setAttribute("height", leftLidH.toFixed(1));
      if (rightLidRef.current) rightLidRef.current.setAttribute("height", rightLidH.toFixed(1));

      // Reactive Eyebrows
      const browLift =
        m === "surprised"
          ? -9
          : m === "hype" || m === "wave"
          ? -4
          : isHovered
          ? -2.8
          : m === "scan"
          ? 2.2
          : 0;
      const lBrowLift = browLift + (m === "wink" || m === "think" ? -4.5 : 0);
      const rBrowLift = browLift + (m === "think" ? 2.5 : m === "wink" ? 2 : 0);
      const lBrowTilt = m === "scan" ? 3 : m === "think" ? -2.5 : 0;
      const rBrowTilt = m === "scan" ? -3 : m === "think" ? 3 : 0;

      if (leftBrowRef.current) {
        leftBrowRef.current.setAttribute(
          "d",
          `M144 ${(183 + lBrowLift + lBrowTilt).toFixed(1)} Q164 ${(175 + lBrowLift).toFixed(1)} 185 ${(182 + lBrowLift - lBrowTilt).toFixed(1)}`
        );
      }
      if (rightBrowRef.current) {
        rightBrowRef.current.setAttribute(
          "d",
          `M215 ${(182 + rBrowLift - rBrowTilt).toFixed(1)} Q236 ${(175 + rBrowLift).toFixed(1)} 256 ${(183 + rBrowLift + rBrowTilt).toFixed(1)}`
        );
      }

      // Expressive Mouth + real-time lip-sync
      const talkAmp = isSpeaking && !isPaused ? 0.35 + Math.abs(Math.sin(elapsed * 16.5)) * 0.65 * (0.6 + 0.4 * Math.sin(elapsed * 5.3)) : 0;

      let lipD = "M176 266 Q200 278 224 266";
      let innerD = "";
      let teethD = "";

      if (isSpeaking && talkAmp > 0.12) {
        const open = 5 + talkAmp * 11;
        const w = 19 + talkAmp * 5;
        lipD = `M${200 - w} 266 Q200 ${(264 + open * 1.4).toFixed(1)} ${200 + w} 266`;
        innerD = `M${200 - w + 3} 266 Q200 ${(266 + open * 1.25).toFixed(1)} ${200 + w - 3} 266 Q200 ${(262 - open * 0.15).toFixed(1)} ${200 - w + 3} 266 Z`;
        teethD = `M${200 - w + 7} 266 Q200 270 ${200 + w - 7} 266 Z`;
      } else if (m === "wave" || m === "hype") {
        const spread = m === "hype" ? 28 : 24;
        const drop = m === "hype" ? 19 : 14;
        lipD = `M${200 - spread} 264 Q200 ${(266 + drop).toFixed(1)} ${200 + spread} 264`;
        innerD = `M${200 - spread + 4} 264 Q200 ${(266 + drop * 0.92).toFixed(1)} ${200 + spread - 4} 264 Z`;
        teethD = `M${200 - spread + 6} 264 Q200 270 ${200 + spread - 6} 264 Z`;
      } else if (m === "wink") {
        lipD = "M177 268 Q198 276 226 261";
      } else if (m === "think") {
        lipD = "M186 268 Q202 264 217 267";
      } else if (m === "surprised") {
        lipD = "M189 267 Q200 284 211 267";
        innerD = "M191 267 A9 11 0 1 0 209 267 A9 11 0 1 0 191 267 Z";
      } else if (m === "scan" || m === "overdrive") {
        lipD = "M180 267 Q200 272 220 266";
      } else if (isHovered) {
        lipD = "M175 265 Q200 281 225 265";
      }

      if (mouthPathRef.current) mouthPathRef.current.setAttribute("d", lipD);
      if (mouthInnerRef.current) mouthInnerRef.current.setAttribute("d", innerD);
      if (teethPathRef.current) teethPathRef.current.setAttribute("d", teethD);

      // Waving hand animation
      const wantWave = m === "wave" || m === "hype" ? 1 : 0;
      waveProgress = lerp(waveProgress, wantWave, isPaused ? 1 : Math.min(1, dt * 6));
      if (waveHandRef.current) {
        const wAngle = Math.sin(elapsed * 9.5) * 14 * waveProgress;
        const wy = lerp(110, 0, waveProgress) + bob * 2.5 * waveProgress;
        waveHandRef.current.setAttribute(
          "transform",
          `translate(0, ${wy.toFixed(1)}) rotate(${wAngle.toFixed(2)}, 306, 355)`
        );
        waveHandRef.current.setAttribute("opacity", Math.max(0, waveProgress).toFixed(2));
      }

      // Holographic Visor toggle
      const wantVisor = showVisor || m === "scan" || m === "overdrive" ? 1 : 0;
      visProgress = lerp(visProgress, wantVisor, isPaused ? 1 : Math.min(1, dt * 7.5));
      if (visorGroupRef.current) {
        const vY = lerp(-24, 0, visProgress);
        visorGroupRef.current.setAttribute("transform", `translate(0, ${vY.toFixed(1)})`);
        visorGroupRef.current.setAttribute("opacity", visProgress.toFixed(2));
      }

      // Scan beam sweep
      if (scanBeamRef.current) {
        const activeScan = m === "scan" || m === "overdrive" || showVisor;
        const beamY = ((elapsed * (m === "overdrive" ? 210 : 115)) % 480) - 30;
        scanBeamRef.current.setAttribute("y", beamY.toFixed(1));
        scanBeamRef.current.setAttribute("opacity", activeScan && !isPaused ? "0.42" : "0.14");
      }

      // Pulsing jacket circuit intensity
      if (circuitGlowRef.current) {
        const glowAmt =
          m === "overdrive"
            ? 0.85 + Math.sin(elapsed * 14) * 0.15
            : isHovered || m === "hype"
            ? 0.82
            : 0.56 + Math.sin(elapsed * 2.2) * 0.18;
        circuitGlowRef.current.setAttribute("opacity", glowAmt.toFixed(2));
      }

      // Canvas2D ambient & burst cyan neural particles
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          if (!isPaused) {
            p.x += p.vx;
            p.y += p.vy;
            p.life += dt;
          }
          const t = p.life / p.maxLife;
          if (t >= 1) {
            if (list.length > 26) {
              list.splice(i, 1);
              continue;
            }
            p.x = 30 + Math.random() * 340;
            p.y = 435 + Math.random() * 35;
            p.vx = (Math.random() - 0.5) * 0.25;
            p.vy = -0.22 - Math.random() * 0.35;
            p.life = 0;
            p.maxLife = 3.2 + Math.random() * 3.2;
          }
          const fade = Math.sin(Math.min(1, t) * Math.PI);
          const a = p.alpha * fade * (m === "overdrive" ? 1.35 : 1);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 229, 255, ${Math.min(1, a).toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const showScanIris = visorOn || mood === "scan" || mood === "overdrive";

  return (
    <div ref={wrapRef} className={`relative h-full w-full select-none ${className}`}>
      {/* Particle overlay canvas */}
      <canvas
        ref={canvasRef}
        width={400}
        height={480}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <svg
        viewBox="0 0 400 480"
        className="relative h-full w-full overflow-visible"
        role="img"
        aria-label="Interactive animated stylized AI/ML developer avatar"
      >
        <defs>
          {/* Ambient radial aura */}
          <radialGradient id={ids.bgAura} cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity={mood === "overdrive" ? "0.28" : "0.18"} />
            <stop offset="48%" stopColor="#00e5ff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050507" stopOpacity="0" />
          </radialGradient>

          {/* Realistic warm medium-brown South Asian skin shading */}
          <radialGradient id={ids.skinGrad} cx="46%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#d89b6e" />
            <stop offset="42%" stopColor="#bc7c50" />
            <stop offset="78%" stopColor="#8d5634" />
            <stop offset="100%" stopColor="#5e351e" />
          </radialGradient>

          <linearGradient id={ids.skinShadow} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#462413" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#8b5332" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={ids.neckGrad} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#693c22" />
            <stop offset="30%" stopColor="#a76b43" />
            <stop offset="56%" stopColor="#ba7b50" />
            <stop offset="82%" stopColor="#824e2f" />
            <stop offset="100%" stopColor="#4d2a16" />
          </linearGradient>

          {/* Matte dark futuristic jacket */}
          <linearGradient id={ids.jacketGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e242c" />
            <stop offset="38%" stopColor="#11151b" />
            <stop offset="76%" stopColor="#0a0d12" />
            <stop offset="100%" stopColor="#070a0e" />
          </linearGradient>

          {/* Rich layered dark curly hair */}
          <radialGradient id={ids.hairGrad} cx="48%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#2e343d" />
            <stop offset="35%" stopColor="#171b21" />
            <stop offset="75%" stopColor="#0b0d11" />
            <stop offset="100%" stopColor="#050608" />
          </radialGradient>

          <linearGradient id={ids.hairSheen} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.58" />
            <stop offset="45%" stopColor="#8ea6b8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={ids.irisGrad} cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#6d3c20" />
            <stop offset="58%" stopColor="#2f170b" />
            <stop offset="100%" stopColor="#110703" />
          </radialGradient>

          <linearGradient id={ids.lipGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a05d4d" />
            <stop offset="100%" stopColor="#773d31" />
          </linearGradient>

          <radialGradient id={ids.cheekGlowL} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d96b4e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d96b4e" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={ids.cheekGlowR} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d96b4e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d96b4e" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={ids.beardGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14100e" stopOpacity="0" />
            <stop offset="36%" stopColor="#14100e" stopOpacity="0.18" />
            <stop offset="72%" stopColor="#14100e" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#0f0c0a" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id={ids.visorGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#00b4d8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.38" />
          </linearGradient>

          <linearGradient id={ids.scanGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0" />
            <stop offset="50%" stopColor="#00e5ff" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
          </linearGradient>

          <filter id={ids.cyanGlow} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={ids.softGlow} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="11" />
          </filter>

          <clipPath id={ids.eyeClipL}>
            <path d="M148 205 Q165 191 184 205 Q165 217 148 205 Z" />
          </clipPath>
          <clipPath id={ids.eyeClipR}>
            <path d="M216 205 Q235 191 252 205 Q235 217 216 205 Z" />
          </clipPath>
          <clipPath id={ids.portraitClip}>
            <rect x="0" y="0" width="400" height="480" rx="6" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${ids.portraitClip})`}>
          {/* Base background aura */}
          <ellipse cx="200" cy="212" rx="190" ry="190" fill={`url(#${ids.bgAura})`} />

          {/* Moving cursor rim spotlight */}
          <ellipse
            ref={rimLightRef}
            cx="200"
            cy="185"
            rx="145"
            ry="135"
            fill="#00e5ff"
            opacity={hovered || mood === "overdrive" ? "0.14" : "0.07"}
            filter={`url(#${ids.softGlow})`}
          />

          {/* Orbiting neural HUD rings */}
          <g ref={outerRingRef} opacity={hovered || mood === "scan" || mood === "overdrive" ? "0.72" : "0.38"}>
            <circle
              cx="200"
              cy="212"
              r="148"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="0.9"
              strokeDasharray="6 14 28 10"
              opacity="0.65"
            />
            <circle cx="348" cy="212" r="2.8" fill="#00e5ff" filter={`url(#${ids.cyanGlow})`} />
            <circle cx="52" cy="212" r="2.2" fill="#00e5ff" />
          </g>

          <g ref={innerRingRef} opacity="0.34">
            <circle
              cx="200"
              cy="212"
              r="128"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="0.8"
              strokeDasharray="2 9 42 18"
            />
            <circle cx="200" cy="84" r="2" fill="#00e5ff" />
          </g>

          {/* Back hair silhouette for depth */}
          <g ref={hairBackRef}>
            <path
              d="M110 198 C98 158 108 104 150 86 C178 66 226 66 254 88 C294 108 304 162 288 202 C278 214 268 220 264 218 L136 218 C128 218 118 210 110 198 Z"
              fill="#07090d"
            />
            {/* Back cyan rim aura behind curls */}
            <path
              d="M113 185 C104 148 116 98 156 84 C188 64 225 65 256 88 C288 108 297 152 284 190"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.32"
              filter={`url(#${ids.softGlow})`}
            />
          </g>

          {/* Torso & Futuristic Cyber Jacket */}
          <g ref={torsoRef} style={{ transformOrigin: "200px 440px" }}>
            {/* Cyan shoulder rim aura */}
            <path
              d="M36 480 C44 405 78 352 146 332 L254 332 C322 352 356 405 364 480"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="6"
              opacity="0.18"
              filter={`url(#${ids.softGlow})`}
            />

            {/* Outer jacket body */}
            <path
              d="M26 480 C34 398 70 344 138 326 L160 318 L240 318 L262 326 C330 344 366 398 374 480 Z"
              fill={`url(#${ids.jacketGrad})`}
              stroke="#202a36"
              strokeWidth="1.4"
            />

            {/* Inner dark crew tee */}
            <path
              d="M158 328 L200 356 L242 328 L242 480 L158 480 Z"
              fill="#0b0e13"
            />
            <path
              d="M168 352 Q200 374 232 352"
              fill="none"
              stroke="#222b36"
              strokeWidth="2"
              opacity="0.8"
            />

            {/* Neck column */}
            <path
              d="M166 286 L234 286 L239 342 Q200 368 161 342 Z"
              fill={`url(#${ids.neckGrad})`}
            />
            {/* Cast shadow under chin */}
            <path
              d="M166 290 Q200 330 234 290 L236 308 Q200 338 164 308 Z"
              fill={`url(#${ids.skinShadow})`}
            />

            {/* High-collar cyber lapels */}
            <path
              d="M138 326 L154 296 L176 322 L176 480 L118 480 L122 365 Z"
              fill="#141920"
              stroke="#222c38"
              strokeWidth="1"
            />
            <path
              d="M262 326 L246 296 L224 322 L224 480 L282 480 L278 365 Z"
              fill="#141920"
              stroke="#222c38"
              strokeWidth="1"
            />

            {/* Glowing cyan circuit piping matching hero-character.jpg */}
            <g ref={circuitGlowRef} filter={`url(#${ids.cyanGlow})`}>
              {/* Collar & front seams */}
              <path
                d="M154 297 L174 324 L174 472"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M246 297 L226 324 L226 472"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              {/* Shoulder curved piping */}
              <path
                d="M68 386 Q104 352 146 336"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M332 386 Q296 352 254 336"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.88"
              />
              {/* Outer jacket edge rim */}
              <path
                d="M52 435 C62 384 94 344 139 327"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.1"
                opacity="0.55"
              />
              <path
                d="M348 435 C338 384 306 344 261 327"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.1"
                opacity="0.55"
              />
              {/* Tiny collar LED nodes */}
              <circle cx="154" cy="306" r="2.2" fill="#00e5ff" />
              <circle cx="246" cy="306" r="2.2" fill="#00e5ff" />
              {/* Chest neural core */}
              <circle cx="200" cy="378" r="4.2" fill="none" stroke="#00e5ff" strokeWidth="1.3" opacity="0.88" />
              <circle cx="200" cy="378" r="1.7" fill="#00e5ff" />
            </g>
          </g>

          {/* Animated head group */}
          <g ref={headGroupRef}>
            {/* Left & Right Ears */}
            <g>
              <path
                d="M126 202 C113 196 109 218 117 236 C121 247 128 249 133 243"
                fill={`url(#${ids.skinGrad})`}
                stroke="#5b341e"
                strokeWidth="1"
              />
              <path d="M123 212 Q117 224 125 234" fill="none" stroke="#704024" strokeWidth="2.2" strokeLinecap="round" />

              <path
                d="M274 202 C287 196 291 218 283 236 C279 247 272 249 267 243"
                fill={`url(#${ids.skinGrad})`}
                stroke="#5b341e"
                strokeWidth="1"
              />
              <path d="M277 212 Q283 224 275 234" fill="none" stroke="#704024" strokeWidth="2.2" strokeLinecap="round" />
              {/* Subtle glowing neural earpiece dot on right ear */}
              <circle cx="280" cy="228" r="2.3" fill="#00e5ff" filter={`url(#${ids.cyanGlow})`} />
            </g>

            {/* Face contour */}
            <path
              d="M128 190 C126 142 154 114 200 114 C246 114 274 142 272 190 C271 232 260 272 238 294 C222 308 212 312 200 312 C188 312 178 308 162 294 C140 272 129 232 128 190 Z"
              fill={`url(#${ids.skinGrad})`}
            />

            {/* Subtle cyan rim lighting on face perimeter */}
            <path
              d="M130 198 C129 236 142 272 161 292"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.28"
            />
            <path
              d="M270 198 C271 236 258 272 239 292"
              fill="none"
              stroke="#00e5ff"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.32"
            />

            {/* Soft cheekbone warmth */}
            <ellipse cx="152" cy="234" rx="22" ry="13" fill={`url(#${ids.cheekGlowL})`} />
            <ellipse cx="248" cy="234" rx="22" ry="13" fill={`url(#${ids.cheekGlowR})`} />

            {/* Forehead highlight */}
            <ellipse cx="200" cy="154" rx="34" ry="16" fill="#f1c094" opacity="0.16" />

            {/* Facial features layer (shifts slightly more for 2.5D head turn) */}
            <g ref={faceFeaturesRef}>
              {/* Soft natural jawline stubble gradient matching portrait */}
              <path
                d="M131 224 C132 268 154 307 200 313 C246 307 268 268 269 224 C264 252 248 282 225 294 C213 300 187 300 175 294 C152 282 136 252 131 224 Z"
                fill={`url(#${ids.beardGrad})`}
              />
              {/* Chin beard blend */}
              <path
                d="M168 290 Q200 312 232 290 C228 304 215 312 200 313 C185 312 172 304 168 290 Z"
                fill="#14100e"
                opacity="0.62"
              />
              {/* Subtle sideburn taper */}
              <path
                d="M130 198 L135 202 L139 236 L132 234 Z"
                fill="#151210"
                opacity="0.58"
              />
              <path
                d="M270 198 L265 202 L261 236 L268 234 Z"
                fill="#151210"
                opacity="0.58"
              />
              {/* Soul patch */}
              <path d="M194 281 Q200 293 206 281 Q200 284 194 281 Z" fill="#181311" opacity="0.68" />

              {/* Left Eye */}
              <g>
                <path
                  d="M148 205 Q165 191 184 205 Q165 217 148 205 Z"
                  fill="#f3efe9"
                />
                <g clipPath={`url(#${ids.eyeClipL})`}>
                  <g ref={leftPupilRef} style={{ transformOrigin: "166px 205px" }}>
                    <circle cx="166" cy="205" r="10.2" fill={`url(#${ids.irisGrad})`} />
                    <circle cx="166" cy="205" r="4.9" fill="#080504" />
                    {showScanIris && (
                      <circle
                        cx="166"
                        cy="205"
                        r="8.2"
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="1.2"
                        strokeDasharray="3 2"
                        opacity="0.92"
                      />
                    )}
                    {/* Dual crisp catchlights */}
                    <circle cx="162.5" cy="201.2" r="2.7" fill="#ffffff" opacity="0.95" />
                    <circle cx="169.5" cy="208.5" r="1.3" fill="#00e5ff" opacity="0.82" />
                  </g>
                  {/* Blinking upper eyelid */}
                  <rect
                    ref={leftLidRef}
                    x="144"
                    y="190"
                    width="44"
                    height="0"
                    fill="#9b613d"
                  />
                </g>
                {/* Upper lash crease */}
                <path
                  d="M147 205 Q165 190 185 205"
                  fill="none"
                  stroke="#1c110b"
                  strokeWidth="3.1"
                  strokeLinecap="round"
                />
                <path
                  d="M150 207 Q165 217 182 206"
                  fill="none"
                  stroke="#5b341e"
                  strokeWidth="1.2"
                  opacity="0.55"
                />
              </g>

              {/* Right Eye */}
              <g>
                <path
                  d="M216 205 Q235 191 252 205 Q235 217 216 205 Z"
                  fill="#f3efe9"
                />
                <g clipPath={`url(#${ids.eyeClipR})`}>
                  <g ref={rightPupilRef} style={{ transformOrigin: "234px 205px" }}>
                    <circle cx="234" cy="205" r="10.2" fill={`url(#${ids.irisGrad})`} />
                    <circle cx="234" cy="205" r="4.9" fill="#080504" />
                    {showScanIris && (
                      <circle
                        cx="234"
                        cy="205"
                        r="8.2"
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="1.2"
                        strokeDasharray="3 2"
                        opacity="0.92"
                      />
                    )}
                    <circle cx="230.5" cy="201.2" r="2.7" fill="#ffffff" opacity="0.95" />
                    <circle cx="237.5" cy="208.5" r="1.3" fill="#00e5ff" opacity="0.82" />
                  </g>
                  <rect
                    ref={rightLidRef}
                    x="212"
                    y="190"
                    width="44"
                    height="0"
                    fill="#9b613d"
                  />
                </g>
                <path
                  d="M215 205 Q235 190 253 205"
                  fill="none"
                  stroke="#1c110b"
                  strokeWidth="3.1"
                  strokeLinecap="round"
                />
                <path
                  d="M218 206 Q235 217 250 207"
                  fill="none"
                  stroke="#5b341e"
                  strokeWidth="1.2"
                  opacity="0.55"
                />
              </g>

              {/* Expressive Eyebrows */}
              <path
                ref={leftBrowRef}
                d="M144 183 Q164 175 185 182"
                fill="none"
                stroke="#161312"
                strokeWidth="7.4"
                strokeLinecap="round"
              />
              <path
                ref={rightBrowRef}
                d="M215 182 Q236 175 256 183"
                fill="none"
                stroke="#161312"
                strokeWidth="7.4"
                strokeLinecap="round"
              />

              {/* Sculpted Nose */}
              <path
                d="M196 202 C194 222 186 235 186 240 C186 246 193 248 200 248 C207 248 214 246 214 240 C214 235 206 222 204 202"
                fill="#a3643d"
                opacity="0.34"
              />
              <path
                d="M200 204 L200 236"
                fill="none"
                stroke="#e9b285"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.45"
              />
              <circle cx="200" cy="239" r="5" fill="#e9b285" opacity="0.28" />
              {/* Nostrils */}
              <path d="M189 242 Q193 246 196 243" fill="none" stroke="#4f2b17" strokeWidth="2.1" strokeLinecap="round" opacity="0.7" />
              <path d="M204 243 Q207 246 211 242" fill="none" stroke="#4f2b17" strokeWidth="2.1" strokeLinecap="round" opacity="0.7" />

              {/* Trimmed Mustache */}
              <path
                d="M167 265 Q176 251 200 255 Q224 251 233 265 Q222 259 200 261 Q178 259 167 265 Z"
                fill="#171412"
                opacity="0.88"
              />

              {/* Dynamic sculpted mouth */}
              <g>
                {/* Soft fuller lower lip shadow */}
                <path
                  d="M180 271 Q200 285 220 271 Q200 277 180 271 Z"
                  fill="#8f5143"
                  opacity="0.46"
                />
                <path ref={mouthInnerRef} d="" fill="#2b0d0d" />
                <path ref={teethPathRef} d="" fill="#f5f3f0" opacity="0.92" />
                <path
                  ref={mouthPathRef}
                  d="M176 266 Q200 278 224 266"
                  fill="none"
                  stroke={`url(#${ids.lipGrad})`}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Crisp subtle parting crease */}
                <path
                  d="M179 267 Q200 271 221 267"
                  fill="none"
                  stroke="#3b1b15"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.5"
                />
                {/* Lower lip highlight */}
                <path
                  d="M189 276 Q200 280 211 276"
                  fill="none"
                  stroke="#e3a895"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  opacity="0.42"
                />
              </g>

              {/* Toggleable AR Holographic Visor */}
              <g ref={visorGroupRef} opacity="0">
                <path
                  d="M132 192 Q200 184 268 192 L263 220 Q200 228 137 220 Z"
                  fill={`url(#${ids.visorGrad})`}
                  stroke="#00e5ff"
                  strokeWidth="1.5"
                  filter={`url(#${ids.cyanGlow})`}
                />
                <path d="M142 206 L154 206 M246 206 L258 206" stroke="#00e5ff" strokeWidth="1.2" opacity="0.9" />
                <path d="M168 200 L182 198 M218 198 L232 200" stroke="#ffffff" strokeWidth="1.2" opacity="0.45" />
                <circle cx="145" cy="197" r="1.6" fill="#00e5ff" />
                <rect x="242" y="196" width="12" height="2" rx="1" fill="#00e5ff" opacity="0.8" />
              </g>
            </g>

            {/* Front Volumetric Curly Hair (sleek sculpted waves matching hero-character.jpg) */}
            <g ref={hairFrontRef}>
              {/* Outer silhouette mass with tousled wavy curls */}
              <path
                d="M119 194 C108 176 106 150 116 134 C112 118 126 102 144 98 C154 80 176 74 196 82 C214 70 242 76 254 96 C274 96 288 116 284 138 C294 152 292 178 281 194 C274 190 270 174 260 166 C248 158 238 168 224 164 C210 160 202 148 188 158 C172 168 158 156 144 170 C134 178 126 192 119 194 Z"
                fill={`url(#${ids.hairGrad})`}
              />
              {/* Secondary depth shadows carving individual thick curl clumps */}
              <path
                d="M138 112 C158 92 186 94 192 122 C176 112 152 116 142 138 C134 134 130 120 138 112 Z"
                fill="#1d222b"
              />
              <path
                d="M196 104 C218 86 248 92 254 124 C236 112 212 114 200 138 C192 128 190 112 196 104 Z"
                fill="#1d222b"
              />
              <path
                d="M122 146 C132 122 156 120 164 144 C150 140 134 152 126 172 C118 164 118 154 122 146 Z"
                fill="#151920"
              />
              <path
                d="M236 130 C252 110 276 116 280 146 C268 140 250 148 242 166 C234 154 230 138 236 130 Z"
                fill="#151920"
              />
              {/* Sculpted glossy curl ribbons swooping onto forehead */}
              <path
                d="M158 134 C146 150 152 170 168 166 C180 162 176 144 166 142"
                fill="#10141a"
                stroke="#374250"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M190 128 C178 146 184 168 202 164 C214 160 212 142 199 138"
                fill="#10141a"
                stroke="#3d4958"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M222 132 C212 150 218 170 234 166 C246 162 244 144 232 140"
                fill="#10141a"
                stroke="#374250"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Subtle specular hair sheen arcs */}
              <path
                d="M148 106 C168 92 190 92 204 108"
                fill="none"
                stroke={`url(#${ids.hairSheen})`}
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M206 102 C228 92 252 98 264 118"
                fill="none"
                stroke={`url(#${ids.hairSheen})`}
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M132 134 C142 118 162 116 172 130"
                fill="none"
                stroke="#4d5c6e"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.62"
              />
              <path
                d="M242 128 C256 116 274 124 276 142"
                fill="none"
                stroke="#4d5c6e"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.62"
              />
              {/* Crisp forehead curl highlight strands */}
              <path
                d="M164 146 C158 156 162 166 172 164"
                fill="none"
                stroke="#58697c"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d="M196 142 C188 154 194 164 206 162"
                fill="none"
                stroke="#58697c"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.6"
              />
              {/* Electric cyan top backlight rim curls */}
              <path
                d="M114 152 C110 120 132 94 162 86"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.58"
              />
              <path
                d="M240 86 C272 96 290 122 284 154"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.68"
              />
              <path
                d="M174 80 C196 72 218 74 236 84"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.42"
              />
            </g>
          </g>

          {/* Animated waving hand (appears during Wave & Hype) */}
          <g ref={waveHandRef} opacity="0">
            {/* Cyber sleeve cuff */}
            <path d="M286 382 L322 382 L330 430 L278 430 Z" fill="#131820" stroke="#00e5ff" strokeWidth="1.3" />
            <circle cx="304" cy="392" r="2.2" fill="#00e5ff" filter={`url(#${ids.cyanGlow})`} />
            {/* Hand */}
            <path
              d="M289 376 C284 360 280 342 284 338 C288 334 293 345 294 352 L294 326 C294 320 301 320 301 326 L302 346 L306 320 C307 314 314 315 313 322 L311 346 L318 326 C320 320 326 323 324 329 L318 354 L327 340 C330 336 335 341 331 347 L320 376 Z"
              fill={`url(#${ids.skinGrad})`}
              stroke="#5c351e"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>

          {/* Mood Floating Glyphs */}
          {mood === "think" && (
            <g filter={`url(#${ids.cyanGlow})`} className="font-mono" fill="#00e5ff">
              <circle cx="294" cy="144" r="3" opacity="0.7" />
              <circle cx="308" cy="128" r="4.5" opacity="0.82" />
              <text x="320" y="114" fontSize="22" fontWeight="700" opacity="0.95">
                ?
              </text>
            </g>
          )}

          {mood === "hype" && (
            <g fill="#00e5ff" filter={`url(#${ids.cyanGlow})`}>
              <path d="M96 130 L100 142 L112 146 L100 150 L96 162 L92 150 L80 146 L92 142 Z" />
              <path d="M306 116 L309 125 L318 128 L309 131 L306 140 L303 131 L294 128 L303 125 Z" />
              <path d="M294 252 L296 258 L302 260 L296 262 L294 268 L292 262 L286 260 L292 258 Z" opacity="0.85" />
            </g>
          )}

          {mood === "surprised" && (
            <g stroke="#00e5ff" strokeWidth="2.5" strokeLinecap="round" filter={`url(#${ids.cyanGlow})`}>
              <line x1="292" y1="112" x2="306" y2="94" />
              <line x1="306" y1="128" x2="324" y2="118" />
              <line x1="108" y1="112" x2="94" y2="94" />
            </g>
          )}

          {/* Subtle holographic sweep line */}
          <rect
            ref={scanBeamRef}
            x="0"
            y="0"
            width="400"
            height="34"
            fill={`url(#${ids.scanGrad})`}
            opacity="0.14"
            pointerEvents="none"
          />

          {/* Subtle scanline texture overlay */}
          <g opacity="0.06" pointerEvents="none">
            {Array.from({ length: 40 }).map((_, idx) => (
              <line key={idx} x1="0" y1={idx * 12} x2="400" y2={idx * 12} stroke="#00e5ff" strokeWidth="0.6" />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
