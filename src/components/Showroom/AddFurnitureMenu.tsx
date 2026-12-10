import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  PLACEABLE_FURNITURE_CATALOG,
  ROOM_SCENES,
  type PlaceableFurnitureKey,
  type PlacedFurnitureItem,
  type RoomId,
} from '../../data/showroomCatalog';

export type CatalogPlacementFilter = 'all' | 'floor' | 'wall';

interface AddFurnitureMenuProps {
  open: boolean;
  activeRoom: RoomId;
  initialFilter?: CatalogPlacementFilter;
  placedInRoom: PlacedFurnitureItem[];
  onAddPiece: (key: PlaceableFurnitureKey) => void;
  onSelectPlaced: (instanceId: string) => void;
  onRemovePlaced: (instanceId: string) => void;
  onClose: () => void;
}

const FILTER_TABS: Array<{ id: CatalogPlacementFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'wall', label: 'Wall Art & Artifacts' },
  { id: 'floor', label: 'Furniture' },
];

export function AddFurnitureMenu({
  open,
  activeRoom,
  initialFilter = 'all',
  placedInRoom,
  onAddPiece,
  onSelectPlaced,
  onRemovePlaced,
  onClose,
}: AddFurnitureMenuProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const [filter, setFilter] = useState<CatalogPlacementFilter>(initialFilter);

  useEffect(() => {
    if (open) {
      setFilter(initialFilter);
    }
  }, [open, initialFilter]);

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

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return PLACEABLE_FURNITURE_CATALOG;
    return PLACEABLE_FURNITURE_CATALOG.filter((item) => item.placement === filter);
  }, [filter]);

  if (!open) return null;

  return (
    <aside
      ref={panelRef}
      aria-label="Add Furniture and Wall Artifacts"
      className="pointer-events-auto w-[min(24.5rem,calc(100vw-2rem))] max-h-[calc(100dvh-10.5rem)] sm:max-h-[calc(100dvh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 sm:gap-4 shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            {ROOM_SCENES[activeRoom].label} · Spatial Studio
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 leading-snug">
            {filter === 'wall' ? 'Wall Art & Artifacts' : 'Add Furniture & Art'}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Place sculptural furniture or mount gallery artworks &amp; artifacts onto any wall.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close add furniture and wall artifacts panel"
          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      {/* Filter Tabs: All / Wall Art & Artifacts / Furniture */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Catalog filter">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-light-primary text-light-on-primary font-semibold'
                  : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5">
        {filteredCatalog.map((spec) => (
          <div
            key={spec.key}
            className="rounded-sm border border-light-outline-variant/70 bg-light-surface-container-low p-3 flex items-center justify-between gap-3 hover:border-light-primary transition-colors"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary truncate">
                  {spec.category}
                </span>
                {spec.placement === 'wall' && (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-tertiary border border-light-outline-variant/60 shrink-0">
                    Wall
                  </span>
                )}
              </div>
              <h4 className="font-title text-[13px] font-medium text-light-on-surface truncate mt-0.5">
                {spec.name}
              </h4>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-0.5">
                {spec.dimensions} · ${spec.price.toLocaleString()}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAddPiece(spec.key)}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                add
              </span>
              <span>{spec.placement === 'wall' ? 'Hang' : 'Add'}</span>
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
