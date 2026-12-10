import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ArchitecturalCalloutConfig, RoomSurfaceId } from '../../data/showroomCatalog';

interface ArchitecturalCalloutProps {
  callout: ArchitecturalCalloutConfig;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  isActive: boolean;
  visible: boolean;
  onHoverMarker: (surface: RoomSurfaceId | null) => void;
  onSelectMarker: (surface: RoomSurfaceId) => void;
}

export function ArchitecturalCallout({
  callout,
  anchorRef,
  isActive,
  visible,
  onHoverMarker,
  onSelectMarker,
}: ArchitecturalCalloutProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Subtle fade + horizontal slide when the user interacts with the architectural feature
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      el.style.opacity = isActive ? '1' : '0';
      return;
    }

    const tween = gsap.to(el, {
      opacity: isActive ? 1 : 0,
      x: isActive ? 0 : callout.align === 'right' ? -6 : 6,
      duration: isActive ? 0.32 : 0.22,
      ease: 'power2.out',
    });

    return () => {
      tween.kill();
    };
  }, [isActive, callout.align]);

  return (
    <div
      ref={anchorRef}
      style={{
        transform: 'translate3d(-9999px, -9999px, 0)',
        display: visible ? 'block' : 'none',
      }}
      className="group/callout absolute top-0 left-0 z-20 pointer-events-none will-change-transform"
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center select-none pointer-events-auto">
        {/* Subtle Architectural Point Indicator (44px touch target on mobile, 20px crisp pin visually) */}
        <button
          type="button"
          onMouseEnter={() => onHoverMarker(callout.surface)}
          onMouseLeave={() => onHoverMarker(null)}
          onFocus={() => onHoverMarker(callout.surface)}
          onBlur={() => onHoverMarker(null)}
          onClick={(e) => {
            e.stopPropagation();
            onSelectMarker(callout.surface);
          }}
          aria-label={`${callout.label} — ${callout.detail}`}
          className="inline-flex items-center justify-center w-10 h-10 sm:w-7 sm:h-7 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-full border transition-all duration-200 ${
              isActive
                ? 'bg-[#140F0C]/90 border-accent-blue scale-110'
                : 'bg-white/65 border-[#140F0C]/35 hover:border-accent-blue hover:bg-[#140F0C]/80'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                isActive ? 'bg-accent-blue' : 'bg-[#140F0C]/75'
              }`}
            />
          </span>
        </button>

        {/* Subtle Architectural Label Fading In on Interaction */}
        <div
          ref={cardRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 flex items-center gap-1.5 sm:gap-2 left-full ml-1 sm:ml-2 flex-row text-left group-data-[flip=left]/callout:left-auto group-data-[flip=left]/callout:right-full group-data-[flip=left]/callout:ml-0 group-data-[flip=left]/callout:mr-1 sm:group-data-[flip=left]/callout:mr-2 group-data-[flip=left]/callout:flex-row-reverse group-data-[flip=left]/callout:text-right"
        >
          <span aria-hidden="true" className="hidden sm:block w-5 h-px bg-[#140F0C]/45 shrink-0" />
          <div className="max-w-[min(14rem,calc(100vw-4.5rem))] px-2.5 py-1.5 rounded-sm bg-[#140F0C]/88 border border-white/18 text-white shadow-sm">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-accent-blue leading-none">
              {callout.code}
            </span>
            <span className="block font-title text-[11px] font-medium tracking-wide text-white leading-tight mt-0.5 truncate">
              {callout.label}
            </span>
            <span className="block font-body text-[10px] text-white/68 leading-tight truncate">
              {callout.detail}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
