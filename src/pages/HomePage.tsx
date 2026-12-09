import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Flame,
  Heart,
  Home,
  Mail,
  Phone,
  Sparkles,
  Sprout,
  Sun,
  Users,
  X,
} from 'lucide-react';
import homeContent from '../data/home.json';
import type { HomeData } from '../types/content';
import { Header } from '../components/Header';

const data = homeContent as HomeData;

const MOMENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  family: Home,
  neighbors: Users,
  rooted: Sprout,
  heart: Heart,
  fun: Sun,
  flourish: Sparkles,
};

export function HomePage() {
  const [legacyOpen, setLegacyOpen] = useState(false);

  return (
    <div className="theme-surface min-h-screen bg-daylight-bg text-daylight-ink dark:bg-hearthlight-bg dark:text-hearthlight-ink">
      <Header />

      <main className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* 1. The Front Porch (Hero) */}
        <section className="py-20 sm:py-28">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-daylight-stone bg-daylight-surface px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-daylight-pine dark:border-hearthlight-border dark:bg-hearthlight-surface dark:text-hearthlight-amber">
              <Flame className="h-3.5 w-3.5" />
              <span>{data.hero.eyebrow}</span>
            </p>
            <h1 className="font-serif text-5xl font-medium leading-[1.08] tracking-tight text-daylight-ink dark:text-hearthlight-ink sm:text-6xl">
              {data.hero.headline}
            </h1>
            <p className="mt-7 text-lg leading-relaxed text-daylight-muted dark:text-hearthlight-muted sm:text-xl sm:leading-relaxed">
              {data.hero.subhead}
            </p>
            <div className="mt-10">
              <a
                href={data.hero.primaryCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-daylight-pine px-7 py-3.5 text-base font-semibold text-daylight-bg shadow-sm transition duration-200 hover:translate-y-[-1px] hover:bg-daylight-ink dark:bg-hearthlight-amber dark:text-hearthlight-bg dark:hover:bg-[#f0b965]"
              >
                <Compass className="h-5 w-5" />
                <span>{data.hero.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        <div className="h-px w-full bg-daylight-stone/90 dark:bg-hearthlight-border/90" />

        {/* 2. Why We Gather */}
        <section className="py-16 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-daylight-ink dark:text-hearthlight-ink sm:text-4xl">
              {data.whyWeGather.heading}
            </h2>
            <p className="text-lg leading-relaxed text-daylight-muted dark:text-hearthlight-muted">
              {data.whyWeGather.body}
            </p>
            <p className="rounded-2xl border border-daylight-stone bg-daylight-surface/80 px-6 py-5 font-serif text-lg leading-relaxed text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-surface/90 dark:text-hearthlight-ink sm:text-xl">
              {data.whyWeGather.lighthousePrefix}{' '}
              <strong className="font-semibold text-daylight-pine dark:text-hearthlight-amber">
                {data.whyWeGather.lighthouseTerm}
              </strong>
              {data.whyWeGather.lighthouseSuffix}
            </p>
          </div>
        </section>

        <div className="h-px w-full bg-daylight-stone/90 dark:bg-hearthlight-border/90" />

        {/* 3. What You Feel When You Walk In (The Six Living Moments) */}
        <section className="py-16 sm:py-20">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-daylight-pine dark:text-hearthlight-amber">
              {data.livingMoments.subtitle}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-daylight-ink dark:text-hearthlight-ink sm:text-4xl">
              {data.livingMoments.heading}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.livingMoments.moments.map((moment) => {
              const Icon = MOMENT_ICONS[moment.id] || Sparkles;
              return (
                <article
                  key={moment.id}
                  className="theme-surface rounded-2xl border border-daylight-stone bg-daylight-card/90 p-6 shadow-sm dark:border-hearthlight-border dark:bg-hearthlight-card/90"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-daylight-surface text-daylight-pine dark:bg-hearthlight-surface dark:text-hearthlight-amber">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-daylight-ink dark:text-hearthlight-ink">
                    {moment.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-daylight-muted dark:text-hearthlight-muted">
                    {moment.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-10 font-serif text-xl text-daylight-ink dark:text-hearthlight-ink sm:text-2xl">
            {data.livingMoments.closingPrefix}{' '}
            <strong className="font-semibold text-daylight-pine dark:text-hearthlight-amber">
              {data.livingMoments.closingHighlight}
            </strong>
          </p>
        </section>

        <div className="h-px w-full bg-daylight-stone/90 dark:bg-hearthlight-border/90" />

        {/* 4. The Common Fund */}
        <section className="py-16 sm:py-20">
          <div className="theme-surface rounded-3xl border border-daylight-stone bg-daylight-surface/75 p-7 sm:p-10 dark:border-hearthlight-border dark:bg-hearthlight-surface/85">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-daylight-ink dark:text-hearthlight-ink sm:text-4xl">
              {data.commonFund.heading}
            </h2>
            <p className="mt-3 font-serif text-lg text-daylight-pine dark:text-hearthlight-amber sm:text-xl">
              {data.commonFund.lead}
            </p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-daylight-muted dark:text-hearthlight-muted sm:text-lg">
              {data.commonFund.body}
            </p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {data.commonFund.pillars.map((pillar) => (
                <li
                  key={pillar}
                  className="theme-surface rounded-xl border border-daylight-stone/80 bg-daylight-card/85 px-4 py-3.5 text-sm font-medium text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-card/85 dark:text-hearthlight-ink"
                >
                  {pillar}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 border-t border-daylight-stone/80 pt-7 dark:border-hearthlight-border sm:flex-row sm:items-center sm:justify-between">
              <Link
                to={`${data.commonFund.tourLinkPath}?in`}
                className="group inline-flex items-center gap-2 font-serif text-lg font-medium text-daylight-pine transition hover:underline dark:text-hearthlight-amber"
              >
                <span>{data.commonFund.tourLinkLabel}</span>
              </Link>

              <button
                type="button"
                onClick={() => setLegacyOpen(true)}
                className="inline-flex items-center gap-1.5 text-left text-sm font-medium text-daylight-muted underline decoration-daylight-stone underline-offset-4 transition hover:text-daylight-ink dark:text-hearthlight-muted dark:decoration-hearthlight-border dark:hover:text-hearthlight-amber"
              >
                <Flame className="h-4 w-4 text-daylight-amber dark:text-hearthlight-amber" />
                <span>{data.commonFund.legacyPrompt}</span>
              </button>
            </div>
          </div>
        </section>

        <div className="h-px w-full bg-daylight-stone/90 dark:bg-hearthlight-border/90" />

        {/* 5. Come In (Personal Note) */}
        <section className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-daylight-ink dark:text-hearthlight-ink sm:text-4xl">
              {data.comeIn.heading}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-daylight-muted dark:text-hearthlight-muted">
              {data.comeIn.body}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-base font-medium text-daylight-ink dark:text-hearthlight-ink">
              <span className="font-serif text-lg font-semibold">{data.comeIn.name}</span>
              <a
                href={`mailto:${data.comeIn.email}`}
                className="inline-flex items-center gap-2 text-daylight-pine hover:underline dark:text-hearthlight-amber"
              >
                <Mail className="h-4 w-4" />
                <span>{data.comeIn.email}</span>
              </a>
              <a
                href={`tel:${data.comeIn.phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 text-daylight-pine hover:underline dark:text-hearthlight-amber"
              >
                <Phone className="h-4 w-4" />
                <span>{data.comeIn.phone}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Chalkboard Whisper Footer */}
      <footer className="theme-surface border-t border-daylight-stone/90 bg-daylight-surface/60 dark:border-hearthlight-border dark:bg-hearthlight-surface/60">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <p className="font-serif text-sm italic tracking-wide text-daylight-muted dark:text-hearthlight-muted">
            {data.footer.whisper}
          </p>
          <Link
            to="/studio/"
            className="text-xs font-medium text-daylight-muted/80 transition hover:text-daylight-pine dark:text-hearthlight-muted/80 dark:hover:text-hearthlight-amber"
          >
            {data.footer.studioLinkLabel}
          </Link>
        </div>
      </footer>

      {/* Leave a Light On Modal */}
      {legacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legacy-modal-title"
          onClick={() => setLegacyOpen(false)}
        >
          <div
            className="theme-surface relative w-full max-w-lg rounded-3xl border border-daylight-stone bg-daylight-bg p-7 shadow-2xl dark:border-hearthlight-border dark:bg-hearthlight-surface sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegacyOpen(false)}
              aria-label="Close invitation"
              className="absolute right-5 top-5 rounded-full p-2 text-daylight-muted transition hover:bg-daylight-surface hover:text-daylight-ink dark:text-hearthlight-muted dark:hover:bg-hearthlight-card dark:hover:text-hearthlight-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-daylight-pine dark:text-hearthlight-amber">
              Enduring Stewardship
            </p>
            <h3
              id="legacy-modal-title"
              className="mt-2 font-serif text-2xl font-medium text-daylight-ink dark:text-hearthlight-ink sm:text-3xl"
            >
              {data.commonFund.legacyModal.heading}
            </h3>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-daylight-muted dark:text-hearthlight-muted sm:text-base">
              {data.commonFund.legacyModal.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 rounded-2xl border border-daylight-stone bg-daylight-surface/70 p-4 text-sm dark:border-hearthlight-border dark:bg-hearthlight-card/70">
              <p className="font-serif text-base font-medium text-daylight-ink dark:text-hearthlight-ink">
                {data.comeIn.name}
              </p>
              <div className="mt-2 flex flex-wrap gap-4">
                <a
                  href={`mailto:${data.comeIn.email}`}
                  className="inline-flex items-center gap-1.5 font-medium text-daylight-pine hover:underline dark:text-hearthlight-amber"
                >
                  <Mail className="h-4 w-4" />
                  <span>{data.comeIn.email}</span>
                </a>
                <a
                  href={`tel:${data.comeIn.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-medium text-daylight-pine hover:underline dark:text-hearthlight-amber"
                >
                  <Phone className="h-4 w-4" />
                  <span>{data.comeIn.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
