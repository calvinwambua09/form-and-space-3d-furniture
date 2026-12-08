import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  FINISH_OPTIONS,
  SHOWROOM_PRODUCTS,
  type FinishId,
  type FurnitureTransform,
  type ProductId,
} from '../../data/showroomCatalog';
import { MagneticButton } from '../Motion/MagneticButton';

interface ProductPanelProps {
  productId: ProductId | null;
  activeFinishId: FinishId;
  transform: FurnitureTransform;
  onSelectFinish: (productId: ProductId, finishId: FinishId) => void;
  onUpdateTransform: (productId: ProductId, next: FurnitureTransform) => void;
  onFocusCamera: (productId: ProductId) => void;
  onClose: () => void;
}

export function ProductPanel({
  productId,
  activeFinishId,
  transform,
  onSelectFinish,
  onUpdateTransform,
  onFocusCamera,
  onClose,
}: ProductPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const finishLabelRef = useRef<HTMLSpanElement | null>(null);

  // Animation 2 & 4: Introduce product details smoothly when selected or switched
  useEffect(() => {
    const el = panelRef.current;
    if (!productId || !el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 16, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
      gsap.from('[data-panel-row]', {
        y: 8,
        opacity: 0,
        duration: 0.35,
        stagger: 0.045,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, panelRef);

    return () => ctx.revert();
  }, [productId]);

  // Animation 4: Animated material selection cross-fade
  useEffect(() => {
    const label = finishLabelRef.current;
    if (!productId || !label || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      label,
      { opacity: 0.35, x: 4 },
      { opacity: 1, x: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [activeFinishId, productId]);

  if (!productId) return null;

  const product = SHOWROOM_PRODUCTS[productId];
  const activeFinish = FINISH_OPTIONS[activeFinishId];
  const isModified = transform.x !== 0 || transform.z !== 0 || transform.rotY !== 0;

  return (
    <aside
      ref={panelRef}
      aria-label={`${product.name} details`}
      className="pointer-events-auto w-80 sm:w-96 max-h-[calc(100vh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-4 shadow-md"
    >
      <header data-panel-row className="flex items-start justify-between gap-3">
        <div>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            {product.category}
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 leading-snug">
            {product.name}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">{product.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close product panel"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <p data-panel-row className="font-body text-body-sm text-light-on-surface-variant text-pretty">
        {product.description}
      </p>

      <div
        data-panel-row
        className="grid grid-cols-2 gap-3 py-3 border-y border-light-outline-variant/60"
      >
        <div>
          <span className="block font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Dimensions
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
            {product.dimensions}
          </span>
        </div>
        <div>
          <span className="block font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Edition Price
          </span>
          <span className="font-mono text-title-md text-light-on-surface tabular-nums">
            ${product.price.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Material Finish Switcher updating live 3D mesh */}
      <div data-panel-row className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Finish
          </span>
          <span
            ref={finishLabelRef}
            className="font-body text-body-sm text-light-on-surface truncate"
          >
            {activeFinish.name}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {product.availableFinishes.map((fid) => {
            const option = FINISH_OPTIONS[fid];
            const selected = fid === activeFinishId;
            return (
              <button
                key={fid}
                type="button"
                onClick={() => onSelectFinish(product.id, fid)}
                aria-label={`Apply ${option.name} finish`}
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

      {/* Room Placement Editor (reposition & rotate primary furniture in the room) */}
      {(product.id === 'lune-sofa' ||
        product.id === 'walnut-table' ||
        product.id === 'atelier-bed' ||
        product.id === 'monolith-dining-table') && (
        <div
          data-panel-row
          className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
              Room Placement
            </span>
            {isModified && (
              <button
                type="button"
                onClick={() => onUpdateTransform(product.id, { x: 0, z: 0, rotY: 0 })}
                className="font-mono text-mono-sm text-light-tertiary hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-16">Left / Right</span>
            <input
              type="range"
              min={-0.9}
              max={0.9}
              step={0.05}
              value={transform.x}
              onChange={(e) =>
                onUpdateTransform(product.id, { ...transform, x: Number(e.target.value) })
              }
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
            <span className="font-mono text-mono-sm w-16">Depth</span>
            <input
              type="range"
              min={-0.8}
              max={0.8}
              step={0.05}
              value={transform.z}
              onChange={(e) =>
                onUpdateTransform(product.id, { ...transform, z: Number(e.target.value) })
              }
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
              value={Math.round((transform.rotY * 180) / Math.PI)}
              onChange={(e) =>
                onUpdateTransform(product.id, {
                  ...transform,
                  rotY: (Number(e.target.value) * Math.PI) / 180,
                })
              }
              className="flex-1 accent-light-primary cursor-pointer"
            />
          </label>
        </div>
      )}

      <footer data-panel-row className="pt-1 flex items-center gap-2.5">
        <MagneticButton
          type="button"
          strength={0.2}
          onClick={() => onFocusCamera(product.id)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
            center_focus_strong
          </span>
          <span>Focus Piece</span>
        </MagneticButton>
      </footer>
    </aside>
  );
}
