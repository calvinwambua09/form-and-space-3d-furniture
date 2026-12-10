import React from 'react';
import { MagneticButton } from '../Motion/MagneticButton';

interface HeroProps {
  visible: boolean;
  onEnterShowroom: () => void;
  onExploreCollection: () => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

const HEADLINE_WORDS = ['REDEFINE', 'YOUR', 'SPACE.'];

export function Hero({
  visible,
  onEnterShowroom,
  onExploreCollection,
  scrollContainerRef,
}: HeroProps) {
  if (!visible) return null;

  return (
    <div
      ref={(node) => {
        if (scrollContainerRef) {
          scrollContainerRef.current = node;
        }
      }}
      className="relative z-20 w-full pointer-events-none transition-opacity duration-150"
    >
      <div className="relative z-10 w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-8">
        <div className="max-w-xl min-w-0 flex flex-col gap-2.5 sm:gap-3.5 pointer-events-auto">
          <span className="font-label text-label-sm uppercase tracking-[0.22em] text-accent-blue-glow/95">
            Architectural Furniture · Live 3D Pavilion
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-display-xl text-white tracking-tight text-balance flex flex-wrap gap-x-2.5 sm:gap-x-4 gap-y-0.5 sm:gap-y-1 drop-shadow-[0_2px_14px_rgba(14,10,8,0.45)]">
            {HEADLINE_WORDS.map((word) => (
              <span key={word} className="inline-block">
                {word}
              </span>
            ))}
          </h1>

          <p className="font-body text-body-md sm:text-body-lg text-[#F6F3EE]/95 max-w-md text-pretty [@media(max-height:480px)]:text-body-sm">
            Experience sculpted living furniture, curated wall artifacts, and bespoke room finishes in real-time 3D.
          </p>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
            <MagneticButton
              type="button"
              strength={0.26}
              onClick={onExploreCollection}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-7 py-2.5 sm:py-3.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg uppercase tracking-widest hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              <span>Explore Collection</span>
            </MagneticButton>

            <MagneticButton
              type="button"
              strength={0.26}
              onClick={onEnterShowroom}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-7 py-2.5 sm:py-3.5 rounded-sm border border-white/65 bg-[#140F0C]/80 text-white font-label text-label-lg uppercase tracking-widest hover:bg-[#140F0C] hover:border-accent-blue transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              <span className="material-symbols-outlined text-title-md text-accent-blue" aria-hidden="true">
                view_in_ar
              </span>
              <span>Enter Showroom</span>
            </MagneticButton>
          </div>
        </div>

        <div className="hidden md:flex flex-col items-center gap-2 pb-1 pointer-events-none">
          <span className="font-label text-label-sm uppercase tracking-widest text-white/85">
            Scroll or Orbit
          </span>
          <div className="w-px h-10 bg-white/30 overflow-hidden relative">
            <div className="w-full h-5 bg-accent-blue-glow animate-scroll-line" />
          </div>
        </div>
      </div>
    </div>
  );
}
