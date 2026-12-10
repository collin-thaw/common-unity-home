import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import homeContent from '../data/home.json';
import type { HomeData, LogosItem } from '../types/content';
import { ComeRotator } from '../components/ComeRotator';
import { LogosModal } from '../components/LogosModal';
import { MyceliumField } from '../components/MyceliumField';
import '../styles/landing.css';

const data = homeContent as HomeData;

const FALLBACK_IMAGES = [
  { img: '/tour/club-day.jpg', pos: '45% 88%' },
  { img: '/tour/garden-day.jpg', pos: '50% 88%' },
  { img: '/tour/corridor.jpg', pos: '50% 88%' },
  { img: '/tour/grounds.jpg', pos: '42% 88%' },
  { img: '/tour/club-night.jpg', pos: '50% 88%' },
  { img: '/tour/creations.jpg', pos: '50% 88%' },
];

export function HomePage() {
  const [selectedLogos, setSelectedLogos] = useState<LogosItem | null>(null);
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [structureOpen, setStructureOpen] = useState(false);

  const logoi = data.logoi || [];
  const phoneDigits = data.comeIn.phone.replace(/\D/g, '').replace(/^1/, '');
  const networkUrl = data.hero.primaryCtaUrl?.trim() || '';
  const networkWing = data.commonFund.networkWing;
  const fundWing = data.commonFund.fundWing;
  const structureModal = data.commonFund.structureModal;

  useEffect(() => {
    document.title = `${data.site.name} — ${data.hero.headline}`;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = '#0a0c18';
    document.body.style.backgroundColor = '#0a0c18';
    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, []);

  useEffect(() => {
    if (!legacyOpen && !structureOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLegacyOpen(false);
        setStructureOpen(false);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [legacyOpen, structureOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="cu-landing">
      {/* 1. HERO — Full-bleed yard.jpg front porch */}
      <section className="cu-hero" id="top">
        <div
          className="cu-photo"
          style={
            {
              '--img': "url('/tour/yard.jpg')",
              '--pos': '55% 60%',
            } as CSSProperties
          }
          aria-hidden="true"
        />
        <div className="cu-hero-wash" aria-hidden="true" />
        <div className="cu-hero-inner">
          <img
            className="cu-hero-mark"
            src="/brand/common-unity-mark.svg"
            alt=""
            width={72}
            height={72}
          />
          <h1 className="cu-hero-title">{data.site.name}</h1>
          <p className="cu-hero-tag">{data.hero.headline}</p>

          <div className="cu-hero-ctas">
            <a
              className="cu-btn sky"
              href={networkUrl || undefined}
              target={networkUrl ? '_blank' : undefined}
              rel={networkUrl ? 'noopener noreferrer' : undefined}
              aria-disabled={!networkUrl || undefined}
              onClick={!networkUrl ? (e) => e.preventDefault() : undefined}
            >
              <span>{data.hero.primaryCtaLabel}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="10" r="3" />
                <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
              </svg>
            </a>
          </div>
        </div>

        <button
          type="button"
          className="cu-scroll-cue"
          aria-label="Scroll to Why We Gather"
          onClick={() => scrollToSection('why')}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </section>

      <main>
        {/* 2. WHY WE GATHER — Full-bleed fire.jpg + Rotating Expandable "Come ___" Logoi Cards */}
        <section className="cu-band cu-why" id="why">
          <div
            className="cu-photo"
            style={
              {
                '--img': "url('/tour/fire.jpg')",
                '--pos': '48% 100%',
              } as CSSProperties
            }
            aria-hidden="true"
          />
          <div className="cu-wash cu-wash-why" aria-hidden="true" />
          <div className="cu-wrap">
            <div className="cu-why-copy">
              <p className="cu-eyebrow">Why We&apos;re Here</p>
              <h2>{data.whyWeGather.heading}</h2>
              <div className="cu-why-prose-group">
                {data.whyWeGather.body
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx} className="cu-why-prose">
                      {paragraph}
                    </p>
                  ))}
              </div>

              <ComeRotator
                logoi={logoi}
                leadWord={data.whyWeGather.leadWord || 'Come'}
                paused={Boolean(selectedLogos) || legacyOpen || structureOpen}
                onSelectLogos={setSelectedLogos}
              />
            </div>
          </div>

          <button
            type="button"
            className="cu-scroll-cue"
            aria-label="Scroll to Six Living Moments"
            onClick={() => scrollToSection('values')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </section>

        {/* CONTINUOUS MYCELIUM + FIREFLIES FIELD */}
        <MyceliumField>
          {/* 3. SIX VALUES — One-screen responsive photo-backed grid */}
          <section className="cu-band cu-values" id="values">
            <div className="cu-wrap">
              <div className="cu-section-head">
                <p className="cu-eyebrow">{data.livingMoments.subtitle}</p>
                <h2>{data.livingMoments.heading}</h2>
                {data.livingMoments.intro && (
                  <p className="cu-lede">{data.livingMoments.intro}</p>
                )}
              </div>

              <ol className="cu-value-grid">
                {data.livingMoments.moments.map((moment, idx) => {
                  const fallback = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
                  const imgUrl = moment.img || fallback.img;
                  const focalPos = moment.pos || fallback.pos;
                  return (
                    <li key={moment.id} className="cu-value">
                      <div
                        className="cu-photo"
                        style={
                          {
                            '--img': `url('${imgUrl}')`,
                            '--pos': focalPos,
                          } as CSSProperties
                        }
                        aria-hidden="true"
                      />
                      <div className="cu-value-text">
                        <span className="cu-value-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3>{moment.title}</h3>
                        <p>{moment.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <button
              type="button"
              className="cu-scroll-cue"
              aria-label="Scroll to Held in Common"
              onClick={() => scrollToSection('fund')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </section>

          {/* 4. TWO HEARTS, HELD IN COMMON — Lantern Hub + Flowing Mycelium + Panoramic Twilight Window */}
          <section className="cu-band cu-ways" id="fund">
            <div className="cu-wrap cu-ways-wrap">
              <div className="cu-section-head cu-ways-head">
                <p className="cu-eyebrow">
                  {data.commonFund.eyebrow || 'Held in Common'}
                </p>
                <h2>{data.commonFund.heading}</h2>
                <p className="cu-lede">{data.commonFund.lead}</p>
              </div>

              {/* Central Glowing Lantern + Branching Mycelium Threads */}
              <div className="cu-hub" aria-hidden="true">
                <div className="cu-hub-lantern">
                  <img
                    src="/brand/common-unity-mark.svg"
                    alt=""
                    width={42}
                    height={42}
                  />
                </div>
                <svg
                  className="cu-hub-threads"
                  viewBox="0 0 800 58"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="cu-branch-sky" x1="50%" y1="0%" x2="18%" y2="100%">
                      <stop offset="0%" stopColor="#ffc65c" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#7cc8ee" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="cu-branch-gold" x1="50%" y1="0%" x2="82%" y2="100%">
                      <stop offset="0%" stopColor="#ffc65c" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#ff9e4a" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M400 2 C400 32, 200 18, 200 52"
                    fill="none"
                    stroke="url(#cu-branch-sky)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M400 2 C400 32, 600 18, 600 52"
                    fill="none"
                    stroke="url(#cu-branch-gold)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="200" cy="53" r="4.5" fill="#7cc8ee" />
                  <circle cx="600" cy="53" r="4.5" fill="#ffc65c" />
                </svg>
              </div>

              {/* Unified Panoramic Twilight Window + Two Frosted Wings */}
              <div className="cu-panoramic">
                <div className="cu-pano-scene" aria-hidden="true">
                  <div className="cu-pano-sky">
                    <svg viewBox="0 0 560 220" preserveAspectRatio="xMidYMid slice">
                      <g
                        stroke="#7cc8ee"
                        strokeOpacity="0.28"
                        strokeWidth="1.1"
                        fill="none"
                        strokeDasharray="2 5"
                        strokeLinecap="round"
                      >
                        <path d="M48 64 L138 110 L236 74 L334 128 L428 62" />
                        <path d="M138 110 L108 176 L236 74 L286 172 L334 128" />
                        <path d="M236 74 L246 28" />
                      </g>
                      <g className="cu-twinkle" fill="#ffc65c">
                        <circle cx="48" cy="64" r="3" />
                        <circle cx="138" cy="110" r="4.5" />
                        <circle cx="236" cy="74" r="3.8" fill="#7cc8ee" />
                        <circle cx="334" cy="128" r="4" />
                        <circle cx="428" cy="62" r="3" />
                        <circle cx="108" cy="176" r="3.2" fill="#7cc8ee" />
                        <circle cx="286" cy="172" r="3.5" />
                        <circle cx="246" cy="28" r="2.8" />
                      </g>
                    </svg>
                    <img
                      className="cu-pano-net-mark"
                      src="/brand/common-network-mark.svg"
                      alt=""
                    />
                  </div>

                  <div
                    className="cu-pano-house"
                    style={
                      {
                        '--img': "url('/tour/garden-night.jpg')",
                        '--pos': '55% 68%',
                      } as CSSProperties
                    }
                  />
                  <div className="cu-pano-blend" />
                </div>

                <div className="cu-pano-wings">
                  {/* Left Wing: The Common Network */}
                  <article className="cu-wing net">
                    <p className="cu-way-tag sky">
                      {networkWing?.tag || 'Community-Stewarded Cooperative'}
                    </p>
                    <h3>{networkWing?.title || 'The Common Network'}</h3>
                    <p>
                      {networkWing?.body ||
                        'The living web of local Lighthouses and gatherings happening right now—guided by one-neighbor, one-voice stewardship and transparent shared care.'}
                    </p>
                    <div className="cu-way-actions">
                      <a
                        className="cu-btn sky small"
                        href={networkUrl || undefined}
                        target={networkUrl ? '_blank' : undefined}
                        rel={networkUrl ? 'noopener noreferrer' : undefined}
                        aria-disabled={!networkUrl || undefined}
                        onClick={!networkUrl ? (e) => e.preventDefault() : undefined}
                      >
                        <span>
                          {networkWing?.ctaLabel || data.hero.primaryCtaLabel}
                        </span>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="10" r="3" />
                          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                        </svg>
                      </a>
                    </div>
                  </article>

                  {/* Right Wing: The Common Fund */}
                  <article className="cu-wing fund">
                    <p className="cu-way-tag lantern">
                      {fundWing?.tag || 'Living Commons & Open Doors'}
                    </p>
                    <h3>{fundWing?.title || 'The Common Fund'}</h3>
                    <p>
                      {fundWing?.body ||
                        'The shared charitable basket keeping doors open—funding free seats, community gardens, shared tools, and homes & open land held in enduring stewardship as Living Commons.'}
                    </p>
                    <div className="cu-way-actions">
                      <Link
                        className="cu-btn primary small"
                        to={data.commonFund.tourLinkPath}
                      >
                        <span>
                          {fundWing?.ctaLabel || data.commonFund.tourLinkLabel}
                        </span>
                      </Link>
                    </div>
                  </article>
                </div>
              </div>

              {/* Quiet Enduring Stewardship Brief Trigger */}
              {structureModal && (
                <button
                  type="button"
                  className="cu-structure-btn"
                  aria-haspopup="dialog"
                  onClick={() => setStructureOpen(true)}
                >
                  <span className="cu-legacy-glow" aria-hidden="true" />
                  <span>
                    {data.commonFund.structurePrompt ||
                      "How we're structured — our enduring stewardship model"}
                  </span>
                  <svg
                    className="cu-legacy-chev"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              )}
            </div>
          </section>
        </MyceliumField>

        {/* 5. COME IN — Full-bleed yard.jpg + Frosted Card + Leave a Light On + Chalkboard Whisper */}
        <section className="cu-band cu-come" id="come">
          <div
            className="cu-photo"
            style={
              {
                '--img': "url('/tour/yard.jpg')",
                '--pos': '62% 55%',
              } as CSSProperties
            }
            aria-hidden="true"
          />
          <div className="cu-wash cu-wash-come" aria-hidden="true" />

          <div className="cu-wrap narrow">
            <div className="cu-come-card">
              <img
                className="cu-come-mark"
                src="/brand/common-unity-mark.svg"
                alt=""
                width={56}
                height={56}
              />
              <h2>{data.comeIn.heading}</h2>
              <p className="cu-lede">{data.comeIn.body}</p>
              {data.comeIn.name && (
                <p className="cu-come-who">{data.comeIn.name}</p>
              )}

              <div className="cu-come-ctas">
                <a
                  className="cu-btn primary"
                  href={`mailto:${data.comeIn.email}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
                  </svg>
                  <span>{data.comeIn.email}</span>
                </a>

                <a className="cu-btn ghost" href={`sms:+1${phoneDigits}`}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 12.5a7.5 7.5 0 0 1-11.2 6.5L4 20l1.1-4.3A7.5 7.5 0 1 1 20 12.5z" />
                  </svg>
                  <span>{data.comeIn.phone}</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              className="cu-legacy-btn"
              aria-haspopup="dialog"
              onClick={() => setLegacyOpen(true)}
            >
              <span className="cu-legacy-glow" aria-hidden="true" />
              <span>{data.commonFund.legacyPrompt}</span>
              <svg
                className="cu-legacy-chev"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <footer className="cu-come-foot">
            <p className="cu-whisper">{data.footer.whisper}</p>
            <div className="cu-foot-row">
              <img
                className="cu-foot-logo"
                src="/brand/common-unity-horizontal-dark.svg"
                alt="Common Unity"
              />
              <nav aria-label="Common Unity">
                <a
                  href={networkUrl || undefined}
                  target={networkUrl ? '_blank' : undefined}
                  rel={networkUrl ? 'noopener noreferrer' : undefined}
                  aria-disabled={!networkUrl || undefined}
                  onClick={!networkUrl ? (e) => e.preventDefault() : undefined}
                >
                  Common Network
                </a>
                <Link to={data.commonFund.tourLinkPath}>Lighthouse Tour</Link>
              </nav>
            </div>
          </footer>
        </section>
      </main>

      {/* Expandable Logoi Gathering Carousel Modal */}
      <LogosModal
        logos={selectedLogos}
        allLogoi={logoi}
        networkUrl={data.hero.primaryCtaUrl}
        onClose={() => setSelectedLogos(null)}
      />

      {/* Enduring Stewardship Structure Modal */}
      {structureOpen && structureModal && (
        <div className="cu-lcard">
          <div
            className="cu-lcard-back"
            onClick={() => setStructureOpen(false)}
          />
          <div
            className="cu-lcard-panel cu-lmodal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cu-structure-heading"
          >
            <button
              type="button"
              className="cu-lcard-x"
              onClick={() => setStructureOpen(false)}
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

            <span className="cu-legacy-glow" aria-hidden="true" />
            <div className="cu-lmodal-prose">
              <h3 id="cu-structure-heading">{structureModal.heading}</h3>
              {structureModal.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Leave a Light On Modal */}
      {legacyOpen && (
        <div className="cu-lcard">
          <div
            className="cu-lcard-back"
            onClick={() => setLegacyOpen(false)}
          />
          <div
            className="cu-lcard-panel cu-lmodal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cu-legacy-heading"
          >
            <button
              type="button"
              className="cu-lcard-x"
              onClick={() => setLegacyOpen(false)}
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

            <span className="cu-legacy-glow" aria-hidden="true" />
            <div className="cu-lmodal-prose">
              <h3 id="cu-legacy-heading">
                {data.commonFund.legacyModal.heading}
              </h3>
              {data.commonFund.legacyModal.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
