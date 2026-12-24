"use client";

export function NeuralFallback() {
  const nodes = [
    { x: 140, y: 240, r: 3.2, accent: false },
    { x: 140, y: 360, r: 2.6, accent: false },
    { x: 140, y: 480, r: 3.0, accent: true },
    { x: 340, y: 180, r: 2.8, accent: false },
    { x: 340, y: 300, r: 4.0, accent: true },
    { x: 340, y: 420, r: 2.8, accent: false },
    { x: 340, y: 540, r: 2.6, accent: false },
    { x: 560, y: 210, r: 3.4, accent: true },
    { x: 560, y: 340, r: 4.4, accent: true },
    { x: 560, y: 470, r: 3.0, accent: false },
    { x: 780, y: 170, r: 2.6, accent: false },
    { x: 780, y: 290, r: 3.8, accent: true },
    { x: 780, y: 410, r: 3.2, accent: false },
    { x: 780, y: 530, r: 2.8, accent: false },
    { x: 980, y: 250, r: 3.2, accent: false },
    { x: 980, y: 370, r: 4.2, accent: true },
    { x: 980, y: 490, r: 2.8, accent: false },
    { x: 1160, y: 310, r: 3.2, accent: true },
    { x: 1160, y: 430, r: 2.8, accent: false },
  ];

  const edges: Array<[number, number, boolean]> = [
    [0, 3, false], [0, 4, true], [1, 4, true], [1, 5, false], [2, 5, true], [2, 6, false],
    [3, 7, true], [3, 8, false], [4, 7, true], [4, 8, true], [4, 9, false], [5, 8, true],
    [5, 9, false], [6, 9, false], [7, 10, false], [7, 11, true], [8, 11, true], [8, 12, true],
    [9, 12, false], [9, 13, false], [10, 14, false], [11, 14, true], [11, 15, true],
    [12, 15, true], [12, 16, false], [13, 16, false], [14, 17, false], [15, 17, true],
    [15, 18, true], [16, 18, false],
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="cyan-aura absolute inset-0" />
      <svg
        viewBox="0 0 1300 720"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="fallback-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {edges.map(([a, b, isAccent], i) => (
          <line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke={isAccent ? "#00e5ff" : "#f2f2f0"}
            strokeOpacity={isAccent ? 0.24 : 0.08}
            strokeWidth={isAccent ? 1.05 : 0.75}
          />
        ))}
        {nodes.map((node, i) => (
          <g key={i}>
            {node.accent && (
              <circle cx={node.x} cy={node.y} r={node.r * 5.2} fill="url(#fallback-glow)" />
            )}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r}
              fill={node.accent ? "#00e5ff" : "#d4d8df"}
              fillOpacity={node.accent ? 0.85 : 0.45}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
