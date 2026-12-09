import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

interface MyceliumFieldProps {
  children: ReactNode;
}

export function MyceliumField({ children }: MyceliumFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const lastWidthRef = useRef<number>(0);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const field = fieldRef.current;
    const art = artRef.current;
    if (!field || !art) return;

    const buildField = () => {
      const W = field.clientWidth;
      const H = field.clientHeight;
      if (W <= 0 || H <= 0) return;

      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const n = Math.round(Math.min(76, Math.max(28, (W * H) / 34000)));
      const pts: Array<{ x: number; y: number; mid: boolean }> = [];

      for (let i = 0; i < n; i++) {
        const edge = rnd() < 0.62;
        const x = edge
          ? (rnd() < 0.5 ? 0.01 + rnd() * 0.2 : 0.79 + rnd() * 0.2) * W
          : (0.2 + rnd() * 0.6) * W;
        pts.push({ x, y: ((i + rnd()) / n) * H, mid: !edge });
      }

      const colors = ['#ffc65c', '#8fd19e', '#ffc65c', '#8fd19e', '#7cc8ee'];
      let paths = '';
      let nodes = '';

      pts.forEach((p, i) => {
        const near = pts
          .map((q, j) => ({ j, d: Math.hypot(q.x - p.x, q.y - p.y) }))
          .filter((o) => o.j > i && o.d < Math.max(200, W * 0.24))
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);

        near.forEach((o, k) => {
          const q = pts[o.j];
          const mx = (p.x + q.x) / 2 + (rnd() - 0.5) * 60;
          const my = (p.y + q.y) / 2 + (rnd() - 0.5) * 60;
          const len = Math.round(o.d * 1.25);
          const delay = ((p.y / H) * 5 + rnd()).toFixed(2);
          const quiet = p.mid || pts[o.j].mid;
          const op = quiet ? 0.08 + rnd() * 0.08 : 0.2 + rnd() * 0.18;
          const dash = rnd() < 0.15 ? ' class="dot"' : '';
          paths += `<path${dash} d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" stroke="${colors[(i + k) % colors.length]}" stroke-opacity="${op.toFixed(2)}" stroke-width="${(0.8 + rnd() * 1.1).toFixed(1)}" style="--len:${len};--delay:${delay}s;--dur:${(4 + rnd() * 4).toFixed(1)}s"/>`;
        });

        const r = p.mid ? 1.2 + rnd() * 1.4 : 1.8 + rnd() * 2.6;
        const c = colors[i % colors.length];
        if (!p.mid && rnd() < 0.3) {
          nodes += `<circle class="node halo" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * 4).toFixed(1)}" style="--c:${c};--delay:${((p.y / H) * 5).toFixed(2)}s"/>`;
        }
        nodes += `<circle class="node" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}" style="--c:${c};--delay:${((p.y / H) * 5).toFixed(2)}s"/>`;
      });

      let flies = '';
      for (let i = 0; i < Math.round(n * 0.7); i++) {
        flies += `<i class="cu-firefly" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--t:${(10 + rnd() * 12).toFixed(1)}s;--d:${(-rnd() * 20).toFixed(1)}s;--dx:${((rnd() - 0.5) * 90).toFixed(0)}px;--dy:${(-20 - rnd() * 60).toFixed(0)}px"></i>`;
      }

      art.innerHTML = `<svg class="cu-myc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${paths}${nodes}</svg>${flies}`;
    };

    const maybeBuild = () => {
      if (Math.abs(field.clientWidth - lastWidthRef.current) > 40) {
        lastWidthRef.current = field.clientWidth;
        buildField();
      }
    };

    const raf = requestAnimationFrame(maybeBuild);
    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(maybeBuild, 240);
    };
    window.addEventListener('resize', onResize);

    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setLit(true);
              observer?.disconnect();
            }
          });
        },
        { threshold: 0.02 },
      );
      observer.observe(field);
    } else {
      setLit(true);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, []);

  return (
    <div ref={fieldRef} className={`cu-field${lit ? ' lit' : ''}`}>
      <div ref={artRef} className="cu-field-art" aria-hidden="true" />
      {children}
    </div>
  );
}
