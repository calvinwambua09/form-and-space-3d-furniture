import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MagneticButton } from '../Motion/MagneticButton';

interface NavigationProps {
  inShowroomMode: boolean;
  onEnterShowroom: () => void;
  onExitToHero: () => void;
}

export function Navigation({
  inShowroomMode,
  onEnterShowroom,
  onExitToHero,
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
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

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-12 pt-4 sm:pt-5 pointer-events-none">
      <div
        ref={barRef}
        className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-5 py-3 rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant/70 pointer-events-auto shadow-xs"
      >
        {/* Zone 1: Brand Wordmark */}
        <a
          data-nav-item
          href="#home"
          onClick={() => {
            onExitToHero();
            setMobileOpen(false);
          }}
          className="font-display text-title-lg tracking-widest text-light-on-surface uppercase whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-sm"
        >
          FORM &amp; SPACE
        </a>

        {/* Zone 2: Minimal Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <a
              data-nav-item
              key={link.label}
              href={link.href}
              onClick={() => {
                if (link.action) link.action();
              }}
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Magnetic Primary Action + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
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
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 rounded-md bg-light-surface-container-lowest/98 border border-light-outline-variant p-4 pointer-events-auto shadow-sm">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-2">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => {
                  setMobileOpen(false);
                  if (link.action) link.action();
                }}
                className="px-3 py-2.5 rounded-sm font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnterShowroom();
              }}
              className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest"
            >
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                view_in_ar
              </span>
              <span>Enter Showroom</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
