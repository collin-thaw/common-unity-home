import { useMemo } from 'react';
import type { TourRoom } from '../types/content';

interface Props {
  room: TourRoom;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function MycelialNetworkCanvas({ room }: Props) {
  const { hairs, links, nodes } = useMemo(() => {
    const W = 1600;
    const H = 900;
    const rand = seededRandom(7);

    const mappedNodes = room.spots
      .filter((s) => s.kind === 'lighthouse' || s.kind === 'harbor')
      .map((s) => ({
        ...s,
        px: (s.x / 100) * W,
        py: (s.y / 100) * H,
      }));

    const linkSet = new Set<string>();
    const linkList: Array<{ d: string; harborLink: boolean; dur: string; begin: string }> = [];

    const addLink = (
      a: (typeof mappedNodes)[number],
      b: (typeof mappedNodes)[number],
    ) => {
      const key = [a.id, b.id].sort().join('|');
      if (linkSet.has(key) || a.id === b.id) return;
      linkSet.add(key);

      const mx = (a.px + b.px) / 2;
      const my = (a.py + b.py) / 2;
      const dx = b.px - a.px;
      const dy = b.py - a.py;
      const n = (rand() - 0.5) * 0.5;
      const d = `M${a.px.toFixed(1)} ${a.py.toFixed(1)} Q${(mx - dy * n).toFixed(1)} ${(my + dx * n).toFixed(1)} ${b.px.toFixed(1)} ${b.py.toFixed(1)}`;
      linkList.push({
        d,
        harborLink: a.kind !== b.kind,
        dur: `${(5 + rand() * 5).toFixed(1)}s`,
        begin: `${(rand() * 4).toFixed(1)}s`,
      });
    };

    mappedNodes.forEach((a) => {
      mappedNodes
        .filter((b) => b.id !== a.id)
        .sort(
          (p, q) =>
            Math.hypot(p.px - a.px, p.py - a.py) - Math.hypot(q.px - a.px, q.py - a.py),
        )
        .slice(0, 2)
        .forEach((b) => addLink(a, b));

      if (a.kind === 'lighthouse') {
        const nearestHarbor = mappedNodes
          .filter((b) => b.kind === 'harbor')
          .sort(
            (p, q) =>
              Math.hypot(p.px - a.px, p.py - a.py) - Math.hypot(q.px - a.px, q.py - a.py),
          )[0];
        if (nearestHarbor) addLink(a, nearestHarbor);
      }
    });

    const hairPaths: string[] = [];
    for (let i = 0; i < 70; i++) {
      let x = rand() * W;
      let y = rand() * H;
      let angle = rand() * Math.PI * 2;
      let d = `M${x.toFixed(0)} ${y.toFixed(0)}`;
      const steps = 6 + Math.floor(rand() * 10);
      for (let k = 0; k < steps; k++) {
        angle += (rand() - 0.5) * 0.9;
        x += Math.cos(angle) * 22;
        y += Math.sin(angle) * 22;
        d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
      }
      hairPaths.push(d);
    }

    return { hairs: hairPaths, links: linkList, nodes: mappedNodes };
  }, [room]);

  return (
    <svg
      className="h-full w-full object-cover"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="cu-net-bg" cx="45%" cy="50%" r="75%">
          <stop offset="0" stopColor="#232a52" />
          <stop offset="0.6" stopColor="#141935" />
          <stop offset="1" stopColor="#0b0e20" />
        </radialGradient>
        <radialGradient id="cu-net-lh">
          <stop offset="0" stopColor="#E8A849" stopOpacity="0.4" />
          <stop offset="1" stopColor="#E8A849" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cu-net-hb">
          <stop offset="0" stopColor="#8FD19E" stopOpacity="0.32" />
          <stop offset="1" stopColor="#8FD19E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#cu-net-bg)" />

      <g fill="none" stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="1.2" strokeLinecap="round">
        {hairs.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {nodes.map((n) => (
        <circle
          key={`glow-${n.id}`}
          cx={n.px}
          cy={n.py}
          r={n.kind === 'lighthouse' ? 120 : 150}
          fill={n.kind === 'lighthouse' ? 'url(#cu-net-lh)' : 'url(#cu-net-hb)'}
        />
      ))}

      <g fill="none" strokeWidth="2.2" strokeLinecap="round">
        {links.map((l, i) => (
          <path
            key={`link-${i}`}
            d={l.d}
            stroke={l.harborLink ? '#8FD19E' : '#E8A849'}
            strokeOpacity={l.harborLink ? 0.52 : 0.6}
          />
        ))}
      </g>

      <g>
        {links.map((l, i) => (
          <circle
            key={`pulse-${i}`}
            r="3.2"
            fill={l.harborLink ? '#b9f0c4' : '#ffe3a8'}
            opacity="0.9"
          >
            <animateMotion dur={l.dur} repeatCount="indefinite" begin={l.begin} path={l.d} />
          </circle>
        ))}
      </g>
    </svg>
  );
}
