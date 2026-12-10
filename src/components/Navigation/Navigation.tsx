import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { SoundscapeMode } from '../../audio/ambientSoundscape';
import { MagneticButton } from '../Motion/MagneticButton';

interface NavigationProps {
  inShowroomMode: boolean;
  isMuted: boolean;
  soundscapeMode: SoundscapeMode;
  onToggleMute: () => void;
  onEnterShowroom: () => void;
  onExitToHero: () => void;
}

export function Navigation({
  inShowroomMode,
  isMuted,
  soundscapeMode,
  onToggleMute,
  onEnterShowroom,
  onExitToHero,
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  const links = [
    { label: 'Home', href: '#home', action: onExitToHero },
    { label: 'Showroom', href: '#showroom', action: onEnterShowroom },
    { label: 'Collections', href: '#collections' },
    { label: 'About', href: '#about' },
  ];

  // Animation 1: Fade in navigation elements cleanly on mount
  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        y: -14,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('[data-nav-item]', {
        y: -8,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, barRef);

    return () => ctx.revert();
  }, []);

  // Close mobile drawer on Escape, outside tap, or resize to desktop breakpoint
  useEffect(() => {
    if (!mobileOpen || typeof window === 'undefined') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    mqDesktop.addEventListener('change', onMediaChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      mqDesktop.removeEventListener('change', onMediaChange);
    };
  }, [mobileOpen]);

  const modeLabel = soundscapeMode === 'piano' ? 'Soft Piano' : 'Room Tone';

  return (
    <header
      ref={headerRef}
      className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 lg:px-12 pt-3 sm:pt-5 pointer-events-none"
    >
      <div
        ref={barRef}
        className="max-w-7xl 2xl:max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-5 lg:gap-8 px-3.5 sm:px-5 py-2 sm:py-3 rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant/70 pointer-events-auto shadow-xs"
      >
        {/* Zone 1: Brand Wordmark */}
        <a
          data-nav-item
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onExitToHero();
            setMobileOpen(false);
          }}
          className="font-display text-[0.95rem] sm:text-title-lg tracking-[0.12em] sm:tracking-widest text-light-on-surface uppercase whitespace-nowrap min-w-0 truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-sm"
        >
          FORM &amp; SPACE
        </a>

        {/* Zone 2: Minimal Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6 lg:gap-8">
          {links.map((link) => (
            <a
              data-nav-item
              key={link.label}
              href={link.href}
              onClick={(e) => {
                if (link.action) {
                  e.preventDefault();
                  link.action();
                }
              }}
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Background Audio Mute Toggle + Magnetic Primary Action + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            data-nav-item
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            aria-label={
              isMuted
                ? `Unmute ${modeLabel} background soundscape`
                : `Mute ${modeLabel} background soundscape`
            }
            title={isMuted ? `Play ${modeLabel} soundscape` : `Mute ${modeLabel} soundscape`}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0 px-2.5 sm:px-3 py-2 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue ${
              !isMuted
                ? 'border-light-primary/40 bg-light-surface-container-low text-light-on-surface'
                : 'border-light-outline-variant/80 bg-transparent text-light-on-surface-variant hover:border-light-primary/50 hover:text-light-on-surface'
            }`}
          >
            {!isMuted ? (
              <span
                className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center"
                aria-hidden="true"
              >
                <span className="w-[2px] h-full bg-accent-blue rounded-full origin-bottom animate-audio-bar-1" />
                <span className="w-[2px] h-full bg-light-primary rounded-full origin-bottom animate-audio-bar-2" />
                <span className="w-[2px] h-full bg-accent-blue rounded-full origin-bottom animate-audio-bar-3" />
              </span>
            ) : (
              <span
                className="material-symbols-outlined text-body-md text-light-on-surface-variant"
                aria-hidden="true"
              >
                volume_off
              </span>
            )}
            <span className="hidden sm:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>

          <MagneticButton
            data-nav-item
            type="button"
            strength={0.22}
            onClick={inShowroomMode ? onExitToHero : onEnterShowroom}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
          >
            <span
              className="material-symbols-outlined text-body-md text-accent-blue"
              aria-hidden="true"
            >
              view_in_ar
            </span>
            <span>{inShowroomMode ? 'Hero View' : 'Enter Showroom'}</span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/98 border border-light-outline-variant p-3.5 sm:p-4 pointer-events-auto shadow-md">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-1.5">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  setMobileOpen(false);
                  if (link.action) {
                    e.preventDefault();
                    link.action();
                  }
                }}
                className="min-h-[44px] flex items-center px-3 py-2.5 rounded-sm font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={!isMuted}
              className="min-h-[44px] px-3 py-2.5 rounded-sm border border-light-outline-variant/80 flex items-center justify-between gap-2 font-label text-label-md uppercase tracking-widest text-light-on-surface cursor-pointer"
            >
              <span className="truncate">Soundscape ({modeLabel})</span>
              <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                {isMuted ? 'Muted' : 'Playing'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (inShowroomMode) {
                  onExitToHero();
                } else {
                  onEnterShowroom();
                }
              }}
              className="mt-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                view_in_ar
              </span>
              <span>{inShowroomMode ? 'Hero View' : 'Enter Showroom'}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
