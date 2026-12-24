"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface NeuralNode {
  base: THREE.Vector3;
  pos: THREE.Vector3;
  layer: number;
  phase: number;
  radius: number;
  speed: number;
}

interface SynapseEdge {
  a: number;
  b: number;
  weight: number;
}

interface SignalPulse {
  edgeIndex: number;
  t: number;
  speed: number;
  size: number;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildGraph(compact: boolean) {
  const rand = seededRandom(compact ? 42 : 1337);
  const layers = compact ? [6, 9, 9, 7, 5] : [8, 15, 18, 18, 13, 6];
  const spreadX = compact ? 7.4 : 11.4;
  const nodes: NeuralNode[] = [];

  layers.forEach((count, layerIdx) => {
    const layerFrac = layerIdx / (layers.length - 1) - 0.5;
    const xBase = layerFrac * spreadX;
    const radialSpread =
      (compact ? 2.6 : 3.2) *
      (0.72 + Math.sin((layerIdx / (layers.length - 1)) * Math.PI) * 0.42);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layerIdx * 0.65;
      const ring = Math.sqrt((i + 0.6) / count) * radialSpread;
      const jitterX = (rand() - 0.5) * 0.72;
      const jitterY = (rand() - 0.5) * 0.55;
      const jitterZ = (rand() - 0.5) * 0.85;

      const base = new THREE.Vector3(
        xBase + jitterX,
        Math.sin(angle) * ring * 0.74 + jitterY,
        Math.cos(angle) * ring * 0.68 + jitterZ
      );

      nodes.push({
        base,
        pos: base.clone(),
        layer: layerIdx,
        phase: rand() * Math.PI * 2,
        radius: 0.042 + rand() * 0.042,
        speed: 0.35 + rand() * 0.55,
      });
    }
  });

  const edges: SynapseEdge[] = [];
  const maxPerNode = compact ? 3 : 4;

  for (let i = 0; i < nodes.length; i++) {
    const src = nodes[i];
    const candidates: Array<{ j: number; dist: number }> = [];

    for (let j = 0; j < nodes.length; j++) {
      const dst = nodes[j];
      if (dst.layer === src.layer + 1) {
        candidates.push({ j, dist: src.base.distanceTo(dst.base) });
      }
    }

    candidates.sort((a, b) => a.dist - b.dist);
    const pickCount = Math.min(maxPerNode, candidates.length);
    for (let k = 0; k < pickCount; k++) {
      const target = candidates[k];
      edges.push({
        a: i,
        b: target.j,
        weight: Math.max(0.18, 1 - target.dist / 6.2),
      });
    }
  }

  const skipCount = compact ? 8 : 18;
  for (let s = 0; s < skipCount; s++) {
    const a = Math.floor(rand() * (nodes.length * 0.55));
    const b = Math.floor(nodes.length * 0.45 + rand() * (nodes.length * 0.55));
    if (a !== b && nodes[b].layer - nodes[a].layer === 2) {
      edges.push({ a, b, weight: 0.32 });
    }
  }

  const pulseCount = compact ? 18 : 42;
  const pulses: SignalPulse[] = [];
  for (let p = 0; p < pulseCount; p++) {
    pulses.push({
      edgeIndex: Math.floor(rand() * edges.length),
      t: rand(),
      speed: 0.16 + rand() * 0.28,
      size: 0.032 + rand() * 0.026,
    });
  }

  return {
    nodes,
    edges,
    pulses,
    positions: new Float32Array(edges.length * 2 * 3),
    colors: new Float32Array(edges.length * 2 * 3),
  };
}

interface NeuralNetworkProps {
  compact: boolean;
  paused: boolean;
}

export function NeuralNetwork({ compact, paused }: NeuralNetworkProps) {
  const { pointer, size, invalidate } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const nodeMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const lineGeoRef = useRef<THREE.BufferGeometry | null>(null);

  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const elapsedRef = useRef(0);
  const graphRef = useRef<ReturnType<typeof buildGraph> | null>(null);

  const counts = useMemo(() => {
    const layers = compact ? [6, 9, 9, 7, 5] : [8, 15, 18, 18, 13, 6];
    return {
      nodes: layers.reduce((acc, n) => acc + n, 0),
      pulses: compact ? 18 : 42,
    };
  }, [compact]);

  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      colorA: new THREE.Color(),
      colorBaseNode: new THREE.Color("#b8c2cf"),
      colorAccent: new THREE.Color("#00e5ff"),
      colorEdgeDim: new THREE.Color("#1f2a35"),
      colorEdgeBright: new THREE.Color("#00e5ff"),
      pulsePos: new THREE.Vector3(),
    }),
    []
  );

  const stepScene = useCallback(
    (delta: number, advance: boolean) => {
      const graph = graphRef.current;
      if (!graph) return;
      const { nodes, edges, pulses, positions, colors } = graph;
      const t = elapsedRef.current;

      smoothPointer.current.x = THREE.MathUtils.lerp(smoothPointer.current.x, pointer.x, 0.055);
      smoothPointer.current.y = THREE.MathUtils.lerp(smoothPointer.current.y, pointer.y, 0.055);

      const aspect = size.width / Math.max(1, size.height);
      const cursorX = smoothPointer.current.x * Math.min(5.8, aspect * 3.8);
      const cursorY = smoothPointer.current.y * 3.2;

      if (groupRef.current) {
        groupRef.current.rotation.y = smoothPointer.current.x * 0.22 + Math.sin(t * 0.12) * 0.06;
        groupRef.current.rotation.x = -smoothPointer.current.y * 0.14 + Math.cos(t * 0.1) * 0.04;
      }

      const nodeMesh = nodeMeshRef.current;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = Math.sin(t * n.speed + n.phase) * 0.11;
        const driftY = Math.cos(t * n.speed * 0.8 + n.phase) * 0.14;
        const driftZ = Math.sin(t * n.speed * 0.65 + n.phase * 1.4) * 0.12;

        const dx = n.base.x - cursorX;
        const dy = n.base.y - cursorY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - dist / 2.9);
        const push = influence * influence * 0.42;

        n.pos.set(
          n.base.x + driftX + (dx / (dist + 0.45)) * push,
          n.base.y + driftY + (dy / (dist + 0.45)) * push,
          n.base.z + driftZ + influence * 0.55
        );

        if (nodeMesh) {
          scratch.dummy.position.copy(n.pos);
          scratch.dummy.scale.setScalar(n.radius * (1 + influence * 1.15));
          scratch.dummy.updateMatrix();
          nodeMesh.setMatrixAt(i, scratch.dummy.matrix);

          scratch.colorA
            .copy(scratch.colorBaseNode)
            .lerp(scratch.colorAccent, Math.min(1, 0.18 + influence * 0.88));
          nodeMesh.setColorAt(i, scratch.colorA);
        }
      }

      if (nodeMesh) {
        nodeMesh.instanceMatrix.needsUpdate = true;
        if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
      }

      for (let e = 0; e < edges.length; e++) {
        const edge = edges[e];
        const na = nodes[edge.a];
        const nb = nodes[edge.b];

        const idx = e * 6;
        positions[idx] = na.pos.x;
        positions[idx + 1] = na.pos.y;
        positions[idx + 2] = na.pos.z;
        positions[idx + 3] = nb.pos.x;
        positions[idx + 4] = nb.pos.y;
        positions[idx + 5] = nb.pos.z;

        const midX = (na.pos.x + nb.pos.x) * 0.5;
        const midY = (na.pos.y + nb.pos.y) * 0.5;
        const dist = Math.hypot(midX - cursorX, midY - cursorY);
        const edgeGlow = Math.max(0, 1 - dist / 3.1) * 0.92 + edge.weight * 0.16;

        scratch.colorA
          .copy(scratch.colorEdgeDim)
          .lerp(scratch.colorEdgeBright, Math.min(1, edgeGlow));
        colors[idx] = scratch.colorA.r;
        colors[idx + 1] = scratch.colorA.g;
        colors[idx + 2] = scratch.colorA.b;
        colors[idx + 3] = scratch.colorA.r * 0.85;
        colors[idx + 4] = scratch.colorA.g * 0.85;
        colors[idx + 5] = scratch.colorA.b * 0.85;
      }

      const geo = lineGeoRef.current;
      if (geo) {
        const posAttr = geo.getAttribute("position") as THREE.BufferAttribute | undefined;
        const colAttr = geo.getAttribute("color") as THREE.BufferAttribute | undefined;
        if (posAttr) posAttr.needsUpdate = true;
        if (colAttr) colAttr.needsUpdate = true;
      }

      const pulseMesh = pulseMeshRef.current;
      if (pulseMesh) {
        for (let p = 0; p < pulses.length; p++) {
          const pulse = pulses[p];
          if (advance) {
            pulse.t += delta * pulse.speed;
            if (pulse.t >= 1) {
              pulse.t -= 1;
              pulse.edgeIndex = (pulse.edgeIndex + 7) % edges.length;
            }
          }
          const edge = edges[pulse.edgeIndex];
          scratch.pulsePos.lerpVectors(nodes[edge.a].pos, nodes[edge.b].pos, pulse.t);

          const envelope = Math.sin(pulse.t * Math.PI);
          scratch.dummy.position.copy(scratch.pulsePos);
          scratch.dummy.scale.setScalar(pulse.size * (0.4 + envelope * 1.1));
          scratch.dummy.updateMatrix();
          pulseMesh.setMatrixAt(p, scratch.dummy.matrix);
        }
        pulseMesh.instanceMatrix.needsUpdate = true;
      }
    },
    [pointer, size.width, size.height, scratch]
  );

  useEffect(() => {
    const graph = buildGraph(compact);
    graphRef.current = graph;

    const geo = lineGeoRef.current;
    if (geo) {
      geo.setAttribute("position", new THREE.BufferAttribute(graph.positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(graph.colors, 3));
    }

    stepScene(0, false);
    invalidate();
  }, [compact, stepScene, invalidate]);

  useEffect(() => {
    if (paused) {
      stepScene(0, false);
      invalidate();
    }
  }, [paused, stepScene, invalidate]);

  useFrame((_, rawDelta) => {
    if (paused || !graphRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    elapsedRef.current += delta;
    stepScene(delta, true);
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      <lineSegments>
        <bufferGeometry ref={lineGeoRef} />
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.58}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      <instancedMesh ref={nodeMeshRef} args={[undefined, undefined, counts.nodes]}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={0.92} />
      </instancedMesh>

      <instancedMesh ref={pulseMeshRef} args={[undefined, undefined, counts.pulses]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#00e5ff"
          toneMapped={false}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
