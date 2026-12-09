import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LogosItem } from '../types/content';

interface ComeRotatorProps {
  logoi: LogosItem[];
  leadWord?: string;
  paused?: boolean;
  onSelectLogos: (logos: LogosItem) => void;
}

interface RotItem {
  text: string;
  logos: LogosItem;
}

export function ComeRotator({
  logoi,
  leadWord = 'Come',
  paused = false,
  onSelectLogos,
}: ComeRotatorProps) {
  const items = useMemo<RotItem[]>(() => {
    const lists = logoi.map((l) =>
      (l.phrases || [])
        .map((p) => p.trim())
        .filter(Boolean)
        .map((text) => ({ text, logos: l })),
    );
    const interleaved: RotItem[] = [];
    for (let r = 0; lists.some((list) => list[r]); r++) {
      lists.forEach((list) => {
        if (list[r]) interleaved.push(list[r]);
      });
    }
    return interleaved;
  }, [logoi]);

  const [index, setIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setVisible(entry.isIntersecting));
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const prefersStill =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersStill) return;

    const timer = window.setInterval(() => {
      if (visible && !hovered && !paused && !document.hidden) {
        setIndex((curr) => {
          setPrevIndex(curr);
          return (curr + 1) % items.length;
        });
      }
    }, 3200);

    return () => window.clearInterval(timer);
  }, [items.length, visible, hovered, paused]);

  if (!items.length) return null;

  const active = items[index] || items[0];

  return (
    <div
      ref={containerRef}
      className="cu-pull-invite"
      style={{ '--lc': active.logos.color || '#ffc65c' } as CSSProperties}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <button
        type="button"
        className="cu-rot-btn"
        aria-haspopup="dialog"
        aria-label={`${leadWord} ${active.text} Explore ${active.logos.name} gatherings.`}
        onClick={() => onSelectLogos(active.logos)}
      >
        {items.map((item, i) => {
          const isOn = i === index;
          const isOut = i === prevIndex && i !== index;
          return (
            <span
              key={`${item.logos.id}-${i}`}
              className={`cu-rot-card${isOn ? ' on' : ''}${isOut ? ' out' : ''}`}
              data-lead={leadWord}
              style={{ '--c': item.logos.color || '#ffc65c' } as CSSProperties}
            >
              <em className="cu-rot-phrase">{item.text}</em>
              <small className="cu-rot-chip">
                <i />
                {item.logos.name}
                <b aria-hidden="true">+</b>
              </small>
            </span>
          );
        })}
      </button>
    </div>
  );
}
