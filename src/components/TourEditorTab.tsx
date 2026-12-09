import { useRef, useState } from 'react';
import { Moon, Plus, Sun, Trash2 } from 'lucide-react';
import type { TimeMode, TourData, TourSpot } from '../types/content';

interface Props {
  tourDraft: TourData;
  selectedRoomIdx: number;
  onSelectRoom: (idx: number) => void;
  onChange: (next: TourData) => void;
}

export function TourEditorTab({
  tourDraft,
  selectedRoomIdx,
  onSelectRoom,
  onChange,
}: Props) {
  const currentRoom = tourDraft.rooms[selectedRoomIdx] || tourDraft.rooms[0];
  const [previewNight, setPreviewNight] = useState(false);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(
    currentRoom?.spots[0]?.id || null,
  );
  const [draggingSpotId, setDraggingSpotId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const selectedSpot =
    currentRoom?.spots.find((s) => s.id === selectedSpotId) || null;

  const updateCurrentRoom = (
    updater: (room: TourData['rooms'][number]) => TourData['rooms'][number],
  ) => {
    onChange({
      ...tourDraft,
      rooms: tourDraft.rooms.map((r, i) => (i === selectedRoomIdx ? updater(r) : r)),
    });
  };

  const updateSelectedSpot = (patch: Partial<TourSpot>) => {
    if (!selectedSpotId) return;
    updateCurrentRoom((room) => ({
      ...room,
      spots: room.spots.map((s) => (s.id === selectedSpotId ? { ...s, ...patch } : s)),
    }));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingSpotId || !canvasRef.current) return;
    if ((e.target as HTMLElement).closest('[data-spot-pin="true"]')) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    const newSpot: TourSpot = {
      id: `${currentRoom.id}-spot-${Date.now().toString(36)}`,
      x: Math.max(2, Math.min(98, x)),
      y: Math.max(2, Math.min(98, y)),
      title: 'New Story',
      body: 'Share what unfolds right here in the neighborhood sanctuary.',
      tag: 'Common Unity',
      time: currentRoom.imageNight ? (previewNight ? 'night' : 'day') : 'both',
    };
    updateCurrentRoom((room) => ({ ...room, spots: [...room.spots, newSpot] }));
    setSelectedSpotId(newSpot.id);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingSpotId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    const clampedX = Math.max(2, Math.min(98, x));
    const clampedY = Math.max(2, Math.min(98, y));
    updateCurrentRoom((room) => ({
      ...room,
      spots: room.spots.map((s) =>
        s.id === draggingSpotId ? { ...s, x: clampedX, y: clampedY } : s,
      ),
    }));
  };

  const removeSelectedSpot = () => {
    if (!selectedSpotId) return;
    updateCurrentRoom((room) => ({
      ...room,
      spots: room.spots.filter((s) => s.id !== selectedSpotId),
    }));
    setSelectedSpotId(null);
  };

  if (!currentRoom) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tourDraft.rooms.map((rm, idx) => (
            <button
              key={rm.id}
              type="button"
              onClick={() => {
                onSelectRoom(idx);
                setPreviewNight(false);
                setSelectedSpotId(rm.spots[0]?.id || null);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                idx === selectedRoomIdx
                  ? 'bg-daylight-pine text-daylight-bg dark:bg-hearthlight-amber dark:text-hearthlight-bg'
                  : 'border border-daylight-stone bg-daylight-surface text-daylight-ink dark:border-hearthlight-border dark:bg-hearthlight-surface dark:text-hearthlight-ink'
              }`}
            >
              {rm.name}
            </button>
          ))}
        </div>

        {currentRoom.imageNight && (
          <div className="inline-flex rounded-full border border-daylight-stone bg-daylight-surface p-1 dark:border-hearthlight-border dark:bg-hearthlight-surface">
            <button
              type="button"
              onClick={() => setPreviewNight(false)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                !previewNight
                  ? 'bg-daylight-pine text-daylight-bg dark:bg-hearthlight-amber dark:text-hearthlight-bg'
                  : 'text-daylight-muted dark:text-hearthlight-muted'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Day</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewNight(true)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                previewNight
                  ? 'bg-daylight-pine text-daylight-bg dark:bg-hearthlight-amber dark:text-hearthlight-bg'
                  : 'text-daylight-muted dark:text-hearthlight-muted'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Night</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between text-xs text-daylight-muted dark:text-hearthlight-muted">
            <span>
              Click anywhere on the scene to add a hotspot, or drag any glowing dot to reposition it.
            </span>
            <span className="font-mono">{currentRoom.spots.length} hotspots</span>
          </div>

          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={() => setDraggingSpotId(null)}
            onPointerLeave={() => setDraggingSpotId(null)}
            className="relative aspect-video w-full cursor-crosshair overflow-hidden rounded-3xl border border-daylight-stone bg-[#141935] shadow-inner dark:border-hearthlight-border"
          >
            {currentRoom.type === 'image' ? (
              <img
                src={
                  previewNight && currentRoom.imageNight
                    ? currentRoom.imageNight
                    : currentRoom.image
                }
                alt={currentRoom.name}
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#232a52] via-[#141935] to-[#0b0e20] text-sm text-[#FAF7F2]/70">
                Mycelial Network Canvas
              </div>
            )}

            {currentRoom.spots.map((spot) => {
              const isSelected = spot.id === selectedSpotId;
              const hiddenInPreview =
                currentRoom.imageNight &&
                spot.time &&
                spot.time !== 'both' &&
                spot.time !== (previewNight ? 'night' : 'day');

              return (
                <button
                  key={spot.id}
                  type="button"
                  data-spot-pin="true"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedSpotId(spot.id);
                    setDraggingSpotId(spot.id);
                  }}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  title={`${spot.title} (${spot.x}%, ${spot.y}%)`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 transition-transform active:cursor-grabbing ${
                    isSelected
                      ? 'z-20 h-6 w-6 scale-125 border-white bg-[#E8A849] shadow-[0_0_0_4px_rgba(232,168,73,0.45)]'
                      : 'z-10 h-4 w-4 border-white/90 bg-[#E8A849]/90 hover:scale-110'
                  } ${hiddenInPreview ? 'opacity-30' : 'opacity-100'}`}
                />
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 rounded-2xl border border-daylight-stone bg-daylight-card p-4 dark:border-hearthlight-border dark:bg-hearthlight-card sm:grid-cols-2">
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Room Name
              <input
                type="text"
                value={currentRoom.name}
                onChange={(e) =>
                  updateCurrentRoom((room) => ({ ...room, name: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-1.5 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </label>
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
              Room Kicker
              <input
                type="text"
                value={currentRoom.kicker}
                onChange={(e) =>
                  updateCurrentRoom((room) => ({ ...room, kicker: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-1.5 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </label>
            <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted sm:col-span-2">
              Room Intro
              <textarea
                rows={2}
                value={currentRoom.intro}
                onChange={(e) =>
                  updateCurrentRoom((room) => ({ ...room, intro: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-1.5 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
              />
            </label>
          </div>
        </div>

        <div className="rounded-3xl border border-daylight-stone bg-daylight-card p-5 dark:border-hearthlight-border dark:bg-hearthlight-card">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-medium">Hotspot Details</h3>
            <button
              type="button"
              onClick={() => {
                const fresh: TourSpot = {
                  id: `${currentRoom.id}-spot-${Date.now().toString(36)}`,
                  x: 50,
                  y: 50,
                  title: 'New Story',
                  body: 'Share what unfolds here.',
                  tag: 'Common Unity',
                  time: 'both',
                };
                updateCurrentRoom((room) => ({
                  ...room,
                  spots: [...room.spots, fresh],
                }));
                setSelectedSpotId(fresh.id);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-daylight-surface px-3 py-1 text-xs font-semibold text-daylight-pine dark:bg-hearthlight-surface dark:text-hearthlight-amber"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          {selectedSpot ? (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                Title
                <input
                  type="text"
                  value={selectedSpot.title}
                  onChange={(e) => updateSelectedSpot({ title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
                />
              </label>
              <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                Tag / Logos
                <input
                  type="text"
                  value={selectedSpot.tag || ''}
                  onChange={(e) => updateSelectedSpot({ tag: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
                />
              </label>
              <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                Story Text
                <textarea
                  rows={4}
                  value={selectedSpot.body}
                  onChange={(e) => updateSelectedSpot({ body: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3 py-2 text-sm dark:border-hearthlight-border dark:bg-hearthlight-bg"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                  X (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={selectedSpot.x}
                    onChange={(e) =>
                      updateSelectedSpot({ x: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-2.5 py-1.5 text-xs dark:border-hearthlight-border dark:bg-hearthlight-bg"
                  />
                </label>
                <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                  Y (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={selectedSpot.y}
                    onChange={(e) =>
                      updateSelectedSpot({ y: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-2.5 py-1.5 text-xs dark:border-hearthlight-border dark:bg-hearthlight-bg"
                  />
                </label>
                <label className="block text-xs font-semibold text-daylight-muted dark:text-hearthlight-muted">
                  Time
                  <select
                    value={selectedSpot.time || 'both'}
                    onChange={(e) =>
                      updateSelectedSpot({ time: e.target.value as TimeMode })
                    }
                    className="mt-1 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-2 py-1.5 text-xs dark:border-hearthlight-border dark:bg-hearthlight-bg"
                  >
                    <option value="both">Both</option>
                    <option value="day">Day</option>
                    <option value="night">Night</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={removeSelectedSpot}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-daylight-stone px-3.5 py-1.5 text-xs font-medium text-daylight-muted transition hover:border-red-400 hover:text-red-500 dark:border-hearthlight-border dark:text-hearthlight-muted"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Hotspot</span>
              </button>
            </div>
          ) : (
            <p className="mt-4 text-sm text-daylight-muted dark:text-hearthlight-muted">
              Select a glowing dot on the canvas or click the image to add a new story.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
