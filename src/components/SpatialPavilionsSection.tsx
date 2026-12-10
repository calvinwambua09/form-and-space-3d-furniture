import { useEffect, useState } from 'react';
import { ROOM_SCENES, type RoomId } from '../data/showroomCatalog';
import { MagneticButton } from './Motion/MagneticButton';
import { useRevealInView } from '../hooks/useRevealInView';
import livingShowcaseImg from '../assets/images/pavilion_living_showcase_1796925527549.webp';
import bedroomShowcaseImg from '../assets/images/pavilion_bedroom_showcase_1796925528015.webp';
import diningShowcaseImg from '../assets/images/pavilion_dining_showcase_1796925529229.webp';

interface SpatialPavilionsSectionProps {
  activeRoom: RoomId;
  onEnterRoom: (room: RoomId) => void;
  onEnterShowroom: () => void;
}

interface PavilionMeta {
  image: string;
  alt: string;
  areaSpec: string;
  keyMaterial: string;
  curatedPieces: string;
}

const PAVILION_ORDER: RoomId[] = ['living', 'bedroom', 'dining'];

const PAVILION_MEDIA: Record<RoomId, PavilionMeta> = {
  living: {
    image: livingShowcaseImg,
    alt: 'Sunlit sculptural living pavilion featuring curved French bouclé sofa, walnut coffee table, sheer linen drapes, and courtyard olive trees',
    areaSpec: '58 m² · South Courtyard',
    keyMaterial: 'Ivory Bouclé · Roman Travertine',
    curatedPieces: 'Lune Sofa · Monolith Table · Olive Planter · Wall Relief',
  },
  bedroom: {
    image: bedroomShowcaseImg,
    alt: 'Golden-hour bedroom sanctuary with curved cream bouclé headboard, smoked walnut platform bed, fluted bedside drum, and opal sphere lamp',
    areaSpec: '42 m² · West Aspect',
    keyMaterial: 'Smoked Walnut · Mouth-Blown Opal Glass',
    curatedPieces: 'Serene Platform Bed · Colonna Bedside Plinth',
  },
  dining: {
    image: diningShowcaseImg,
    alt: 'Architectural dining gallery with eight-seat walnut dining table, curved ivory bouclé dining chairs, halo brass ring luminaire, and vertical walnut slats',
    areaSpec: '48 m² · North Gallery',
    keyMaterial: 'Brushed Brass · Acoustic Walnut Slats',
    curatedPieces: 'Atelier Dining Table · Vela Chairs · Halo Luminaire',
  },
};

export function SpatialPavilionsSection({
  activeRoom,
  onEnterRoom,
  onEnterShowroom,
}: SpatialPavilionsSectionProps) {
  const [focusedRoom, setFocusedRoom] = useState<RoomId>(activeRoom);
  const { ref: sectionRef, visible: revealed } = useRevealInView<HTMLElement>(0.08);

  useEffect(() => {
    setFocusedRoom(activeRoom);
  }, [activeRoom]);

  const revealClass = `transition-[opacity,transform] duration-500 ease-out ${
    revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
  }`;

  const room = ROOM_SCENES[focusedRoom];
  const media = PAVILION_MEDIA[focusedRoom];
  const secondaryRooms = PAVILION_ORDER.filter((rid) => rid !== focusedRoom);

  return (
    <section
      id="pavilions"
      ref={sectionRef}
      aria-label="Spatial Pavilions"
      className="py-14 sm:py-section bg-light-surface border-b border-light-outline-variant/45"
    >
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Editorial Header */}
        <div
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-8 mb-8 sm:mb-12 ${revealClass}`}
        >
          <div className="max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-[0.2em] text-light-secondary">
              Spatial Pavilions · Architectural Editions
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-display-lg text-light-on-surface mt-2.5 text-balance">
              Sculpted for daylight, volume, and effortless room transitions.
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            {/* Tactile Neumorphic Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Select architectural pavilion"
              className="neu-inset rounded-md p-1.5 inline-flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full"
            >
              {PAVILION_ORDER.map((rid, idx) => {
                const selected = focusedRoom === rid;
                return (
                  <button
                    key={rid}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setFocusedRoom(rid)}
                    className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 py-1.5 rounded-[6px] font-label text-label-sm uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {`0${idx + 1} · ${ROOM_SCENES[rid].label}`}
                  </button>
                );
              })}
            </div>

            <MagneticButton
              type="button"
              strength={0.2}
              onClick={onEnterShowroom}
              className="self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1 font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-tertiary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Inspect All in 3D</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </MagneticButton>
          </div>
        </div>

        {/* Asymmetric 12-Col Showcase Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Primary Layered Architectural Visual Frame (Cols 1-8) */}
          <div className={`lg:col-span-8 flex flex-col ${revealClass}`}>
            <div className="relative rounded-xl neu-surface p-2 sm:p-3 flex flex-col flex-1">
              <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8] group">
                <img
                  src={media.image}
                  alt={media.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#140F0C]/55 via-[#140F0C]/15 to-transparent"
                />

                {/* Top corner architectural reference */}
                <div className="absolute top-3 left-3 sm:top-5 sm:left-5 flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#140F0C]/78 backdrop-blur-md text-white">
                  <span className="font-mono text-mono-sm text-accent-blue uppercase tracking-widest">
                    {room.kicker}
                  </span>
                </div>
              </div>

              {/* Layered Glassmorphism + Soft Shadow Info Panel (overlapping bottom-left on md+, clean stack below on mobile) */}
              <div className="mt-3 md:mt-0 md:absolute md:bottom-7 md:left-7 md:right-7 lg:right-auto lg:max-w-lg neu-glass-panel rounded-lg p-5 sm:p-6 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-tertiary uppercase tracking-widest">
                    {media.areaSpec}
                  </span>
                  {activeRoom === focusedRoom && (
                    <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                      Currently Active in 3D
                    </span>
                  )}
                </div>

                <h3 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
                  {room.title}
                </h3>

                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {room.description}
                </p>

                <div className="pt-2 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-mono-sm text-light-secondary">
                    {media.keyMaterial}
                  </span>
                  <MagneticButton
                    type="button"
                    strength={0.2}
                    onClick={() => onEnterRoom(focusedRoom)}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span
                      className="material-symbols-outlined text-body-md text-accent-blue"
                      aria-hidden="true"
                    >
                      view_in_ar
                    </span>
                    <span>Enter {room.label}</span>
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Secondary Pavilion Previews + Curated Spec Card (Cols 9-12) */}
          <div className={`lg:col-span-4 flex flex-col gap-5 justify-between ${revealClass}`}>
            {/* Soft-Neumorphic Architectural Specification Panel */}
            <div className="neu-surface rounded-xl p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant/45">
                <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                  Pavilion Specification
                </span>
                <span className="font-mono text-mono-sm text-light-tertiary tabular-nums">
                  {`0${PAVILION_ORDER.indexOf(focusedRoom) + 1} / 03`}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary block">
                    Curated Ensemble
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface mt-1">
                    {media.curatedPieces}
                  </p>
                </div>

                <div>
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary block">
                    Spatial Footprint
                  </span>
                  <p className="font-mono text-mono-md text-light-on-surface mt-1">
                    {media.areaSpec}
                  </p>
                </div>
              </div>
            </div>

            {/* Companion Pavilion Quick-Switch Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 flex-1">
              {secondaryRooms.map((rid) => {
                const secRoom = ROOM_SCENES[rid];
                const secMedia = PAVILION_MEDIA[rid];
                const isLive = activeRoom === rid;
                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => setFocusedRoom(rid)}
                    className="neu-surface neu-surface-hover rounded-xl p-3 text-left flex items-center gap-3.5 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                  >
                    <div className="w-24 sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-[#ECE5D8] to-[#D8CBB8] shrink-0">
                      <img
                        src={secMedia.image}
                        alt={secMedia.alt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                        {secRoom.kicker}
                      </span>
                      <span className="font-headline text-title-lg text-light-on-surface leading-snug">
                        {secRoom.label}
                      </span>
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary inline-flex items-center gap-1 mt-0.5">
                        <span>{isLive ? 'Active Suite' : 'Preview Suite'}</span>
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          arrow_outward
                        </span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
