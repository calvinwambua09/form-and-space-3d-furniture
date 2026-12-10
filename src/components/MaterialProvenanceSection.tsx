import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MATERIAL_PROVENANCE } from '../data/showroomCatalog';

gsap.registerPlugin(ScrollTrigger);

export function MaterialProvenanceSection() {
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const isSmallViewport = window.innerWidth < 768;
    const headingOffset = isSmallViewport ? 14 : 22;
    const cardOffset = isSmallViewport ? 16 : 28;
    const duration = isSmallViewport ? 0.55 : 0.72;

    const ctx = gsap.context(() => {
      gsap.from('[data-prov-heading]', {
        y: headingOffset,
        opacity: 0,
        duration,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('[data-prov-card]', {
        y: cardOffset,
        opacity: 0,
        duration,
        stagger: isSmallViewport ? 0.06 : 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="py-12 sm:py-section bg-light-surface">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        <div data-prov-heading className="max-w-xl mb-10 sm:mb-12">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Material Provenance
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-2 text-balance">
            Honest surfaces that age with the architecture.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
          {MATERIAL_PROVENANCE.map((mat) => {
            const expanded = activeCode === mat.code;
            return (
              <button
                data-prov-card
                key={mat.code}
                type="button"
                onClick={() => setActiveCode(expanded ? null : mat.code)}
                className="min-w-0 text-left p-5 sm:p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant/50 hover:border-light-primary hover:-translate-y-1 transition-all duration-200 flex flex-col gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
              >
                <div className="flex items-center justify-between gap-3 w-full">
                  <span className="font-mono text-mono-sm text-light-secondary">{mat.code}</span>
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full border border-light-outline-variant shrink-0"
                    style={{ backgroundColor: mat.swatchHex }}
                  />
                </div>
                <h3 className="font-headline text-headline-md text-light-on-surface">{mat.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {mat.description}
                </p>
                <div className="pt-2 mt-auto border-t border-light-outline-variant/40 w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-light-secondary">
                  <span className="font-mono text-mono-sm">{mat.origin}</span>
                  <span className="font-mono text-mono-sm">{mat.textureNote}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
