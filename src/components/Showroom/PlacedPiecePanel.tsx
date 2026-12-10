import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  FINISH_OPTIONS,
  PLACEABLE_FURNITURE_CATALOG,
  WALL_ART_EDITIONS,
  type FinishId,
  type PlacedFurnitureItem,
  type WallMountSide,
} from '../../data/showroomCatalog';

interface PlacedPiecePanelProps {
  item: PlacedFurnitureItem;
  onUpdate: (instanceId: string, patch: Partial<PlacedFurnitureItem>) => void;
  onDuplicate: (item: PlacedFurnitureItem) => void;
  onRemove: (instanceId: string) => void;
  onClose: () => void;
}

export function PlacedPiecePanel({
  item,
  onUpdate,
  onDuplicate,
  onRemove,
  onClose,
}: PlacedPiecePanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: 14, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [item.instanceId]);

  const spec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === item.catalogKey);
  if (!spec) return null;

  const isWall = spec.placement === 'wall';
  const wallSide: WallMountSide = item.wallSide ?? 'back';
  const activeFinish = FINISH_OPTIONS[item.finishId];
  const supportsArtEdition =
    item.catalogKey === 'wall-triptych' || item.catalogKey === 'monolith-canvas';
  const activeArtStyle = item.artStyleId ?? spec.defaultArtStyle ?? 'bas-relief';

  const handleSwitchWall = (nextWall: WallMountSide) => {
    if (nextWall === wallSide) return;
    if (nextWall === 'left') {
      onUpdate(item.instanceId, {
        wallSide: 'left',
        z: 1.45,
        rotY: Math.PI / 2,
      });
    } else {
      onUpdate(item.instanceId, {
        wallSide: 'back',
        x: 1.45,
        rotY: 0,
      });
    }
  };

  return (
    <aside
      ref={panelRef}
      aria-label={`${spec.name} editor`}
      className="pointer-events-auto w-[min(24.5rem,calc(100vw-2rem))] max-h-[calc(100dvh-10.5rem)] sm:max-h-[calc(100dvh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 sm:gap-4 shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            {isWall ? 'Mounted Artifact' : 'Added Piece'} · {spec.category}
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 leading-snug">
            {spec.name}
          </h3>
          <p className="font-mono text-mono-sm text-light-secondary tabular-nums mt-0.5">
            {spec.dimensions} · ${spec.price.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close added piece inspector"
          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
        {spec.description}
      </p>

      {/* Artwork Motif Picker for Canvas & Triptych Wall Artifacts */}
      {supportsArtEdition && (
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Artwork Edition
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {WALL_ART_EDITIONS.map((edition) => {
              const selected = activeArtStyle === edition.id;
              return (
                <button
                  key={edition.id}
                  type="button"
                  onClick={() => onUpdate(item.instanceId, { artStyleId: edition.id })}
                  aria-pressed={selected}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-light-primary bg-light-surface-container text-light-on-surface font-medium'
                      : 'border-light-outline-variant/60 text-light-on-surface-variant hover:border-light-primary'
                  }`}
                >
                  <span className="flex items-center -space-x-1 shrink-0" aria-hidden="true">
                    {edition.palette.map((hex, idx) => (
                      <span
                        key={idx}
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span className="font-body text-[12px] truncate">{edition.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Finish / Frame Selector */}
      <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary shrink-0">
            {isWall ? 'Frame / Material' : 'Finish'}
          </span>
          <span className="font-body text-body-sm text-light-on-surface truncate">
            {activeFinish.name}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {spec.availableFinishes.map((fid: FinishId) => {
            const option = FINISH_OPTIONS[fid];
            const selected = fid === item.finishId;
            return (
              <button
                key={fid}
                type="button"
                onClick={() => onUpdate(item.instanceId, { finishId: fid })}
                aria-label={`Apply ${option.name}`}
                aria-pressed={selected}
                title={option.name}
                className={`w-9 h-9 sm:w-7 sm:h-7 rounded-full border transition-all duration-200 cursor-pointer ${
                  selected
                    ? 'border-light-primary ring-2 ring-accent-blue scale-110'
                    : 'border-light-outline-variant hover:scale-105'
                }`}
                style={{ backgroundColor: option.swatchHex }}
              />
            );
          })}
        </div>
      </div>

      {/* Placement Controls (Wall Mount vs Floor) */}
      {isWall ? (
        <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant/60">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
              Wall Placement
            </span>
            <div className="inline-flex items-center rounded-sm border border-light-outline-variant/70 overflow-hidden">
              {(['back', 'left'] as WallMountSide[]).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => handleSwitchWall(side)}
                  aria-pressed={wallSide === side}
                  className={`px-2.5 py-1 font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer ${
                    wallSide === side
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {side === 'back' ? 'Back Wall' : 'Left Wall'}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-20">Along Wall</span>
            <input
              type="range"
              min={wallSide === 'back' ? -2.55 : -1.6}
              max={wallSide === 'back' ? 1.95 : 2.75}
              step={0.05}
              value={wallSide === 'back' ? item.x : item.z}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdate(item.instanceId, wallSide === 'back' ? { x: v } : { z: v });
              }}
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-20">Height</span>
            <input
              type="range"
              min={1.15}
              max={2.75}
              step={0.05}
              value={item.y ?? 2.02}
              onChange={(e) => onUpdate(item.instanceId, { y: Number(e.target.value) })}
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>
        </div>
      ) : (
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Position &amp; Angle
          </span>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-16">Left / Right</span>
            <input
              type="range"
              min={-2.4}
              max={2.4}
              step={0.05}
              value={item.x}
              onChange={(e) => onUpdate(item.instanceId, { x: Number(e.target.value) })}
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-16">Depth</span>
            <input
              type="range"
              min={-2.0}
              max={2.4}
              step={0.05}
              value={item.z}
              onChange={(e) => onUpdate(item.instanceId, { z: Number(e.target.value) })}
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-16">Rotate</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={Math.round((item.rotY * 180) / Math.PI)}
              onChange={(e) =>
                onUpdate(item.instanceId, { rotY: (Number(e.target.value) * Math.PI) / 180 })
              }
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>
        </div>
      )}

      <footer className="pt-2 border-t border-light-outline-variant/60 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onDuplicate(item)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            content_copy
          </span>
          <span>Duplicate</span>
        </button>

        <button
          type="button"
          onClick={() => onRemove(item.instanceId)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-light-error/40 text-light-error hover:bg-light-error-container/40 font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            delete
          </span>
          <span>Remove</span>
        </button>
      </footer>
    </aside>
  );
}
