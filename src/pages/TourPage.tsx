import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  Coffee,
  Copy,
  DoorOpen,
  Flame,
  Heart,
  Home,
  Mail,
  Moon,
  Music,
  Palette,
  Phone,
  RotateCcw,
  Sparkles,
  Sprout,
  Sun,
  Utensils,
  X,
} from 'lucide-react';
import tourContent from '../data/tour.json';
import type { TourData, TourDoor, TourRoom, TourSpot } from '../types/content';
import { MycelialNetworkCanvas } from '../components/MycelialNetworkCanvas';
import '../styles/tour.css';

const data = tourContent as TourData;
const PROGRESS_KEY = 'common_unity_tour_progress_v3';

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

function getTagIcon(tag?: string) {
  const lower = (tag || '').toLowerCase();
  if (lower.includes('nature') || lower.includes('sprout') || lower.includes('wasteless')) {
    return Sprout;
  }
  if (lower.includes('hearth') || lower.includes('lighthouse')) {
    return Flame;
  }
  if (lower.includes('creation') || lower.includes('mend')) {
    return Palette;
  }
  if (lower.includes('ground')) {
    return Coffee;
  }
  if (lower.includes('table') || lower.includes('scrappy')) {
    return Utensils;
  }
  if (lower.includes('care')) {
    return Heart;
  }
  if (lower.includes('ensemble') || lower.includes('club')) {
    return Music;
  }
  return Sparkles;
}

/**
 * Computes a non-overlapping desktop placement for the active story modal so
 * it floats cleanly in open sky/margin space away from the highlighted scene
 * and faces/people around the hotspot.
 */
function getSmartCardStyle(spot: TourSpot): React.CSSProperties {
  const isLeftHalf = spot.x < 48;
  const isLowerHalf = spot.y > 54;

  const style: React.CSSProperties = {};
  if (isLeftHalf) {
    style.right = '1.75rem';
    style.left = 'auto';
  } else {
    style.left = '1.75rem';
    style.right = 'auto';
  }

  if (isLowerHalf) {
    style.top = '5.75rem';
    style.bottom = 'auto';
  } else {
    style.bottom = '6.75rem';
    style.top = 'auto';
  }

  return style;
}

export function TourPage() {
  const location = useLocation();
  const rooms = data.rooms;

  const initialIdx = useMemo(() => {
    const hashId = location.hash.replace('#', '');
    const found = rooms.findIndex((r) => r.id === hashId);
    return found >= 0 ? found : 0;
  }, [location.hash, rooms]);

  const [roomIdx, setRoomIdx] = useState(initialIdx);
  const [isNight, setIsNight] = useState(false);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [revisitedSpotId, setRevisitedSpotId] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [modalMode, setModalMode] = useState<'closed' | 'contact' | 'legacy'>('closed');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  // Top-left room intro auto-collapses after a few seconds into a manual toggle
  const [introOpen, setIntroOpen] = useState(true);
  const [introManuallyPinned, setIntroManuallyPinned] = useState(false);
  const introHoverRef = useRef(false);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true,
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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

  const activeSpotIndex = useMemo(() => {
    if (!activeSpotId) return -1;
    return visibleSpots.findIndex((s) => s.id === activeSpotId);
  }, [activeSpotId, visibleSpots]);

  const activeSpot: TourSpot | null =
    activeSpotIndex >= 0 ? visibleSpots[activeSpotIndex] : null;

  // Auto-collapse top-left intro after 4.5s on room entry unless manually opened or hovered
  useEffect(() => {
    setIntroOpen(true);
    setIntroManuallyPinned(false);
    const timer = window.setTimeout(() => {
      if (!introHoverRef.current) {
        setIntroOpen(false);
      }
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [room.id]);

  // Also gently tuck the intro away if the user opens a story (unless manually pinned)
  useEffect(() => {
    if (activeSpotId && !introManuallyPinned) {
      setIntroOpen(false);
    }
  }, [activeSpotId, introManuallyPinned]);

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
    document.title = `${room.name} · Common Unity Lighthouse Tour`;
  }, [room.id, room.name]);

  const goToRoom = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= rooms.length || nextIndex === roomIdx) return;
    setTransitioning(true);
    setActiveSpotId(null);
    setRevisitedSpotId(null);
    window.setTimeout(() => {
      setRoomIdx(nextIndex);
      setIsNight(false);
      window.history.replaceState(null, '', `/tour#${rooms[nextIndex].id}`);
      setTransitioning(false);
    }, 240);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalMode !== 'closed') setModalMode('closed');
        else if (activeSpotId) {
          setActiveSpotId(null);
          setRevisitedSpotId(null);
        }
      } else if (modalMode === 'closed') {
        if (activeSpotId && visibleSpots.length > 0) {
          if (e.key === 'ArrowRight') {
            const nextIdx = (activeSpotIndex + 1) % visibleSpots.length;
            openSpot(visibleSpots[nextIdx]);
          } else if (e.key === 'ArrowLeft') {
            const prevIdx =
              (activeSpotIndex - 1 + visibleSpots.length) % visibleSpots.length;
            openSpot(visibleSpots[prevIdx]);
          }
        } else {
          if (e.key === 'ArrowRight' && roomIdx < rooms.length - 1) {
            goToRoom(roomIdx + 1);
          } else if (e.key === 'ArrowLeft' && roomIdx > 0) {
            goToRoom(roomIdx - 1);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSpotId, activeSpotIndex, modalMode, roomIdx, rooms.length, visibleSpots]);

  const openSpot = (spot: TourSpot) => {
    const wasAlreadyVisited = Boolean(progress.found[spot.id]);
    const exploredCount = visibleSpots.filter((s) => progress.found[s.id]).length;
    setActiveSpotId(spot.id);
    setRevisitedSpotId(wasAlreadyVisited && exploredCount > 1 ? spot.id : null);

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
      setRevisitedSpotId(null);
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
  const allExplored = visibleSpots.length > 0 && exploredInRoom === visibleSpots.length;
  const nextSequentialSpot =
    activeSpotIndex >= 0 && activeSpotIndex < visibleSpots.length - 1
      ? visibleSpots[activeSpotIndex + 1]
      : null;
  const prevSequentialSpot =
    activeSpotIndex > 0 ? visibleSpots[activeSpotIndex - 1] : null;

  const ActiveTagIcon = activeSpot ? getTagIcon(activeSpot.tag) : Sparkles;

  return (
    <div className="cu-tour-root relative h-[100svh] w-screen overflow-hidden select-none">
      {/* Main Scene Stage */}
      <div
        className={`relative h-full w-full transition-opacity duration-300 ${
          transitioning ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={() => {
          if (activeSpotId) {
            setActiveSpotId(null);
            setRevisitedSpotId(null);
          }
        }}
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
                transform: activeSpot ? 'scale(1.045)' : 'scale(1)',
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
                  transform: activeSpot ? 'scale(1.045)' : 'scale(1)',
                }}
              />
            )}

            {/* Idle airy whisper (keeps daylight art vibrant) */}
            <div
              className={`cu-tour-veil-idle pointer-events-none absolute inset-0 ${
                activeSpot ? 'opacity-0' : 'opacity-100'
              }`}
            />

            {/* Warm radial spotlight focused directly on the clicked story */}
            <div
              className="cu-tour-spotlight"
              style={{
                opacity: activeSpot ? 1 : 0,
                background: activeSpot
                  ? `radial-gradient(circle at ${activeSpot.x}% ${activeSpot.y}%, rgba(255, 224, 148, 0.14) 0%, rgba(255, 198, 92, 0.05) 11%, rgba(8, 10, 22, 0.52) 26%, rgba(8, 10, 22, 0.66) 100%)`
                  : 'none',
              }}
            />
          </div>
        )}

        {/* Interactive Living-Flame Story Hotspots */}
        <div className="absolute inset-0">
          {visibleSpots.map((spot, idx) => {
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
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  zIndex: isActive ? 22 : 10,
                }}
                aria-label={`${idx + 1}. ${spot.title}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              >
                <span className="relative flex items-center justify-center">
                  <span
                    className={`cu-flame-halo ${isHarbor ? 'cu-flame-halo--harbor' : ''}`}
                    style={{ animationDelay: `${(idx % 5) * 0.35}s` }}
                  />
                  {isActive && <span className="cu-flame-active-ring" />}
                  <span
                    className={`cu-flame-core group-hover:scale-125 ${
                      isHarbor
                        ? 'cu-flame-core--harbor'
                        : isFound && !isActive
                          ? 'cu-flame-core--visited'
                          : ''
                    } ${isActive ? 'cu-flame-core--active' : ''}`}
                    style={{ animationDelay: `${(idx % 4) * 0.4}s` }}
                  />

                  {/* Title Pill: always visible on active story, hover-revealed otherwise */}
                  <span
                    className={`pointer-events-none absolute bottom-full mb-3 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#ffc65c]/35 bg-[#0c1020]/90 px-3 py-1 text-xs font-semibold text-[#fbf3e4] shadow-xl backdrop-blur-md transition-all duration-200 ${
                      isActive
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-[#ffc65c]">{idx + 1}</span>
                    <span>{spot.title}</span>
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
              className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ffc65c]/45 bg-[#0c1020]/82 px-4 py-1.5 text-xs font-semibold text-[#fbf3e4] shadow-xl backdrop-blur-md transition duration-200 group-hover:scale-105 group-hover:border-[#ffc65c] group-hover:bg-[#111528]">
                <DoorOpen className="h-3.5 w-3.5 text-[#ffc65c]" />
                <span>{door.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#7cc8ee] transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Overlay Header — Auto-collapsing Room Info + Day/Night + Come In */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4 sm:p-5">
        {/* Top-Left Collapsible Room Card / Toggle Pill */}
        <div
          className="pointer-events-auto"
          onMouseEnter={() => {
            introHoverRef.current = true;
          }}
          onMouseLeave={() => {
            introHoverRef.current = false;
          }}
        >
          {introOpen ? (
            <div className="cu-glass-panel max-w-md rounded-2xl px-4 py-3 transition-all duration-300">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#ffc65c]">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-[#fbf3e4] transition hover:text-[#ffc65c]"
                  >
                    <Home className="h-3.5 w-3.5" />
                    <span>Common Unity</span>
                  </Link>
                  <span className="text-[#fbf3e4]/35">·</span>
                  <span className="uppercase tracking-[0.14em]">{room.kicker}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIntroOpen(false);
                    setIntroManuallyPinned(false);
                  }}
                  aria-label="Collapse room description"
                  title="Collapse"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#dfd5c3] transition hover:border-[#ffc65c]/40 hover:text-[#ffc65c]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>
              <h1
                className="mt-1 text-xl font-normal text-[#fbf3e4] sm:text-2xl"
                style={{ fontFamily: 'var(--cu-font-display)' }}
              >
                {room.name}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#dfd5c3]/90 sm:text-sm">
                {room.intro}
              </p>
            </div>
          ) : (
            <div className="cu-glass-panel inline-flex items-center gap-1 rounded-full p-1 pl-2.5 pr-1.5 transition-all duration-300">
              <Link
                to="/"
                aria-label="Back to Common Unity home"
                className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-xs font-semibold text-[#fbf3e4] transition hover:text-[#ffc65c]"
              >
                <Home className="h-3.5 w-3.5 text-[#ffc65c]" />
                <span className="hidden sm:inline">Common Unity</span>
              </Link>
              <span className="text-[#fbf3e4]/30">·</span>
              <button
                type="button"
                onClick={() => {
                  setIntroOpen(true);
                  setIntroManuallyPinned(true);
                }}
                aria-label="Expand room info"
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-[#fbf3e4] transition hover:bg-white/10 hover:text-[#ffc65c]"
              >
                <span style={{ fontFamily: 'var(--cu-font-display)' }} className="text-sm font-normal">
                  {room.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#ffc65c]" />
              </button>
            </div>
          )}
        </div>

        {/* Top-Right Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {hasNightMode && (
            <div className="cu-glass-panel inline-flex rounded-full p-1">
              <button
                type="button"
                onClick={() => {
                  setIsNight(false);
                  setActiveSpotId(null);
                  setRevisitedSpotId(null);
                }}
                aria-pressed={!isNight}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  !isNight
                    ? 'bg-[#fbf3e4] text-[#0a0c18]'
                    : 'text-[#dfd5c3] hover:text-[#fbf3e4]'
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
                  setRevisitedSpotId(null);
                }}
                aria-pressed={isNight}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isNight
                    ? 'bg-[#ffc65c] text-[#0a0c18]'
                    : 'text-[#dfd5c3] hover:text-[#fbf3e4]'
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
            className="cu-glass-panel inline-flex items-center gap-1.5 rounded-full border-[#ffc65c]/45 px-4 py-2 text-xs font-semibold text-[#fbf3e4] transition hover:border-[#ffc65c] hover:bg-[#ffc65c] hover:text-[#0a0c18]"
          >
            <Flame className="h-3.5 w-3.5 text-[#ffc65c] group-hover:text-[#0a0c18]" />
            <span>{data.site.contact.button}</span>
          </button>
        </div>
      </header>

      {/* Smart-Positioned, Playful Story Card */}
      {activeSpot && (
        <aside
          key={activeSpot.id}
          className="fixed z-30 w-[calc(100vw-2rem)] max-w-[390px] sm:w-[390px]"
          style={
            isDesktop
              ? getSmartCardStyle(activeSpot)
              : { left: '1rem', right: '1rem', bottom: '6.25rem', margin: '0 auto' }
          }
          role="dialog"
          aria-labelledby="tour-spot-title"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="cu-story-card p-5 sm:p-6">
            {/* Top Row: Logoi Badge + Story Number / Revisit Chip + Close */}
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeSpot.tag && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffc65c]/30 bg-[#ffc65c]/12 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffc65c]">
                    <ActiveTagIcon className="h-3 w-3" />
                    <span>{activeSpot.tag}</span>
                  </span>
                )}
                {revisitedSpotId === activeSpot.id && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#7cc8ee]/35 bg-[#7cc8ee]/14 px-2.5 py-1 text-[11px] font-semibold text-[#a3dcf7]">
                    <RotateCcw className="h-3 w-3" />
                    <span>Back at #{activeSpotIndex + 1}</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveSpotId(null);
                  setRevisitedSpotId(null);
                }}
                aria-label="Close story"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#dfd5c3] transition hover:border-[#ffc65c]/40 hover:bg-white/10 hover:text-[#fbf3e4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Title & Story Copy */}
            <div className="relative mt-3">
              <h2
                id="tour-spot-title"
                className="text-2xl font-normal leading-snug text-[#fbf3e4]"
                style={{ fontFamily: 'var(--cu-font-display)' }}
              >
                {activeSpot.title}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#dfd5c3]">
                {activeSpot.body}
              </p>
            </div>

            {/* Clickable Story Constellation Pip Bar + Anchored Index (e.g. 1 / 8) */}
            <div className="relative mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Room stories">
                {visibleSpots.map((spot, idx) => {
                  const isCurrent = spot.id === activeSpot.id;
                  const isLit = Boolean(progress.found[spot.id]);
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => openSpot(spot)}
                      title={`${idx + 1}. ${spot.title}`}
                      aria-label={`Story ${idx + 1}: ${spot.title}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className="group relative flex h-5 w-4 items-center justify-center focus:outline-none"
                    >
                      <span
                        className={`rounded-full transition-all duration-200 ${
                          isCurrent
                            ? 'h-3 w-3 bg-[#ffc65c] shadow-[0_0_10px_rgba(255,198,92,0.95)] ring-2 ring-[#ffe094]/60'
                            : isLit
                              ? 'h-2 w-2 bg-[#ffc65c]/70 group-hover:scale-125 group-hover:bg-[#ffc65c]'
                              : 'h-1.5 w-1.5 bg-[#fbf3e4]/25 group-hover:scale-125 group-hover:bg-[#fbf3e4]/70'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-bold tracking-wide text-[#fbf3e4]">
                <span className="text-[#ffc65c]">{activeSpotIndex + 1}</span>
                <span className="text-[#fbf3e4]/45"> / {visibleSpots.length}</span>
              </span>
            </div>

            {/* Action Row: Prev + Next Story / Next Room Door */}
            <div className="relative mt-4 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                {prevSequentialSpot && (
                  <button
                    type="button"
                    onClick={() => openSpot(prevSequentialSpot)}
                    aria-label="Previous story"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#fbf3e4] transition hover:border-[#ffc65c]/50 hover:text-[#ffc65c]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}

                {nextSequentialSpot ? (
                  <button
                    type="button"
                    onClick={() => openSpot(nextSequentialSpot)}
                    className="cu-btn-lantern inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
                  >
                    <span>Next Story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : visibleDoors[0] ? (
                  <button
                    type="button"
                    onClick={() => useDoor(visibleDoors[0])}
                    className="cu-btn-sky inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
                  >
                    <span>{visibleDoors[0].label}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setModalMode('contact')}
                    className="cu-btn-lantern inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
                  >
                    <span>{data.site.contact.button}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {allExplored && nextSequentialSpot && visibleDoors[0] && (
                <button
                  type="button"
                  onClick={() => useDoor(visibleDoors[0])}
                  className="inline-flex items-center gap-1 rounded-full border border-[#7cc8ee]/35 bg-[#7cc8ee]/12 px-3 py-1.5 text-[11px] font-semibold text-[#a3dcf7] transition hover:bg-[#7cc8ee]/25"
                >
                  <span>{visibleDoors[0].label}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}

              {!allExplored && (
                <Sparkles className="cu-sparkle-float h-4 w-4 text-[#ffc65c]/60" aria-hidden="true" />
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Lantern & Mycelium Room Path */}
      <nav
        aria-label="Lighthouse Tour Rooms"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-4 sm:p-5"
      >
        <div className="cu-glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium text-[#dfd5c3]">
          <strong className="font-semibold text-[#fbf3e4]">{room.name}</strong>
          <span className="text-[#fbf3e4]/35">·</span>
          {activeSpot ? (
            <span>
              <strong className="text-[#ffc65c]">{activeSpotIndex + 1}</strong> / {visibleSpots.length}
              {revisitedSpotId === activeSpot.id && (
                <span className="ml-1.5 text-[#7cc8ee]">(revisiting)</span>
              )}
            </span>
          ) : (
            <span>
              {exploredInRoom} / {visibleSpots.length} lit
            </span>
          )}
        </div>

        <div className="cu-glass-panel pointer-events-auto relative flex items-center gap-2 rounded-full px-3 py-2">
          <button
            type="button"
            disabled={roomIdx === 0}
            onClick={() => goToRoom(roomIdx - 1)}
            aria-label="Previous room"
            className="rounded-full p-1.5 text-[#fbf3e4] transition hover:bg-white/10 hover:text-[#ffc65c] disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="relative flex items-center gap-2 sm:gap-3 px-1">
            {/* Subtle mycelial wave thread connecting room stops */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 top-1/2 h-4 w-[calc(100%-0.5rem)] -translate-y-1/2 opacity-40"
              viewBox="0 0 220 16"
              preserveAspectRatio="none"
            >
              <path
                d="M 0 8 Q 28 2, 55 8 T 110 8 T 165 8 T 220 8"
                fill="none"
                stroke="url(#cuTourWave)"
                strokeWidth="1.4"
              />
              <defs>
                <linearGradient id="cuTourWave" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffc65c" />
                  <stop offset="55%" stopColor="#7cc8ee" />
                  <stop offset="100%" stopColor="#ffc65c" />
                </linearGradient>
              </defs>
            </svg>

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
                  className="group relative z-10 flex flex-col items-center p-1 focus:outline-none"
                >
                  <span
                    className={`rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'h-3.5 w-3.5 bg-[#ffc65c] shadow-[0_0_14px_rgba(255,198,92,0.95)] ring-2 ring-[#ffe094]/60'
                        : isVisited
                          ? 'h-2.5 w-2.5 border border-[#ffc65c]/65 bg-[#111528] group-hover:scale-125 group-hover:bg-[#ffc65c]/70'
                          : 'h-2.5 w-2.5 border border-[#fbf3e4]/40 bg-[#111528] group-hover:scale-125 group-hover:border-[#fbf3e4]'
                    }`}
                  />
                  <span className="pointer-events-none absolute bottom-full mb-2.5 hidden whitespace-nowrap rounded-full border border-[#ffc65c]/25 bg-[#0c1020]/95 px-2.5 py-1 text-[11px] font-semibold text-[#fbf3e4] shadow-xl group-hover:block">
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
            className="rounded-full p-1.5 text-[#fbf3e4] transition hover:bg-white/10 hover:text-[#ffc65c] disabled:opacity-30"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </nav>

      {/* Contact / Legacy Modal — Common Unity Lantern-Navy Theme */}
      {modalMode !== 'closed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070912]/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalMode('closed')}
        >
          <div
            className="cu-story-card relative w-full max-w-lg p-7 text-[#fbf3e4] sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalMode('closed')}
              aria-label="Close"
              className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#dfd5c3] transition hover:border-[#ffc65c]/40 hover:text-[#fbf3e4]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffc65c]">
              <Flame className="h-3.5 w-3.5" />
              <span>Common Unity</span>
            </p>
            <h2
              className="mt-2 text-3xl font-normal text-[#fbf3e4]"
              style={{ fontFamily: 'var(--cu-font-display)' }}
            >
              {modalMode === 'legacy' ? data.site.legacy.heading : data.site.contact.heading}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#dfd5c3] sm:text-base">
              {modalMode === 'legacy' ? data.site.legacy.body : data.site.contact.body}
            </p>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-[#ffc65c]/20 bg-[#171d36]/80 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`mailto:${data.site.contact.email}`}
                  className="inline-flex items-center gap-2 font-medium text-[#ffc65c] hover:underline"
                >
                  <Mail className="h-4 w-4" />
                  <span>{data.site.contact.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(data.site.contact.email)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[#dfd5c3] transition hover:border-[#ffc65c]/40 hover:text-[#fbf3e4]"
                >
                  {copiedValue === data.site.contact.email ? (
                    <>
                      <Check className="h-3 w-3 text-[#8fd19e]" />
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
                  className="inline-flex items-center gap-2 font-medium text-[#7cc8ee] hover:underline"
                >
                  <Phone className="h-4 w-4" />
                  <span>{data.site.contact.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(data.site.contact.phone)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[#dfd5c3] transition hover:border-[#7cc8ee]/40 hover:text-[#fbf3e4]"
                >
                  {copiedValue === data.site.contact.phone ? (
                    <>
                      <Check className="h-3 w-3 text-[#8fd19e]" />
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
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ffc65c] hover:underline"
                >
                  <span>{data.site.legacy.link}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalMode('contact')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ffc65c] hover:underline"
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
