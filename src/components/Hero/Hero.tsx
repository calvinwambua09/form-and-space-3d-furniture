import { useEffect, useRef } from 'react';
import gsap from 'gsap';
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
  const rootRef = useRef<HTMLDivElement | null>(null);
  const introPlayedRef = useRef(false);

  // Animation 1: Immediate staggered headline reveal without blocking LCP behind WebGL sceneReady
  useEffect(() => {
    if (!visible || introPlayedRef.current) return;
    introPlayedRef.current = true;

    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from('[data-hero-word]', {
        yPercent: 45,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform',
      })
        .from(
          '[data-hero-sub]',
          {
            y: 12,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.45'
        )
        .from(
          '[data-hero-cta]',
          {
            y: 12,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.4'
        )
        .from(
          '[data-hero-cue]',
          {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
            clearProps: 'opacity',
          },
          '-=0.35'
        );
    }, rootRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (scrollContainerRef) {
          scrollContainerRef.current = node;
        }
      }}
      className="absolute inset-0 z-20 flex items-end pb-36 sm:pb-32 lg:pb-24 pt-20 sm:pt-28 [@media(max-height:520px)]:pt-16 [@media(max-height:520px)]:pb-16 pointer-events-none transition-opacity duration-150"
    >
      {/* Subtle bottom-left architectural legibility scrim keeping the 3D sofa and table crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#140F0C]/65 via-[#140F0C]/20 to-transparent pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-full md:w-2/3 bg-gradient-to-r from-[#140F0C]/45 via-[#140F0C]/10 to-transparent pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-8">
        <div className="max-w-xl min-w-0 flex flex-col gap-2.5 sm:gap-4 pointer-events-auto">
          <h1 className="font-display text-display-xl-mobile md:text-display-xl text-white tracking-tight text-balance flex flex-wrap gap-x-2.5 sm:gap-x-4 gap-y-0.5 sm:gap-y-1">
            {HEADLINE_WORDS.map((word) => (
              <span key={word} className="inline-block overflow-hidden align-bottom">
                <span data-hero-word className="inline-block will-change-transform">
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p
            data-hero-sub
            className="font-body text-body-lg text-[#F6F3EE] max-w-prose text-pretty [@media(max-height:480px)]:text-body-sm"
          >
            Experience furniture beyond the ordinary.
          </p>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-4">
            <MagneticButton
              data-hero-cta
              type="button"
              strength={0.26}
              onClick={onExploreCollection}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-7 py-2.5 sm:py-3.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg uppercase tracking-widest hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              <span>Explore Collection</span>
            </MagneticButton>

            <MagneticButton
              data-hero-cta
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

        <div data-hero-cue className="hidden md:flex flex-col items-center gap-2 pb-1 pointer-events-none">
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
