import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LogosItem } from '../types/content';
import { getGatherArtSvg } from '../data/gatherArt';

interface LogosModalProps {
  logos: LogosItem | null;
  allLogoi: LogosItem[];
  networkUrl: string;
  onClose: () => void;
}

export function LogosModal({
  logos,
  allLogoi,
  networkUrl,
  onClose,
}: LogosModalProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  useEffect(() => {
    if (!logos) return;
    setActiveDot(0);
    if (trackRef.current) trackRef.current.scrollLeft = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [logos, onClose]);

  if (!logos) return null;

  const gatherings = logos.gatherings || [];

  const getStep = () => {
    const track = trackRef.current;
    if (!track) return 320;
    const first = track.querySelector('.cu-gcard');
    return first ? first.getBoundingClientRect().width + 14 : 320;
  };

  const scrollByDir = (dir: number) => {
    trackRef.current?.scrollBy({ left: getStep() * dir, behavior: 'smooth' });
  };

  const scrollToIdx = (idx: number) => {
    trackRef.current?.scrollTo({ left: getStep() * idx, behavior: 'smooth' });
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.round(track.scrollLeft / getStep());
    setActiveDot(Math.max(0, Math.min(gatherings.length - 1, idx)));
  };

  return (
    <div
      className="cu-lcard"
      style={{ '--c': logos.color || '#ffc65c' } as CSSProperties}
    >
      <div className="cu-lcard-back" onClick={onClose} />
      <div
        className="cu-lcard-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cu-lcard-title"
      >
        <button
          type="button"
          className="cu-lcard-x"
          onClick={onClose}
          aria-label="Close"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <h3 id="cu-lcard-title">{logos.name}</h3>
        <p className="cu-lcard-blurb">{logos.blurb}</p>

        {gatherings.length > 0 && (
          <div className="cu-lcard-car">
            <div
              ref={trackRef}
              className="cu-lcard-track"
              tabIndex={0}
              aria-label={`${logos.name} gatherings`}
              onScroll={handleTrackScroll}
            >
              {gatherings.map((g, i) => {
                const companions = (g.with || [])
                  .map((id) => allLogoi.find((item) => item.id === id))
                  .filter((item): item is LogosItem => Boolean(item));
                return (
                  <article
                    key={`${logos.id}-${g.title}`}
                    className="cu-gcard"
                    aria-label={`${i + 1} of ${gatherings.length}`}
                  >
                    <div
                      className="cu-gart"
                      dangerouslySetInnerHTML={{
                        __html: getGatherArtSvg(g.art || 'lantern'),
                      }}
                    />
                    <h4>{g.title}</h4>
                    {g.line && <p>{g.line}</p>}
                    {companions.length > 0 && (
                      <div className="cu-gwith-row">
                        {companions.map((w) => (
                          <span
                            key={w.id}
                            className="cu-gwith"
                            style={{ '--w': w.color } as CSSProperties}
                          >
                            <i />
                            With {w.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="cu-lcard-nav">
              <button
                type="button"
                className="cu-lcard-arrow"
                aria-label="Previous gathering"
                onClick={() => scrollByDir(-1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>

              <div className="cu-lcard-dots">
                {gatherings.map((g, i) => (
                  <button
                    key={`${logos.id}-dot-${g.title}`}
                    type="button"
                    className={i === activeDot ? 'on' : ''}
                    aria-label={`View ${g.title}`}
                    onClick={() => scrollToIdx(i)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="cu-lcard-arrow"
                aria-label="Next gathering"
                onClick={() => scrollByDir(1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        )}

        <a
          className="cu-lcard-link"
          href={networkUrl.trim() || undefined}
          target={networkUrl.trim() ? '_blank' : undefined}
          rel={networkUrl.trim() ? 'noopener noreferrer' : undefined}
          aria-disabled={!networkUrl.trim() || undefined}
          onClick={!networkUrl.trim() ? (e) => e.preventDefault() : undefined}
        >
          See Places Like This on the Common Network
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </div>
  );
}
