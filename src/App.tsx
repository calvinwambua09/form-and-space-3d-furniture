/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FINISH_OPTIONS,
  ROOM_SCENES,
  SHOWROOM_PRODUCTS,
  type FinishId,
  type ProductId,
  type RoomId,
  type ShowroomProduct,
} from './data/showroomCatalog';
import { Navigation } from './components/Navigation/Navigation';
import { Showroom } from './components/Showroom/Showroom';
import { MagneticButton } from './components/Motion/MagneticButton';
import type { AmbientSoundscape, SoundscapeMode } from './audio/ambientSoundscape';

const MaterialProvenanceSection = lazy(() =>
  import('./components/MaterialProvenanceSection').then((m) => ({
    default: m.MaterialProvenanceSection,
  }))
);

gsap.registerPlugin(ScrollTrigger);

const INITIAL_FINISHES: Record<ProductId, FinishId> = {
  'lune-sofa': SHOWROOM_PRODUCTS['lune-sofa'].defaultFinish,
  'walnut-table': SHOWROOM_PRODUCTS['walnut-table'].defaultFinish,
  'ceramic-decor': SHOWROOM_PRODUCTS['ceramic-decor'].defaultFinish,
  'indoor-plant': SHOWROOM_PRODUCTS['indoor-plant'].defaultFinish,
  'wall-art': SHOWROOM_PRODUCTS['wall-art'].defaultFinish,
  'atelier-bed': SHOWROOM_PRODUCTS['atelier-bed'].defaultFinish,
  'travertine-nightstand': SHOWROOM_PRODUCTS['travertine-nightstand'].defaultFinish,
  'monolith-dining-table': SHOWROOM_PRODUCTS['monolith-dining-table'].defaultFinish,
  'curved-dining-chairs': SHOWROOM_PRODUCTS['curved-dining-chairs'].defaultFinish,
  'halo-pendant': SHOWROOM_PRODUCTS['halo-pendant'].defaultFinish,
};

const ROOM_TABS: Array<{ id: 'all' | RoomId; label: string }> = [
  { id: 'all', label: 'All Editions' },
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'dining', label: 'Dining Room' },
];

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
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const activeFinish = FINISH_OPTIONS[activeFinishId];

  // Animation 4: Subtle hover lift & cursor-responsive sheen on product cards
  useEffect(() => {
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (!card || !sheen || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) return;

    const xTo = gsap.quickTo(sheen, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(sheen, 'y', { duration: 0.35, ease: 'power3.out' });

    const onEnter = () => {
      gsap.to(card, { y: -4, duration: 0.3, ease: 'power2.out' });
      gsap.to(sheen, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    };

    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      xTo(e.clientX - rect.left - 110);
      yTo(e.clientY - rect.top - 110);
    };

    const onLeave = () => {
      gsap.to(card, { y: 0, duration: 0.35, ease: 'power2.out' });
      gsap.to(sheen, { opacity: 0, duration: 0.3, ease: 'power2.out' });
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);

    return () => {
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <article
      ref={cardRef}
      data-collection-card
      className="relative min-w-0 overflow-hidden flex flex-col justify-between rounded-md bg-light-surface-container-low border border-light-outline-variant/60 p-5 sm:p-6 gap-4 sm:gap-5 hover:border-light-primary transition-colors"
    >
      {/* Subtle cursor-responsive architectural light sheen */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-0 left-0 w-56 h-56 rounded-full bg-radial from-accent-blue/12 via-white/30 to-transparent blur-xl"
      />

      <div className="relative z-10 flex flex-col gap-3 min-w-0">
        <div className="flex items-start justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary block">
              {ROOM_SCENES[product.room].label} · {product.category}
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface mt-1">
              {product.name}
            </h3>
          </div>
          <span className="font-mono text-title-md text-light-on-surface tabular-nums shrink-0">
            ${product.price.toLocaleString()}
          </span>
        </div>

        <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
          {product.description}
        </p>

        <p className="font-mono text-mono-sm text-light-secondary tabular-nums">
          {product.dimensions} · {activeFinish.name}
        </p>
      </div>

      <div className="relative z-10 pt-4 border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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
                className={`w-9 h-9 sm:w-7 sm:h-7 rounded-full border cursor-pointer transition-all duration-200 ${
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
          strength={0.22}
          onClick={() => onInspect(product.id)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-body-md text-accent-blue"
            aria-hidden="true"
          >
            view_in_ar
          </span>
          <span>Inspect 3D</span>
        </MagneticButton>
      </div>
    </article>
  );
});

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [collectionFilter, setCollectionFilter] = useState<'all' | RoomId>('all');
  const [inShowroomMode, setInShowroomMode] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<ProductId | null>(null);
  const [finishes, setFinishes] = useState<Record<ProductId, FinishId>>(INITIAL_FINISHES);
  const [resetSignal, setResetSignal] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [soundscapeMode, setSoundscapeMode] = useState<SoundscapeMode>('piano');
  const [pianoVolume, setPianoVolume] = useState(0.72);

  const collectionsSectionRef = useRef<HTMLElement | null>(null);
  const soundscapeRef = useRef<AmbientSoundscape | null>(null);
  const soundscapePromiseRef = useRef<Promise<AmbientSoundscape> | null>(null);
  const userToggledMuteRef = useRef(false);

  const getSoundscape = useCallback(async (): Promise<AmbientSoundscape> => {
    if (soundscapeRef.current) return soundscapeRef.current;
    if (!soundscapePromiseRef.current) {
      soundscapePromiseRef.current = import('./audio/ambientSoundscape').then((mod) => {
        const engine = new mod.AmbientSoundscape();
        soundscapeRef.current = engine;
        return engine;
      });
    }
    return soundscapePromiseRef.current;
  }, []);

  const createGestureAudioContext = (): AudioContext | undefined => {
    if (soundscapeRef.current || typeof window === 'undefined') return undefined;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return undefined;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    return ctx;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const idleId = window.setTimeout(() => {
      void getSoundscape();
    }, 1200);
    return () => {
      window.clearTimeout(idleId);
      soundscapeRef.current?.dispose();
      soundscapeRef.current = null;
      soundscapePromiseRef.current = null;
    };
  }, [getSoundscape]);

  const startShowroomAudioIfAllowed = useCallback(async () => {
    if (userToggledMuteRef.current) return;
    const gestureCtx = createGestureAudioContext();
    const engine = await getSoundscape();
    engine.setMode(soundscapeMode);
    engine.setPianoVolume(pianoVolume);
    const active = await engine.setMuted(false, gestureCtx);
    if (active) {
      setIsMuted(false);
    }
  }, [getSoundscape, pianoVolume, soundscapeMode]);

  const handleToggleMute = useCallback(async () => {
    userToggledMuteRef.current = true;
    const nextMuted = !isMuted;
    const gestureCtx = nextMuted ? undefined : createGestureAudioContext();
    setIsMuted(nextMuted);
    const engine = await getSoundscape();
    engine.setMode(soundscapeMode);
    engine.setPianoVolume(pianoVolume);
    const active = await engine.setMuted(nextMuted, gestureCtx);
    if (!nextMuted && !active) {
      setIsMuted(true);
    }
  }, [getSoundscape, isMuted, pianoVolume, soundscapeMode]);

  const handleChangeSoundscapeMode = useCallback(
    async (mode: SoundscapeMode) => {
      setSoundscapeMode(mode);
      const gestureCtx = isMuted ? createGestureAudioContext() : undefined;
      const engine = await getSoundscape();
      engine.setMode(mode);
      if (isMuted) {
        userToggledMuteRef.current = true;
        const active = await engine.setMuted(false, gestureCtx);
        if (active) {
          setIsMuted(false);
        }
      }
    },
    [getSoundscape, isMuted]
  );

  const handleChangePianoVolume = useCallback(
    async (volume: number) => {
      const clamped = Math.max(0, Math.min(1, volume));
      setPianoVolume(clamped);
      const gestureCtx = clamped > 0 && isMuted ? createGestureAudioContext() : undefined;
      const engine = await getSoundscape();
      engine.setPianoVolume(clamped);
      if (clamped > 0 && soundscapeMode !== 'piano') {
        setSoundscapeMode('piano');
        engine.setMode('piano');
      }
      if (clamped > 0 && isMuted) {
        userToggledMuteRef.current = true;
        const active = await engine.setMuted(false, gestureCtx);
        if (active) {
          setIsMuted(false);
        }
      }
    },
    [getSoundscape, isMuted, soundscapeMode]
  );

  const handleEnterShowroom = useCallback(() => {
    void startShowroomAudioIfAllowed();
    setInShowroomMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [startShowroomAudioIfAllowed]);

  const handleEnterRoom = useCallback(
    (room: RoomId) => {
      void startShowroomAudioIfAllowed();
      setActiveRoom(room);
      setSelectedProductId(null);
      setInShowroomMode(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [startShowroomAudioIfAllowed]
  );

  const handleExitToHero = useCallback(() => {
    setInShowroomMode(false);
    setSelectedProductId(null);
    setActiveRoom('living');
    setResetSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExploreCollection = useCallback(() => {
    const el = document.getElementById('collections');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectFinish = useCallback((productId: ProductId, finishId: FinishId) => {
    setFinishes((prev) => ({ ...prev, [productId]: finishId }));
  }, []);

  const handleInspectCollectionPiece = useCallback(
    (productId: ProductId) => {
      void startShowroomAudioIfAllowed();
      const product = SHOWROOM_PRODUCTS[productId];
      setActiveRoom(product.room);
      setInShowroomMode(true);
      setSelectedProductId(productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [startShowroomAudioIfAllowed]
  );

  const filteredCatalog = useMemo(() => {
    const all = Object.values(SHOWROOM_PRODUCTS);
    if (collectionFilter === 'all') return all;
    return all.filter((item) => item.room === collectionFilter);
  }, [collectionFilter]);

  // Animation 3: ScrollTrigger progressive typography, room suite, and product card reveals
  useEffect(() => {
    const el = collectionsSectionRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const isSmallViewport = window.innerWidth < 768;
    const headerOffset = isSmallViewport ? 14 : 24;
    const cardOffset = isSmallViewport ? 16 : 28;
    const duration = isSmallViewport ? 0.55 : 0.72;

    const ctx = gsap.context(() => {
      gsap.from('[data-collection-header]', {
        y: headerOffset,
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

      gsap.from('[data-room-suite-card]', {
        y: headerOffset,
        opacity: 0,
        duration,
        stagger: isSmallViewport ? 0.06 : 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-room-suite-grid]',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('[data-collection-card]', {
        y: cardOffset,
        opacity: 0,
        duration,
        stagger: isSmallViewport ? 0.05 : 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-collection-grid]',
          start: 'top 86%',
          once: true,
        },
      });
    }, collectionsSectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div id="home" className="min-h-[100dvh] flex flex-col bg-light-surface text-light-on-surface">
      <Navigation
        inShowroomMode={inShowroomMode}
        isMuted={isMuted}
        soundscapeMode={soundscapeMode}
        onToggleMute={handleToggleMute}
        onEnterShowroom={handleEnterShowroom}
        onExitToHero={handleExitToHero}
      />

      <main className="flex-1">
        {/* Live Interactive 3D Multi-Room Showroom, Intro & Scroll Storytelling */}
        <Showroom
          activeRoom={activeRoom}
          onSelectRoom={setActiveRoom}
          inShowroomMode={inShowroomMode}
          onEnterShowroom={handleEnterShowroom}
          onExploreCollection={handleExploreCollection}
          selectedProductId={selectedProductId}
          onSelectProduct={setSelectedProductId}
          finishes={finishes}
          onSelectFinish={handleSelectFinish}
          resetSignal={resetSignal}
          isMuted={isMuted}
          soundscapeMode={soundscapeMode}
          pianoVolume={pianoVolume}
          onToggleMute={handleToggleMute}
          onChangeSoundscapeMode={handleChangeSoundscapeMode}
          onChangePianoVolume={handleChangePianoVolume}
        />

        {/* Curated Architectural Rooms & Collection Index */}
        <section
          id="collections"
          ref={collectionsSectionRef}
          className="py-12 sm:py-section bg-light-surface"
        >
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
            {/* Architectural Pavilion Room Transitions Launcher */}
            <div data-collection-header className="mb-10 sm:mb-12">
              <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                Spatial Pavilions
              </span>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mt-2">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance max-w-2xl">
                  Sculpted for light, proportion, and seamless room transitions.
                </h2>
                <MagneticButton
                  type="button"
                  strength={0.22}
                  onClick={handleEnterShowroom}
                  className="self-start md:self-auto inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1 font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:text-light-tertiary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect All in 3D</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </MagneticButton>
              </div>
            </div>

            {/* 3 Interactive Room Transition Cards */}
            <div
              data-room-suite-grid
              className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-12 sm:mb-14"
            >
              {(['living', 'bedroom', 'dining'] as RoomId[]).map((rid) => {
                const room = ROOM_SCENES[rid];
                const isCurrent = activeRoom === rid;
                return (
                  <button
                    key={rid}
                    data-room-suite-card
                    type="button"
                    onClick={() => handleEnterRoom(rid)}
                    className={`min-w-0 text-left rounded-md p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer hover:-translate-y-1 ${
                      isCurrent
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant/60 hover:border-light-primary'
                    }`}
                  >
                    <div className="flex flex-col gap-2 min-w-0">
                      <span
                        className={`font-mono text-mono-sm uppercase tracking-widest ${
                          isCurrent ? 'text-accent-blue' : 'text-light-secondary'
                        }`}
                      >
                        {room.kicker}
                      </span>
                      <h3 className="font-headline text-headline-md">{room.title}</h3>
                      <p
                        className={`font-body text-body-sm text-pretty ${
                          isCurrent ? 'text-white/80' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {room.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-current/15">
                      <span className="font-label text-label-sm uppercase tracking-widest">
                        {isCurrent ? 'Active 3D Pavilion' : `Enter ${room.label}`}
                      </span>
                      <span className="material-symbols-outlined text-title-md text-accent-blue" aria-hidden="true">
                        arrow_outward
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Collection Filter Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter collection by room">
                {ROOM_TABS.map((tab) => {
                  const active = collectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCollectionFilter(tab.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                {filteredCatalog.length} Editions
              </span>
            </div>

            <div
              data-collection-grid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1921px]:grid-cols-4 gap-5 sm:gap-6 lg:gap-8"
            >
              {filteredCatalog.map((product) => (
                <CollectionCard
                  key={product.id}
                  product={product}
                  activeFinishId={finishes[product.id]}
                  onSelectFinish={handleSelectFinish}
                  onInspect={handleInspectCollectionPiece}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Material Provenance / About (lazy-loaded with structural skeleton fallback) */}
        <Suspense
          fallback={
            <section id="about" className="py-12 sm:py-section bg-light-surface">
              <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-56 rounded-md bg-light-surface-container-low border border-light-outline-variant/40 animate-pulse"
                  />
                ))}
              </div>
            </section>
          }
        >
          <MaterialProvenanceSection />
        </Suspense>
      </main>

      <footer className="bg-light-surface-container border-t border-light-outline-variant/60 py-10 sm:py-12">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
          <div className="flex flex-col gap-2 min-w-0">
            <span className="font-display text-title-lg tracking-widest text-light-on-surface uppercase">
              FORM &amp; SPACE
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Architectural Furniture &amp; 3D Spatial Showroom · Milan &amp; Los Angeles
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-8">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleExitToHero();
              }}
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              Home
            </a>
            <a
              href="#showroom"
              onClick={(e) => {
                e.preventDefault();
                handleEnterShowroom();
              }}
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              Showroom
            </a>
            <a
              href="#collections"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              Collections
            </a>
            <a
              href="#about"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              About
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
