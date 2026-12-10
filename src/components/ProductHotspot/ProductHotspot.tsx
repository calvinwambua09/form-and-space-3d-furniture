import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SHOWROOM_PRODUCTS, type ProductId } from '../../data/showroomCatalog';

interface ProductHotspotProps {
  productId: ProductId;
  isSelected: boolean;
  isHovered: boolean;
  visible: boolean;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (id: ProductId) => void;
}

export function ProductHotspot({
  productId,
  isSelected,
  isHovered,
  visible,
  anchorRef,
  onSelect,
}: ProductHotspotProps) {
  const product = SHOWROOM_PRODUCTS[productId];
  const innerRef = useRef<HTMLDivElement | null>(null);
  const tagRef = useRef<HTMLButtonElement | null>(null);

  // Animation 2: Animate product hotspots gently into view when visible
  useEffect(() => {
    const inner = innerRef.current;
    if (!visible || !inner || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      inner,
      { scale: 0.65, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [visible, productId]);

  // Smooth label entrance when hovered or selected
  useEffect(() => {
    const tag = tagRef.current;
    if (!(isHovered || isSelected) || !tag || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      tag,
      { x: -6, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [isHovered, isSelected]);

  return (
    <div
      ref={anchorRef}
      style={{
        transform: 'translate3d(-9999px, -9999px, 0)',
        display: visible ? 'block' : 'none',
      }}
      className="group/anchor absolute top-0 left-0 z-20 pointer-events-none will-change-transform"
    >
      <div
        ref={innerRef}
        className="relative -translate-x-1/2 -translate-y-1/2 flex items-center select-none pointer-events-auto"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(productId);
          }}
          aria-label={`Inspect ${product.name}`}
          aria-pressed={isSelected}
          className="group relative inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-full"
        >
          <span
            className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-transform duration-150 ${
              isSelected
                ? 'bg-light-primary border-accent-blue scale-110'
                : 'bg-light-surface-container-lowest/95 border-accent-blue group-hover:scale-110'
            }`}
          >
            {!isSelected && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-accent-blue/80 animate-hotspot-ring pointer-events-none"
              />
            )}
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-accent-blue" />
          </span>
        </button>

        {(isHovered || isSelected) && (
          <button
            ref={tagRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(productId);
            }}
            className="absolute top-1/2 -translate-y-1/2 left-full ml-1.5 group-data-[flip=left]/anchor:left-auto group-data-[flip=left]/anchor:right-full group-data-[flip=left]/anchor:ml-0 group-data-[flip=left]/anchor:mr-1.5 max-w-[min(13.5rem,calc(100vw-4.5rem))] px-3 py-1.5 rounded-sm bg-light-surface-container-lowest/95 border border-light-outline-variant text-left shadow-sm cursor-pointer"
          >
            <span className="block font-title text-[12px] font-medium text-light-on-surface leading-tight truncate">
              {product.name}
            </span>
            <span className="block font-mono text-[10px] text-light-tertiary tabular-nums leading-tight mt-0.5 truncate">
              ${product.price.toLocaleString()} · Inspect
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
