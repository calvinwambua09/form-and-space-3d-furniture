import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  PLACEABLE_FURNITURE_CATALOG,
  ROOM_SCENES,
  type PlaceableFurnitureKey,
  type PlacedFurnitureItem,
  type RoomId,
} from '../../data/showroomCatalog';

interface AddFurnitureMenuProps {
  open: boolean;
  activeRoom: RoomId;
  placedInRoom: PlacedFurnitureItem[];
  onAddPiece: (key: PlaceableFurnitureKey) => void;
  onSelectPlaced: (instanceId: string) => void;
  onRemovePlaced: (instanceId: string) => void;
  onClose: () => void;
}

export function AddFurnitureMenu({
  open,
  activeRoom,
  placedInRoom,
  onAddPiece,
  onSelectPlaced,
  onRemovePlaced,
  onClose,
}: AddFurnitureMenuProps) {
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!open || !el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, x: -16, scale: 0.98 },
      { opacity: 1, x: 0, scale: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [open]);

  if (!open) return null;

  return (
    <aside
      ref={panelRef}
      aria-label="Add Furniture to Room"
      className="pointer-events-auto w-[min(370px,92vw)] max-h-[calc(100vh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-5 flex flex-col gap-4 shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            {ROOM_SCENES[activeRoom].label} · Spatial Studio
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 leading-snug">
            Add Furniture
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Place extra 3D pieces, then drag sliders or change finishes.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close add furniture panel"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <div className="flex flex-col gap-2.5">
        {PLACEABLE_FURNITURE_CATALOG.map((spec) => (
          <div
            key={spec.key}
            className="rounded-sm border border-light-outline-variant/70 bg-light-surface-container-low p-3 flex items-center justify-between gap-3 hover:border-light-primary transition-colors"
          >
            <div className="min-w-0">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
                {spec.category}
              </span>
              <h4 className="font-title text-[13px] font-medium text-light-on-surface truncate">
                {spec.name}
              </h4>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-0.5">
                {spec.dimensions} · ${spec.price.toLocaleString()}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAddPiece(spec.key)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                add
              </span>
              <span>Add</span>
            </button>
          </div>
        ))}
      </div>

      {placedInRoom.length > 0 && (
        <div className="pt-3 border-t border-light-outline-variant/60 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
              Added in {ROOM_SCENES[activeRoom].label}
            </span>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {placedInRoom.length}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            {placedInRoom.map((item, idx) => {
              const spec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === item.catalogKey);
              return (
                <div
                  key={item.instanceId}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm bg-light-surface-container border border-light-outline-variant/50"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPlaced(item.instanceId)}
                    className="text-left font-body text-body-sm text-light-on-surface hover:text-light-tertiary truncate cursor-pointer flex-1"
                  >
                    #{idx + 1} · {spec?.name ?? item.catalogKey}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePlaced(item.instanceId)}
                    aria-label={`Remove ${spec?.name ?? 'piece'}`}
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-light-on-surface-variant hover:text-light-error cursor-pointer shrink-0"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
