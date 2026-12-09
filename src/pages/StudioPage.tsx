import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  Laptop,
  Lock,
  Save,
  Unlock,
} from 'lucide-react';
import initialHome from '../data/home.json';
import initialTour from '../data/tour.json';
import type { HomeData, TourData } from '../types/content';
import { Header } from '../components/Header';
import {
  AUTHORIZED_STEWARD_PUBKY,
  StudioAuthGate,
} from '../components/StudioAuthGate';
import { HomeEditorTab } from '../components/HomeEditorTab';
import { TourEditorTab } from '../components/TourEditorTab';

function isLocalhostEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function StudioPage() {
  const isLocal = isLocalhostEnv();
  const [unlocked, setUnlocked] = useState<boolean>(isLocal);
  const [authMethod, setAuthMethod] = useState<'local' | 'pubky' | 'passkey'>(
    isLocal ? 'local' : 'pubky',
  );
  const [activeTab, setActiveTab] = useState<'home' | 'tour'>('home');
  const [homeDraft, setHomeDraft] = useState<HomeData>(() =>
    structuredClone(initialHome as HomeData),
  );
  const [tourDraft, setTourDraft] = useState<TourData>(() =>
    structuredClone(initialTour as TourData),
  );
  const [selectedRoomIdx, setSelectedRoomIdx] = useState<number>(0);

  const [saveMessage, setSaveMessage] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [localApiAvailable, setLocalApiAvailable] = useState<boolean>(false);
  const [showRemotePanel, setShowRemotePanel] = useState<boolean>(false);
  const [homeserverPath, setHomeserverPath] = useState<string>('/api/homeserver/publish');

  useEffect(() => {
    document.title = 'Steward Studio · Common Unity';
    fetch('/api/studio/save', { method: 'GET' })
      .then((res) => {
        if (res.ok) setLocalApiAvailable(true);
      })
      .catch(() => setLocalApiAvailable(false));
  }, []);

  const currentRoom = tourDraft.rooms[selectedRoomIdx] || tourDraft.rooms[0];

  const saveLocally = async (target: 'home' | 'tour') => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      const res = await fetch('/api/studio/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          data: target === 'home' ? homeDraft : tourDraft,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (res.ok && json.ok) {
        setSaveMessage(`Saved src/data/${target}.json directly to disk.`);
      } else {
        setSaveMessage(json.message || 'Use Download JSON when running in static mode.');
      }
    } catch {
      setSaveMessage('Static build active — use Download JSON or Homeserver publish.');
    } finally {
      setIsSaving(false);
    }
  };

  const publishToHomeserver = async (target: 'home' | 'tour') => {
    const endpoint = homeserverPath.trim();
    if (!endpoint.startsWith('/')) {
      setSaveMessage('Use a relative Cooperative Homeserver proxy path (such as /api/homeserver/publish) or Download JSON.');
      return;
    }
    setIsSaving(true);
    setSaveMessage('');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          stewardPubkyKey: AUTHORIZED_STEWARD_PUBKY,
          updatedAt: new Date().toISOString(),
          data: target === 'home' ? homeDraft : tourDraft,
        }),
      });
      if (res.ok) {
        setSaveMessage(`Published ${target}.json via Cooperative Homeserver.`);
      } else {
        setSaveMessage(`Homeserver endpoint returned status ${res.status}. You can also Download JSON anytime.`);
      }
    } catch {
      setSaveMessage('Cooperative Homeserver endpoint is ready to connect when live — Download JSON works anytime.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="theme-surface min-h-screen bg-daylight-bg text-daylight-ink dark:bg-hearthlight-bg dark:text-hearthlight-ink">
      <Header />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {!unlocked ? (
          <StudioAuthGate
            onUnlock={(method, notice) => {
              setAuthMethod(method);
              setUnlocked(true);
              setSaveMessage(notice);
            }}
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-daylight-stone bg-daylight-card p-6 dark:border-hearthlight-border dark:bg-hearthlight-card lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-daylight-surface px-3 py-1 text-xs font-semibold text-daylight-pine dark:bg-hearthlight-surface dark:text-hearthlight-amber">
                    {authMethod === 'local' ? (
                      <Laptop className="h-3.5 w-3.5" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {authMethod === 'local'
                        ? 'Local Development Mode'
                        : authMethod === 'passkey'
                          ? 'Steward Passkey Verified'
                          : 'Steward Pubky Verified'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-daylight-muted dark:text-hearthlight-muted">
                    pk:{AUTHORIZED_STEWARD_PUBKY.slice(0, 10)}…{AUTHORIZED_STEWARD_PUBKY.slice(-6)}
                  </span>
                </div>
                <h1 className="mt-2 font-serif text-3xl font-medium">Steward Studio</h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {localApiAvailable && (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => saveLocally(activeTab)}
                    className="inline-flex items-center gap-2 rounded-full bg-daylight-pine px-5 py-2.5 text-sm font-semibold text-daylight-bg transition hover:opacity-90 disabled:opacity-50 dark:bg-hearthlight-amber dark:text-hearthlight-bg"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save {activeTab}.json Locally</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    downloadJson(
                      activeTab === 'home' ? 'home.json' : 'tour.json',
                      activeTab === 'home' ? homeDraft : tourDraft,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-daylight-stone bg-daylight-surface px-4 py-2.5 text-sm font-semibold text-daylight-ink transition hover:border-daylight-pine dark:border-hearthlight-border dark:bg-hearthlight-surface dark:text-hearthlight-ink"
                >
                  <Download className="h-4 w-4" />
                  <span>Download {activeTab}.json</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRemotePanel((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-daylight-stone px-4 py-2.5 text-sm font-medium text-daylight-muted transition hover:text-daylight-ink dark:border-hearthlight-border dark:text-hearthlight-muted dark:hover:text-hearthlight-ink"
                >
                  <CloudUpload className="h-4 w-4" />
                  <span>Homeserver / Git API</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUnlocked(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-daylight-stone px-3.5 py-2.5 text-xs font-medium text-daylight-muted hover:text-daylight-ink dark:border-hearthlight-border dark:text-hearthlight-muted"
                  title="Preview the Pubky / Passkey verification gate"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Preview Gate</span>
                </button>
              </div>
            </div>

            {saveMessage && (
              <div className="flex items-center gap-2 rounded-2xl border border-daylight-pine/30 bg-daylight-surface px-4 py-3 text-sm font-medium text-daylight-pine dark:border-hearthlight-amber/40 dark:bg-hearthlight-surface dark:text-hearthlight-amber">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            {showRemotePanel && (
              <div className="rounded-3xl border border-daylight-stone bg-daylight-surface/80 p-6 dark:border-hearthlight-border dark:bg-hearthlight-surface/80">
                <h2 className="font-serif text-lg font-medium">
                  Publish via Cooperative Homeserver or Git API
                </h2>
                <p className="mt-1 text-xs text-daylight-muted dark:text-hearthlight-muted">
                  Send updates through your reverse-proxied Cooperative Homeserver route, or download the updated JSON with one click.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={homeserverPath}
                    onChange={(e) => setHomeserverPath(e.target.value)}
                    className="flex-1 rounded-xl border border-daylight-stone bg-daylight-bg px-3.5 py-2 font-mono text-xs dark:border-hearthlight-border dark:bg-hearthlight-bg"
                  />
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => publishToHomeserver(activeTab)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-daylight-pine px-5 py-2 text-xs font-semibold text-daylight-bg dark:bg-hearthlight-amber dark:text-hearthlight-bg"
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    <span>Publish {activeTab}.json</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 border-b border-daylight-stone dark:border-hearthlight-border">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    activeTab === 'home'
                      ? 'border-daylight-pine text-daylight-pine dark:border-hearthlight-amber dark:text-hearthlight-amber'
                      : 'border-transparent text-daylight-muted hover:text-daylight-ink dark:text-hearthlight-muted'
                  }`}
                >
                  Landing Page (home.json)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('tour')}
                  className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    activeTab === 'tour'
                      ? 'border-daylight-pine text-daylight-pine dark:border-hearthlight-amber dark:text-hearthlight-amber'
                      : 'border-transparent text-daylight-muted hover:text-daylight-ink dark:text-hearthlight-muted'
                  }`}
                >
                  Virtual Tour Hotspots (tour.json)
                </button>
              </div>

              <Link
                to={activeTab === 'home' ? '/' : `/tour#${currentRoom?.id || 'yard'}`}
                className="text-xs font-semibold text-daylight-pine hover:underline dark:text-hearthlight-amber"
              >
                Open Live {activeTab === 'home' ? 'Landing Page' : 'Virtual Tour'} →
              </Link>
            </div>

            {activeTab === 'home' ? (
              <HomeEditorTab homeDraft={homeDraft} onChange={setHomeDraft} />
            ) : (
              <TourEditorTab
                tourDraft={tourDraft}
                selectedRoomIdx={selectedRoomIdx}
                onSelectRoom={setSelectedRoomIdx}
                onChange={setTourDraft}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
