import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  DoorOpen,
  Flame,
  Home,
  Mail,
  Moon,
  Phone,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import tourContent from '../data/tour.json';
import type { TourData, TourDoor, TourRoom, TourSpot } from '../types/content';
import { MycelialNetworkCanvas } from '../components/MycelialNetworkCanvas';

const data = tourContent as TourData;
const PROGRESS_KEY = 'common_unity_tour_progress_v2';

interface ProgressState {
  visited: Record<string, boolean>;
  found: Record<string, boolean>;
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressState;
      if (parsed && parsed.visited && parsed.found) return parsed;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return { visited: {}, found: {} };
}

export function TourPage() {
  const location = useLocation();
  const rooms = data.rooms;

  const initialIdx = useMemo(() => {
    const hashId = location.hash.replace('#', '');
    const found = rooms.findIndex((r) => r.id === hashId);
    return found >= 0 ? found : 0;
  }, [location.hash, rooms]);

  const skipOpenerInitially = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.has('in') || location.hash.length > 1;
  }, [location.hash, location.search]);

  const [roomIdx, setRoomIdx] = useState(initialIdx);
  const [showOpener, setShowOpener] = useState(!skipOpenerInitially);
  const [isNight, setIsNight] = useState(false);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [modalMode, setModalMode] = useState<'closed' | 'contact' | 'legacy'>('closed');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const room: TourRoom = rooms[roomIdx] || rooms[0];
  const hasNightMode = Boolean(room.imageNight);

  const visibleSpots = useMemo(() => {
    if (room.type === 'network') return room.spots;
    return room.spots.filter(
      (s) => !s.time || s.time === 'both' || s.time === (isNight ? 'night' : 'day'),
    );
  }, [room, isNight]);

  const visibleDoors = useMemo(() => {
    return (room.doors || []).filter(
      (d) => !d.time || d.time === 'both' || d.time === (isNight ? 'night' : 'day'),
    );
  }, [room, isNight]);

  const activeSpot: TourSpot | null = useMemo(() => {
    if (!activeSpotId) return null;
    return room.spots.find((s) => s.id === activeSpotId) || null;
  }, [activeSpotId, room]);

  useEffect(() => {
    setProgress((prev) => {
      if (prev.visited[room.id]) return prev;
      const next = {
        ...prev,
        visited: { ...prev.visited, [room.id]: true },
      };
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
    document.title = `${room.name} · Common Unity Virtual Tour`;
  }, [room.id, room.name]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalMode !== 'closed') setModalMode('closed');
        else if (activeSpotId) setActiveSpotId(null);
      } else if (!showOpener && modalMode === 'closed') {
        if (e.key === 'ArrowRight' && roomIdx < rooms.length - 1) {
          goToRoom(roomIdx + 1);
        } else if (e.key === 'ArrowLeft' && roomIdx > 0) {
          goToRoom(roomIdx - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSpotId, modalMode, roomIdx, rooms.length, showOpener]);

  const goToRoom = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= rooms.length || nextIndex === roomIdx) return;
    setTransitioning(true);
    setActiveSpotId(null);
    window.setTimeout(() => {
      setRoomIdx(nextIndex);
      setIsNight(false);
      window.history.replaceState(null, '', `/tour#${rooms[nextIndex].id}`);
      setTransitioning(false);
    }, 240);
  };

  const openSpot = (spot: TourSpot) => {
    setActiveSpotId(spot.id);
    setProgress((prev) => {
      if (prev.found[spot.id]) return prev;
      const next = {
        ...prev,
        found: { ...prev.found, [spot.id]: true },
      };
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const useDoor = (door: TourDoor) => {
    if (door.to === '@night' && hasNightMode) {
      setActiveSpotId(null);
      setIsNight(true);
      return;
    }
    const targetIdx = rooms.findIndex((r) => r.id === door.to);
    if (targetIdx >= 0) goToRoom(targetIdx);
  };

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      window.setTimeout(() => setCopiedValue(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const exploredInRoom = visibleSpots.filter((s) => progress.found[s.id]).length;
  const remainingSpots = visibleSpots.filter((s) => !progress.found[s.id]);
  const nextSpot = remainingSpots[0] || null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#121815] text-[#FAF7F2] select-none">
      {/* Main Scene Stage */}
      <div
        className={`relative h-full w-full transition-opacity duration-300 ${
          transitioning ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={() => activeSpotId && setActiveSpotId(null)}
      >
        {room.type === 'network' ? (
          <MycelialNetworkCanvas room={room} />
        ) : (
          <div className="relative h-full w-full overflow-hidden">
            <img
              src={room.image}
              alt={room.name}
              className="h-full w-full object-cover transition-transform duration-700 ease-out"
              style={{
                objectPosition: `${room.focus.x}% ${room.focus.y}%`,
                transform: activeSpot ? 'scale(1.06)' : 'scale(1)',
              }}
            />
            {hasNightMode && (
              <img
                src={room.imageNight}
                alt={`${room.name} at dusk`}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                  isNight ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  objectPosition: `${room.focus.x}% ${room.focus.y}%`,
                  transform: activeSpot ? 'scale(1.06)' : 'scale(1)',
                }}
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/75" />
          </div>
        )}

        {/* Interactive Story Hotspots */}
        <div className="absolute inset-0">
          {visibleSpots.map((spot) => {
            const isFound = Boolean(progress.found[spot.id]);
            const isActive = activeSpotId === spot.id;
            const isHarbor = spot.kind === 'harbor';

            return (
              <button
                key={spot.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openSpot(spot);
                }}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                aria-label={spot.title}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              >
                <span className="relative flex items-center justify-center">
                  <span
                    className={`tour-halo absolute h-10 w-10 rounded-full ${
                      isHarbor ? 'bg-[#8FD19E]/45' : 'bg-[#E8A849]/45'
                    }`}
                  />
                  <span
                    className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-lg transition-transform duration-200 group-hover:scale-125 ${
                      isActive
                        ? 'scale-125 border-white bg-[#E8A849]'
                        : isFound
                          ? 'border-[#FAF7F2]/80 bg-[#8FD19E]'
                          : isHarbor
                            ? 'border-[#FAF7F2] bg-[#8FD19E]'
                            : 'border-[#FAF7F2] bg-[#E8A849]'
                    }`}
                  />
                  <span className="pointer-events-none absolute bottom-full mb-2.5 whitespace-nowrap rounded-full bg-[#161D1A]/90 px-3 py-1 text-xs font-medium text-[#FAF7F2] opacity-0 shadow-lg backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                    {spot.title}
                  </span>
                </span>
              </button>
            );
          })}

          {/* Room-to-Room Doors */}
          {visibleDoors.map((door) => (
            <button
              key={door.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                useDoor(door);
              }}
              style={{ left: `${door.x}%`, top: `${door.y}%` }}
              aria-label={door.label}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FAF7F2]/55 bg-[#161D1A]/80 px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] shadow-xl backdrop-blur-md transition duration-200 group-hover:scale-105 group-hover:border-[#E8A849] group-hover:bg-[#161D1A]">
                <DoorOpen className="h-3.5 w-3.5 text-[#E8A849]" />
                <span>{door.label}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Overlay Header */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4 sm:p-6">
        <div className="pointer-events-auto max-w-xl rounded-2xl border border-white/15 bg-[#161D1A]/75 px-4 py-3 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E8A849]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[#FAF7F2] transition hover:text-[#E8A849]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Common Unity</span>
            </Link>
            <span className="text-white/40">·</span>
            <span className="uppercase tracking-[0.14em]">{room.kicker}</span>
          </div>
          <h1 className="mt-1 font-serif text-xl font-medium text-[#FAF7F2] sm:text-2xl">
            {room.name}
          </h1>
          <p className="mt-1 hidden text-xs leading-relaxed text-[#E4DDD3]/90 sm:block sm:text-sm">
            {room.intro}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {hasNightMode && (
            <div className="inline-flex rounded-full border border-white/20 bg-[#161D1A]/80 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setIsNight(false);
                  setActiveSpotId(null);
                }}
                aria-pressed={!isNight}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  !isNight
                    ? 'bg-[#FAF7F2] text-[#1F2A24]'
                    : 'text-[#FAF7F2]/80 hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Day</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsNight(true);
                  setActiveSpotId(null);
                }}
                aria-pressed={isNight}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isNight
                    ? 'bg-[#E8A849] text-[#161D1A]'
                    : 'text-[#FAF7F2]/80 hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Night</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setModalMode('contact')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8A849]/50 bg-[#161D1A]/80 px-4 py-2 text-xs font-semibold text-[#FAF7F2] backdrop-blur-md transition hover:border-[#E8A849] hover:bg-[#E8A849] hover:text-[#161D1A]"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{data.site.contact.button}</span>
          </button>
        </div>
      </header>

      {/* Active Story Card Drawer */}
      {activeSpot && (
        <aside
          className="fixed bottom-24 right-4 left-4 z-30 mx-auto max-w-md sm:left-auto sm:right-6 sm:mx-0"
          role="dialog"
          aria-labelledby="tour-spot-title"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="rounded-3xl border border-white/15 bg-[#161D1A]/95 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                {activeSpot.tag && (
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8A849]">
                    {activeSpot.tag}
                  </p>
                )}
                <h2
                  id="tour-spot-title"
                  className="mt-1 font-serif text-2xl font-medium text-[#FAF7F2]"
                >
                  {activeSpot.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpotId(null)}
                aria-label="Close story"
                className="rounded-full p-1.5 text-[#B8C2BA] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#E4DDD3] sm:text-base">
              {activeSpot.body}
            </p>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              {nextSpot ? (
                <button
                  type="button"
                  onClick={() => openSpot(nextSpot)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E8A849] px-4 py-2 text-xs font-semibold text-[#161D1A] transition hover:bg-[#f0b965]"
                >
                  <span>Next Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : visibleDoors[0] ? (
                <button
                  type="button"
                  onClick={() => useDoor(visibleDoors[0])}
                  className="inline-flex items-center gap-2 rounded-full bg-[#8FD19E] px-4 py-2 text-xs font-semibold text-[#161D1A] transition hover:bg-[#a6e0b3]"
                >
                  <span>{visibleDoors[0].label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalMode('contact')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E8A849] px-4 py-2 text-xs font-semibold text-[#161D1A] transition hover:bg-[#f0b965]"
                >
                  <span>{data.site.contact.button}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              <span className="text-xs font-medium text-[#B8C2BA]">
                {exploredInRoom} of {visibleSpots.length} {data.site.labels.many}
              </span>
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Lantern Path Navigation */}
      <nav
        aria-label="Virtual Tour Rooms"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-4 sm:p-5"
      >
        <p className="rounded-full bg-[#161D1A]/75 px-3.5 py-1 text-xs font-medium text-[#E4DDD3] backdrop-blur-md">
          <strong className="font-semibold text-[#FAF7F2]">{room.name}</strong> · {exploredInRoom}{' '}
          of {visibleSpots.length} {data.site.labels.many} {data.site.labels.verb}
        </p>

        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-[#161D1A]/85 px-3 py-2 shadow-xl backdrop-blur-md">
          <button
            type="button"
            disabled={roomIdx === 0}
            onClick={() => goToRoom(roomIdx - 1)}
            aria-label="Previous room"
            className="rounded-full p-1.5 text-[#FAF7F2] transition hover:bg-white/10 disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {rooms.map((r, idx) => {
              const isCurrent = idx === roomIdx;
              const isVisited = Boolean(progress.visited[r.id]);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => goToRoom(idx)}
                  title={r.name}
                  aria-label={r.name}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="group relative flex flex-col items-center p-1"
                >
                  <span
                    className={`h-3 w-3 rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'scale-125 bg-[#E8A849] shadow-[0_0_12px_rgba(232,168,73,0.9)]'
                        : isVisited
                          ? 'bg-[#8FD19E]/80 group-hover:scale-110'
                          : 'bg-white/30 group-hover:bg-white/70'
                    }`}
                  />
                  <span className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-full bg-[#161D1A] px-2.5 py-0.5 text-[11px] font-medium text-[#FAF7F2] shadow-lg group-hover:block">
                    {r.name}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={roomIdx === rooms.length - 1}
            onClick={() => goToRoom(roomIdx + 1)}
            aria-label="Next room"
            className="rounded-full p-1.5 text-[#FAF7F2] transition hover:bg-white/10 disabled:opacity-30"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </nav>

      {/* Opener Welcome Overlay */}
      {showOpener && (
        <section
          aria-label="Welcome to the Light House Tour"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#121815]/90 p-6 backdrop-blur-md"
        >
          <div className="max-w-xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E8A849]/40 bg-[#E8A849]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8A849]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{data.site.opener.eyebrow}</span>
            </p>
            <h2 className="mt-5 font-serif text-4xl font-medium text-[#FAF7F2] sm:text-5xl">
              {data.site.opener.lines[0]}
            </h2>
            <p className="mt-3 font-serif text-xl text-[#E8A849]">
              {data.site.opener.lines[1]}
            </p>
            <p className="mt-5 text-base leading-relaxed text-[#E4DDD3]/90 sm:text-lg">
              {data.site.opener.lines[2]}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setShowOpener(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E8A849] px-7 py-3 text-base font-semibold text-[#161D1A] shadow-lg transition hover:bg-[#f0b965]"
              >
                <span>{data.site.opener.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-medium text-[#FAF7F2] transition hover:border-white/50"
              >
                <Home className="h-4 w-4" />
                <span>Front Porch</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Contact / Legacy Modal */}
      {modalMode !== 'closed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalMode('closed')}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#161D1A] p-7 text-[#FAF7F2] shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalMode('closed')}
              aria-label="Close"
              className="absolute right-5 top-5 rounded-full p-2 text-[#B8C2BA] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-serif text-3xl font-medium">
              {modalMode === 'legacy' ? data.site.legacy.heading : data.site.contact.heading}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#E4DDD3] sm:text-base">
              {modalMode === 'legacy' ? data.site.legacy.body : data.site.contact.body}
            </p>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-white/10 bg-[#1D2722] p-4 text-sm">
              <p className="font-serif text-base font-medium text-[#FAF7F2]">
                {data.site.contact.name}
              </p>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`mailto:${data.site.contact.email}`}
                  className="inline-flex items-center gap-2 text-[#E8A849] hover:underline"
                >
                  <Mail className="h-4 w-4" />
                  <span>{data.site.contact.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(data.site.contact.email)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs text-[#E4DDD3] hover:bg-white/10"
                >
                  {copiedValue === data.site.contact.email ? (
                    <>
                      <Check className="h-3 w-3 text-[#8FD19E]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`tel:${data.site.contact.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2 text-[#E8A849] hover:underline"
                >
                  <Phone className="h-4 w-4" />
                  <span>{data.site.contact.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(data.site.contact.phone)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs text-[#E4DDD3] hover:bg-white/10"
                >
                  {copiedValue === data.site.contact.phone ? (
                    <>
                      <Check className="h-3 w-3 text-[#8FD19E]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5">
              {modalMode === 'contact' ? (
                <button
                  type="button"
                  onClick={() => setModalMode('legacy')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E8A849] hover:underline"
                >
                  <span>{data.site.legacy.link}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalMode('contact')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E8A849] hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Come In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
