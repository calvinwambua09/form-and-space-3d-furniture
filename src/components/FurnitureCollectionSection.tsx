import { memo, useMemo, useState } from 'react';
import {
  FINISH_OPTIONS,
  ROOM_SCENES,
  SHOWROOM_PRODUCTS,
  type FinishId,
  type ProductId,
  type RoomId,
  type ShowroomProduct,
} from '../data/showroomCatalog';
import { MagneticButton } from './Motion/MagneticButton';
import { useRevealInView } from '../hooks/useRevealInView';
import livingShowcaseImg from '../assets/images/pavilion_living_showcase_1796925527549.webp';
import bedroomShowcaseImg from '../assets/images/pavilion_bedroom_showcase_1796925528015.webp';
import diningShowcaseImg from '../assets/images/pavilion_dining_showcase_1796925529229.webp';
import collectionSofaImg from '../assets/images/collection_sofa_studio_1796925528863.webp';
import collectionWallArtImg from '../assets/images/collection_wall_artifacts_1796925529220.webp';
import atelierCraftImg from '../assets/images/philosophy_atelier_craft_1796925529148.webp';

interface FurnitureCollectionSectionProps {
  finishes: Record<ProductId, FinishId>;
  onSelectFinish: (productId: ProductId, finishId: FinishId) => void;
  onInspectProduct: (productId: ProductId) => void;
  onOpenWallArtifacts: () => void;
}

const ROOM_TABS: Array<{ id: 'all' | RoomId; label: string }> = [
  { id: 'all', label: 'All Editions' },
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'dining', label: 'Dining Room' },
];

const PRODUCT_MEDIA_MAP: Record<ProductId, { src: string; alt: string }> = {
  'lune-sofa': {
    src: collectionSofaImg,
    alt: 'Lune Curved Sofa upholstered in ivory French bouclé beside a smoked walnut table on honed travertine',
  },
  'walnut-table': {
    src: livingShowcaseImg,
    alt: 'Monolith solid American walnut coffee table with chamfered edges in sunlit living pavilion',
  },
  'ceramic-decor': {
    src: atelierCraftImg,
    alt: 'Tivoli hand-thrown ceramic stoneware and linen-bound architectural monographs curated on honed stone',
  },
  'indoor-plant': {
    src: livingShowcaseImg,
    alt: 'Multi-stem indoor botanical olive tree anchored in a matte ivory stone architectural planter',
  },
  'wall-art': {
    src: collectionWallArtImg,
    alt: 'Minimalist plaster bas-relief wall diptych framed in smoked American walnut alongside brass wall artifacts',
  },
  'atelier-bed': {
    src: bedroomShowcaseImg,
    alt: 'Serene Platform Bed with curved French bouclé headboard and smoked walnut plinth in warm light',
  },
  'travertine-nightstand': {
    src: bedroomShowcaseImg,
    alt: 'Colonna fluted walnut bedside drum paired with a mouth-blown opal glass sphere luminaire',
  },
  'monolith-dining-table': {
    src: diningShowcaseImg,
    alt: 'Atelier eight-seat rounded solid American walnut dining table on twin sculptural pedestals',
  },
  'curved-dining-chairs': {
    src: diningShowcaseImg,
    alt: 'Vela curved barrel-back dining armchairs in ivory bouclé around an architectural dining table',
  },
  'halo-pendant': {
    src: diningShowcaseImg,
    alt: 'Halo brushed architectural brass ring luminaire suspended above the Atelier Dining Table',
  },
};

interface CollectionCardProps {
  product: ShowroomProduct;
  activeFinishId: FinishId;
  onSelectFinish: (productId: ProductId, finishId: FinishId) => void;
  onInspect: (productId: ProductId) => void;
}

const CollectionCard = memo(function CollectionCard({
  product,
  activeFinishId,
  onSelectFinish,
  onInspect,
}: CollectionCardProps) {
  const activeFinish = FINISH_OPTIONS[activeFinishId];
  const media = PRODUCT_MEDIA_MAP[product.id];

  return (
    <article
      className="relative min-w-0 overflow-hidden flex flex-col justify-between rounded-xl neu-surface neu-surface-hover p-3.5 sm:p-4 gap-4 group"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-radial from-accent-blue/10 via-white/30 to-transparent blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10 flex flex-col gap-3.5 min-w-0">
        {/* Framed Editorial Aspect 4:3 Image */}
        <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8]">
          <img
            src={media.src}
            alt={media.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-sm bg-[#140F0C]/78 backdrop-blur-md">
            <span className="font-mono text-mono-sm text-white tabular-nums">
              ${product.price.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="px-1 flex flex-col gap-1.5 min-w-0">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            {ROOM_SCENES[product.room].label} · {product.category}
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface leading-snug">
            {product.name}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty line-clamp-2">
            {product.description}
          </p>
          <p className="font-mono text-mono-sm text-light-secondary tabular-nums pt-0.5">
            {product.dimensions} · {activeFinish.name}
          </p>
        </div>
      </div>

      {/* Bottom Swatch Well + 3D Action */}
      <div className="relative z-10 pt-3 px-1 border-t border-light-outline-variant/45 flex flex-wrap items-center justify-between gap-3">
        <div
          className="neu-inset rounded-full px-2 py-1.5 inline-flex items-center gap-1.5"
          role="group"
          aria-label={`Select finish for ${product.name}`}
        >
          {product.availableFinishes.map((fid) => {
            const opt = FINISH_OPTIONS[fid];
            const isSelected = fid === activeFinishId;
            return (
              <button
                key={fid}
                type="button"
                onClick={() => onSelectFinish(product.id, fid)}
                aria-label={`Select ${opt.name} for ${product.name}`}
                aria-pressed={isSelected}
                className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full border cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'border-light-primary ring-2 ring-accent-blue scale-110'
                    : 'border-light-outline-variant hover:scale-105'
                }`}
                style={{ backgroundColor: opt.swatchHex }}
              />
            );
          })}
        </div>

        <MagneticButton
          type="button"
          strength={0.2}
          onClick={() => onInspect(product.id)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-4 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
            view_in_ar
          </span>
          <span>Inspect in 3D</span>
        </MagneticButton>
      </div>
    </article>
  );
});

export function FurnitureCollectionSection({
  finishes,
  onSelectFinish,
  onInspectProduct,
  onOpenWallArtifacts,
}: FurnitureCollectionSectionProps) {
  const [collectionFilter, setCollectionFilter] = useState<'all' | RoomId>('all');
  const { ref: sectionRef, visible: revealed } = useRevealInView<HTMLElement>(0.08);

  const filteredCatalog = useMemo(() => {
    const all = Object.values(SHOWROOM_PRODUCTS);
    if (collectionFilter === 'all') return all;
    return all.filter((item) => item.room === collectionFilter);
  }, [collectionFilter]);

  const revealClass = `transition-[opacity,transform] duration-500 ease-out ${
    revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
  }`;

  const flagshipSofa = SHOWROOM_PRODUCTS['lune-sofa'];
  const flagshipArt = SHOWROOM_PRODUCTS['wall-art'];

  return (
    <section
      id="collections"
      ref={sectionRef}
      aria-label="Architectural Furniture Collection"
      className="py-14 sm:py-section bg-light-surface-container-low/55"
    >
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Section Title + Editorial Filter Bar */}
        <div className={`mb-8 sm:mb-12 ${revealClass}`}>
          <span className="font-label text-label-md uppercase tracking-[0.2em] text-light-secondary">
            Furniture &amp; Artifacts Collection
          </span>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mt-2.5">
            <h2 className="font-headline text-headline-lg-mobile md:text-display-lg text-light-on-surface text-balance max-w-2xl">
              Tactile silhouettes tailored in bouclé, walnut, and mineral plaster.
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="neu-inset rounded-md p-1.5 inline-flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full"
                role="group"
                aria-label="Filter collection by room"
              >
                {ROOM_TABS.map((tab) => {
                  const active = collectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCollectionFilter(tab.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 py-1.5 rounded-[6px] font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums px-2">
                {filteredCatalog.length} Editions
              </span>
            </div>
          </div>
        </div>

        {/* Asymmetrical Editorial Spotlight Pairing (when viewing All Editions) */}
        {collectionFilter === 'all' && (
          <div
            data-collection-spotlight-row
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mb-8 sm:mb-12"
          >
            {/* Flagship Seating Feature (Cols 1-7) */}
            <article
              data-collection-spotlight
              className="lg:col-span-7 neu-surface neu-surface-hover rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-5 group"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-7 aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8]">
                  <img
                    src={collectionSofaImg}
                    alt={PRODUCT_MEDIA_MAP['lune-sofa'].alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="md:col-span-5 flex flex-col gap-3">
                  <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest">
                    Edition 01 · Signature Seating
                  </span>
                  <h3 className="font-headline text-headline-lg text-light-on-surface">
                    {flagshipSofa.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    {flagshipSofa.description}
                  </p>
                  <div className="pt-2 border-t border-light-outline-variant/45 flex items-center justify-between">
                    <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                      ${flagshipSofa.price.toLocaleString()}
                    </span>
                    <span className="font-mono text-mono-sm text-light-secondary">
                      {flagshipSofa.dimensions}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-light-outline-variant/45 flex flex-wrap items-center justify-between gap-3">
                <div className="neu-inset rounded-full px-2.5 py-1.5 inline-flex items-center gap-2">
                  {flagshipSofa.availableFinishes.map((fid) => {
                    const opt = FINISH_OPTIONS[fid];
                    const selected = finishes['lune-sofa'] === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => onSelectFinish('lune-sofa', fid)}
                        aria-label={`Select ${opt.name} for ${flagshipSofa.name}`}
                        aria-pressed={selected}
                        className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full border cursor-pointer transition-all ${
                          selected
                            ? 'border-light-primary ring-2 ring-accent-blue scale-110'
                            : 'border-light-outline-variant hover:scale-105'
                        }`}
                        style={{ backgroundColor: opt.swatchHex }}
                      />
                    );
                  })}
                  <span className="font-mono text-mono-sm text-light-secondary pl-1 pr-1.5 hidden sm:inline">
                    {FINISH_OPTIONS[finishes['lune-sofa']].name}
                  </span>
                </div>

                <MagneticButton
                  type="button"
                  strength={0.22}
                  onClick={() => onInspectProduct('lune-sofa')}
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                    view_in_ar
                  </span>
                  <span>Inspect in 3D</span>
                </MagneticButton>
              </div>
            </article>

            {/* Curated Wall Artifacts Feature (Cols 8-12) */}
            <article
              data-collection-spotlight
              className="lg:col-span-5 neu-surface neu-surface-hover rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 group"
            >
              <div className="relative aspect-[16/10] lg:aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8]">
                <img
                  src={collectionWallArtImg}
                  alt={PRODUCT_MEDIA_MAP['wall-art'].alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#140F0C]/80 backdrop-blur-md">
                  <span className="font-mono text-mono-sm text-accent-blue uppercase tracking-widest">
                    6 Gallery Artifacts Available
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
                  Spatial Artworks · Wall Curation
                </span>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {flagshipArt.name} &amp; Wall Sculptures
                  </h3>
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums shrink-0">
                    ${flagshipArt.price.toLocaleString()}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  Hand-troweled mineral reliefs, brushed-brass sunburst sculptures, ceramic wall discs, and arched mirrors ready to hang on any pavilion wall.
                </p>
              </div>

              <div className="pt-3 border-t border-light-outline-variant/45 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={onOpenWallArtifacts}
                  className="min-h-[42px] px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-sm uppercase tracking-widest hover:border-light-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  Choose Wall Art
                </button>
                <MagneticButton
                  type="button"
                  strength={0.2}
                  onClick={() => onInspectProduct('wall-art')}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                    view_in_ar
                  </span>
                  <span>Inspect 3D</span>
                </MagneticButton>
              </div>
            </article>
          </div>
        )}

        {/* Uniform Responsive Product Grid (3 cols desktop / 4 cols ultrawide / 2 cols tablet / 1 col mobile) */}
        <div
          data-collection-grid
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1921px]:grid-cols-4 gap-5 sm:gap-6 lg:gap-8"
        >
          {filteredCatalog.map((product) => (
            <CollectionCard
              key={product.id}
              product={product}
              activeFinishId={finishes[product.id]}
              onSelectFinish={onSelectFinish}
              onInspect={onInspectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
