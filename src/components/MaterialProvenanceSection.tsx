import { useState } from 'react';
import { MATERIAL_PROVENANCE } from '../data/showroomCatalog';
import { useRevealInView } from '../hooks/useRevealInView';
import atelierCraftImg from '../assets/images/philosophy_atelier_craft_1796925529148.webp';
import livingShowcaseImg from '../assets/images/pavilion_living_showcase_1796925527549.webp';

export function MaterialProvenanceSection() {
  const [activeCode, setActiveCode] = useState<string>(MATERIAL_PROVENANCE[0].code);
  const { ref: sectionRef, visible: revealed } = useRevealInView<HTMLElement>(0.08);

  const revealClass = `transition-[opacity,transform] duration-500 ease-out ${
    revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
  }`;

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="Design Philosophy and Material Provenance"
      className="py-14 sm:py-section bg-light-surface border-t border-light-outline-variant/45"
    >
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Asymmetric Philosophy Statement + Layered Atelier Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-12 sm:mb-16">
          <div className={`lg:col-span-6 flex flex-col gap-5 sm:gap-6 ${revealClass}`}>
            <span className="font-label text-label-md uppercase tracking-[0.22em] text-light-secondary">
              Design Philosophy · Material Provenance
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Honest surfaces that deepen with the architecture.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-xl">
              Every silhouette begins with unhurried proportion — heavy Normandy wool-alpaca bouclé,
              kiln-cured American black walnut, and unfilled Roman travertine selected to patina
              gracefully beside natural daylight.
            </p>

            {/* Clean Typographic Atelier Standards */}
            <div className="pt-4 border-t border-light-outline-variant/50 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              <div>
                <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest block">
                  01 · Upholstery
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  840 g/m² Wool Bouclé
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Milled in Normandy
                </span>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest block">
                  02 · Timber
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  FSC Black Walnut
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Zero-VOC natural oil
                </span>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest block">
                  03 · Stonework
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  Tivoli Travertine
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Vein-cut matte finish
                </span>
              </div>
            </div>
          </div>

          {/* Layered Overlapping Editorial Images + Translucent Manifesto Card */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-8 sm:col-span-8 neu-surface rounded-xl p-2 sm:p-3">
                <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8]">
                  <img
                    src={atelierCraftImg}
                    alt="Tactile architectural material study showing ivory French bouclé swatch, oiled smoked walnut block, and honed Tivoli travertine slab"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="col-span-4 flex flex-col gap-4">
                <div className="neu-surface rounded-xl p-1.5 sm:p-2">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8]">
                    <img
                      src={livingShowcaseImg}
                      alt="Architectural living room showing daylight across curved bouclé seating and travertine floor"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="neu-inset rounded-xl p-3.5 sm:p-4 text-left">
                  <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest block">
                    Atelier Origin
                  </span>
                  <span className="font-headline text-title-lg text-light-on-surface block mt-1">
                    Milan &amp; Los Angeles
                  </span>
                </div>
              </div>
            </div>

            {/* Layered Soft-Glass Quote Block (non-overlapping flow below on xs, subtly layered on sm+) */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:right-5 sm:max-w-xs neu-glass-panel rounded-lg p-4 sm:p-5">
              <p className="font-headline text-title-md text-light-on-surface text-pretty">
                “True luxury is quiet geometry measured against natural daylight.”
              </p>
              <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest block mt-2">
                Form &amp; Space Studio Archive
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Soft-Neumorphic Material Specimen Row */}
        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7 ${revealClass}`}
        >
          {MATERIAL_PROVENANCE.map((mat) => {
            const active = activeCode === mat.code;
            return (
              <button
                data-prov-card
                key={mat.code}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCode(mat.code)}
                className={`min-w-0 text-left p-5 sm:p-6 rounded-xl neu-surface neu-surface-hover transition-all duration-200 flex flex-col gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue ${
                  active ? 'ring-1 ring-light-tertiary/45' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 w-full">
                  <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest">
                    {mat.code} · {mat.origin}
                  </span>
                  <span className="neu-inset rounded-full p-1 inline-flex items-center justify-center shrink-0">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-light-outline-variant/70 block"
                      style={{ backgroundColor: mat.swatchHex }}
                    />
                  </span>
                </div>

                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {mat.title}
                </h3>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {mat.description}
                </p>

                <div className="pt-3 mt-auto border-t border-light-outline-variant/45 w-full flex flex-wrap items-center justify-between gap-2 text-light-secondary">
                  <span className="font-mono text-mono-sm">{mat.textureNote}</span>
                  <span
                    className={`font-label text-label-sm uppercase tracking-widest ${
                      active ? 'text-light-tertiary' : 'text-light-secondary'
                    }`}
                  >
                    {active ? 'Selected Sample' : 'Inspect Swatch'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
