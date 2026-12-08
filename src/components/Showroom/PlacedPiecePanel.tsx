import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  FINISH_OPTIONS,
  PLACEABLE_FURNITURE_CATALOG,
  type FinishId,
  type PlacedFurnitureItem,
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

  const activeFinish = FINISH_OPTIONS[item.finishId];

  return (
    <aside
      ref={panelRef}
      aria-label={`${spec.name} editor`}
      className="pointer-events-auto w-80 sm:w-96 max-h-[calc(100vh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-5 flex flex-col gap-4 shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            Added Piece · {spec.category}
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
          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
        {spec.description}
      </p>

      {/* Finish Selector */}
      <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Finish
          </span>
          <span className="font-body text-body-sm text-light-on-surface truncate">
            {activeFinish.name}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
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
                className={`w-7 h-7 rounded-full border transition-all duration-200 cursor-pointer ${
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

      {/* Placement & Rotation Controls */}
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
