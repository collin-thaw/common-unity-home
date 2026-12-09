import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import homeContent from '../data/home.json';
import type { HomeData, LogosItem } from '../types/content';
import { Header } from '../components/Header';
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

  const logoi = data.logoi || [];
  const phoneDigits = data.comeIn.phone.replace(/\D/g, '').replace(/^1/, '');

  useEffect(() => {
    document.title = `${data.site.name} — ${data.hero.headline}`;
  }, []);

  useEffect(() => {
    if (!legacyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegacyOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [legacyOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="cu-landing">
      <Header floating />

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
          <p className="cu-hero-sub">{data.hero.subhead}</p>

          <div className="cu-hero-ctas">
            <a
              className="cu-btn sky"
              href={data.hero.primaryCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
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

            <Link className="cu-btn primary" to={data.commonFund.tourLinkPath}>
              <span>{data.hero.tourCtaLabel || 'Take the Tour'}</span>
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
            </Link>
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
        {/* 2. WHY WE GATHER — Full-bleed fire.jpg + Lighthouses + Rotating Expandable "Come ___" Logoi Cards */}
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
              <p className="cu-eyebrow">Why We Gather</p>
              <h2>{data.whyWeGather.heading}</h2>
              <p className="cu-why-prose">{data.whyWeGather.body}</p>
              <p className="cu-why-lighthouse">
                {data.whyWeGather.lighthousePrefix}{' '}
                <strong>{data.whyWeGather.lighthouseTerm}</strong>
                {data.whyWeGather.lighthouseSuffix}
              </p>

              <ComeRotator
                logoi={logoi}
                leadWord={data.whyWeGather.leadWord || 'Come'}
                paused={Boolean(selectedLogos) || legacyOpen}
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
          {/* 3. SIX LIVING MOMENTS — Photo-backed 3x2 grid */}
          <section className="cu-band cu-values" id="values">
            <div className="cu-wrap">
              <div className="cu-section-head">
                <p className="cu-eyebrow">{data.livingMoments.subtitle}</p>
                <h2>{data.livingMoments.heading}</h2>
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

              <p className="cu-values-closing">
                {data.livingMoments.closingPrefix}{' '}
                <span>{data.livingMoments.closingHighlight}</span>
              </p>
            </div>
          </section>

          {/* 4. THE COMMON FUND & SHARED NEIGHBORHOOD SANCTUARY */}
          <section className="cu-band cu-ways" id="fund">
            <div className="cu-wrap">
              <div className="cu-section-head">
                <p className="cu-eyebrow">Held in Common</p>
                <h2>{data.commonFund.heading}</h2>
                <p className="cu-lede">{data.commonFund.lead}</p>
              </div>

              <div className="cu-way-grid">
                {/* Left Card: The Common Fund + Constellation Sky */}
                <article className="cu-way net">
                  <div className="cu-net-sky" aria-hidden="true">
                    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
                      <g
                        stroke="#ffc65c"
                        strokeOpacity="0.24"
                        strokeWidth="1.2"
                        fill="none"
                        strokeDasharray="2 6"
                        strokeLinecap="round"
                      >
                        <path d="M40 70L120 120L200 150L290 100L360 60" />
                        <path d="M120 120L90 230L200 150L310 240" />
                        <path d="M290 100L310 240" />
                        <path d="M200 150L210 40" />
                      </g>
                      <g className="cu-twinkle" fill="#ffc65c">
                        <circle cx="40" cy="70" r="3.5" />
                        <circle cx="120" cy="120" r="4.5" />
                        <circle cx="290" cy="100" r="4" />
                        <circle cx="360" cy="60" r="3" />
                        <circle cx="90" cy="230" r="3.5" />
                        <circle cx="310" cy="240" r="4" />
                        <circle cx="210" cy="40" r="3" />
                      </g>
                    </svg>
                    <img
                      className="cu-net-mark"
                      src="/brand/common-network-mark.svg"
                      alt=""
                    />
                  </div>

                  <div className="cu-way-body">
                    <p className="cu-way-tag sky">The Living Basket</p>
                    <h3>{data.commonFund.heading}</h3>
                    <p>{data.commonFund.body}</p>
                    <ul className="cu-fund-pillars">
                      {data.commonFund.pillars.map((pillar) => (
                        <li key={pillar}>{pillar}</li>
                      ))}
                    </ul>
                    <div className="cu-way-actions">
                      <a
                        className="cu-btn sky small"
                        href={data.hero.primaryCtaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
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
                </article>

                {/* Right Card: A Shared Neighborhood Sanctuary + garden-night.jpg */}
                <article className="cu-way house">
                  <div
                    className="cu-photo"
                    style={
                      {
                        '--img': "url('/tour/garden-night.jpg')",
                        '--pos': '55% 75%',
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  />
                  <div className="cu-way-body">
                    <p className="cu-way-tag lantern">
                      {data.commonFund.sanctuaryTag || 'Light Houses & Commons'}
                    </p>
                    <h3>
                      {data.commonFund.sanctuaryHeading ||
                        'A Shared Neighborhood Sanctuary'}
                    </h3>
                    <p>
                      {data.commonFund.sanctuaryBody ||
                        'A Light House is a home in town held in enduring stewardship for the whole neighborhood: a café, a creative studio, a garden, a shared kitchen, and a fire where every room invites you in.'}
                    </p>
                    <div className="cu-way-actions">
                      <Link
                        className="cu-btn primary small"
                        to={data.commonFund.tourLinkPath}
                      >
                        <span>{data.commonFund.tourLinkLabel}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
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
              <p className="cu-come-who">{data.comeIn.name}</p>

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
                <Link to={data.commonFund.tourLinkPath}>Light House Tour</Link>
                <a
                  href={data.hero.primaryCtaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Common Network
                </a>
                <Link to="/studio/">{data.footer.studioLinkLabel}</Link>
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
