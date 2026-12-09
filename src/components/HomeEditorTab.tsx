import type { HomeData } from '../types/content';

interface Props {
  homeDraft: HomeData;
  onChange: (next: HomeData) => void;
}

export function HomeEditorTab({ homeDraft, onChange }: Props) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card">
        <h2 className="font-serif text-xl font-medium">1. The Front Porch (Hero)</h2>
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Headline
            <input
              type="text"
              value={homeDraft.hero.headline}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  hero: { ...homeDraft.hero, headline: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
            />
          </label>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Subhead
            <textarea
              rows={3}
              value={homeDraft.hero.subhead}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  hero: { ...homeDraft.hero, subhead: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Primary Button Label
              <input
                type="text"
                value={homeDraft.hero.primaryCtaLabel}
                onChange={(e) =>
                  onChange({
                    ...homeDraft,
                    hero: { ...homeDraft.hero, primaryCtaLabel: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
              />
            </label>
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Common Network URL
              <input
                type="url"
                value={homeDraft.hero.primaryCtaUrl}
                onChange={(e) =>
                  onChange({
                    ...homeDraft,
                    hero: { ...homeDraft.hero, primaryCtaUrl: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card">
        <h2 className="font-serif text-xl font-medium">2. Why We Gather</h2>
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Body Paragraph
            <textarea
              rows={4}
              value={homeDraft.whyWeGather.body}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  whyWeGather: { ...homeDraft.whyWeGather, body: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
            />
          </label>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Lighthouse Catchphrase Prefix
            <input
              type="text"
              value={homeDraft.whyWeGather.lighthousePrefix}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  whyWeGather: {
                    ...homeDraft.whyWeGather,
                    lighthousePrefix: e.target.value,
                  },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
            />
          </label>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Lighthouse Catchphrase Suffix
            <input
              type="text"
              value={homeDraft.whyWeGather.lighthouseSuffix}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  whyWeGather: {
                    ...homeDraft.whyWeGather,
                    lighthouseSuffix: e.target.value,
                  },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
            />
          </label>
        </div>
      </section>

      <section className="rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card lg:col-span-2">
        <h2 className="font-serif text-xl font-medium">
          3. What You Feel When You Walk In (The Six Living Moments)
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {homeDraft.livingMoments.moments.map((moment, idx) => (
            <div
              key={moment.id}
              className="rounded-2xl border border-daylight-stone bg-daylight-surface/60 p-4 dark:border-hearthlight-border dark:bg-hearthlight-surface/60"
            >
              <input
                type="text"
                value={moment.title}
                onChange={(e) => {
                  const next = [...homeDraft.livingMoments.moments];
                  next[idx] = { ...next[idx], title: e.target.value };
                  onChange({
                    ...homeDraft,
                    livingMoments: { ...homeDraft.livingMoments, moments: next },
                  });
                }}
                className="w-full rounded-lg border border-daylight-stone bg-daylight-bg px-2.5 py-1.5 font-serif text-base font-medium dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
              <textarea
                rows={3}
                value={moment.description}
                onChange={(e) => {
                  const next = [...homeDraft.livingMoments.moments];
                  next[idx] = { ...next[idx], description: e.target.value };
                  onChange({
                    ...homeDraft,
                    livingMoments: { ...homeDraft.livingMoments, moments: next },
                  });
                }}
                className="mt-2 w-full rounded-lg border border-daylight-stone bg-daylight-bg px-2.5 py-1.5 text-xs leading-relaxed dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card">
        <h2 className="font-serif text-xl font-medium">4. The Common Fund</h2>
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Lead Line
            <input
              type="text"
              value={homeDraft.commonFund.lead}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  commonFund: { ...homeDraft.commonFund, lead: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
            />
          </label>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Body Copy
            <textarea
              rows={4}
              value={homeDraft.commonFund.body}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  commonFund: { ...homeDraft.commonFund, body: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
            />
          </label>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Virtual Tour Link Text
            <input
              type="text"
              value={homeDraft.commonFund.tourLinkLabel}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  commonFund: {
                    ...homeDraft.commonFund,
                    tourLinkLabel: e.target.value,
                  },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
            />
          </label>
        </div>
      </section>

      <section className="rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card">
        <h2 className="font-serif text-xl font-medium">5. Come In & Chalkboard Whisper</h2>
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Personal Note
            <textarea
              rows={3}
              value={homeDraft.comeIn.body}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  comeIn: { ...homeDraft.comeIn, body: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Email
              <input
                type="email"
                value={homeDraft.comeIn.email}
                onChange={(e) =>
                  onChange({
                    ...homeDraft,
                    comeIn: { ...homeDraft.comeIn, email: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </label>
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Phone
              <input
                type="text"
                value={homeDraft.comeIn.phone}
                onChange={(e) =>
                  onChange({
                    ...homeDraft,
                    comeIn: { ...homeDraft.comeIn, phone: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
            Chalkboard Whisper Footer
            <input
              type="text"
              value={homeDraft.footer.whisper}
              onChange={(e) =>
                onChange({
                  ...homeDraft,
                  footer: { ...homeDraft.footer, whisper: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
