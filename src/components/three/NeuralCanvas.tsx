"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { NeuralNetwork } from "@/components/three/NeuralNetwork";
import { NeuralFallback } from "@/components/three/NeuralFallback";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

interface NeuralCanvasProps {
  paused: boolean;
  inView: boolean;
}

export default function NeuralCanvas({ paused, inView }: NeuralCanvasProps) {
  const webglSupported = useWebGLSupport();
  const [contextLost, setContextLost] = useState(false);
  const [compact, setCompact] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (webglSupported === false || contextLost) {
    return <NeuralFallback />;
  }

  if (webglSupported === null) {
    return <div className="cyan-aura pointer-events-none absolute inset-0" aria-hidden="true" />;
  }

  const effectivePaused = paused || !inView || tabHidden;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="cyan-aura absolute inset-0" />
      <Canvas
        camera={{ position: [0, 0, compact ? 10.6 : 9.1], fov: compact ? 52 : 44, near: 0.1, far: 40 }}
        dpr={compact ? [1, 1] : [1, 1.5]}
        gl={{
          antialias: !compact,
          alpha: true,
          powerPreference: "high-performance",
        }}
        frameloop={effectivePaused ? "demand" : "always"}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <NeuralNetwork compact={compact} paused={effectivePaused} />
      </Canvas>
      {/* Subtle radial edge vignette so headlines always stay crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,5,7,0.28)_0%,rgba(5,5,7,0.58)_62%,rgba(5,5,7,0.92)_100%)]" />
    </div>
  );
}
