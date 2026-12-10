/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  SHOWROOM_PRODUCTS,
  type FinishId,
  type LightingPresetId,
  type ProductId,
  type RoomId,
} from './data/showroomCatalog';
import { Navigation } from './components/Navigation/Navigation';
import { Showroom, type StudioCommand } from './components/Showroom/Showroom';
import type { AmbientSoundscape, SoundscapeMode } from './audio/ambientSoundscape';

const loadSpatialPavilions = () =>
  import('./components/SpatialPavilionsSection').then((m) => ({
    default: m.SpatialPavilionsSection,
  }));
const loadFurnitureCollection = () =>
  import('./components/FurnitureCollectionSection').then((m) => ({
    default: m.FurnitureCollectionSection,
  }));
const loadMaterialProvenance = () =>
  import('./components/MaterialProvenanceSection').then((m) => ({
    default: m.MaterialProvenanceSection,
  }));
const loadInteractiveExperience = () =>
  import('./components/InteractiveExperienceSection').then((m) => ({
    default: m.InteractiveExperienceSection,
  }));

const SpatialPavilionsSection = lazy(loadSpatialPavilions);
const FurnitureCollectionSection = lazy(loadFurnitureCollection);
const MaterialProvenanceSection = lazy(loadMaterialProvenance);
const InteractiveExperienceSection = lazy(loadInteractiveExperience);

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

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [inShowroomMode, setInShowroomMode] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<ProductId | null>(null);
  const [finishes, setFinishes] = useState<Record<ProductId, FinishId>>(INITIAL_FINISHES);
  const [resetSignal, setResetSignal] = useState(0);
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('morning');
  const [studioCommand, setStudioCommand] = useState<StudioCommand | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [soundscapeMode, setSoundscapeMode] = useState<SoundscapeMode>('piano');
  const [pianoVolume, setPianoVolume] = useState(0.72);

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

  // Prefetch below-the-fold sections & sound engine smoothly during browser idle time after initial paint
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const warmSections = () => {
      void loadSpatialPavilions();
      void loadFurnitureCollection();
      void loadMaterialProvenance();
      void loadInteractiveExperience();
      void getSoundscape();
    };

    if (win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(warmSections, { timeout: 1400 });
      return () => {
        win.cancelIdleCallback?.(idleId);
        soundscapeRef.current?.dispose();
        soundscapeRef.current = null;
        soundscapePromiseRef.current = null;
      };
    }

    const timerId = window.setTimeout(warmSections, 900);
    return () => {
      window.clearTimeout(timerId);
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

  const handleRunStudioCommand = useCallback(
    (type: StudioCommand['type']) => {
      void startShowroomAudioIfAllowed();
      setInShowroomMode(true);
      setStudioCommand((prev) => ({
        type,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [startShowroomAudioIfAllowed]
  );

  const handleChangeLightingFromExperience = useCallback(
    (preset: LightingPresetId) => {
      setLightingPreset(preset);
    },
    []
  );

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
        {/* Live Interactive 3D Multi-Room Showroom, Non-Overlapping Hero & Scroll Storytelling */}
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
          lightingPreset={lightingPreset}
          onChangeLightingPreset={setLightingPreset}
          studioCommand={studioCommand}
        />

        {/* A. Architectural Spatial Pavilions Showcase (lazy-loaded with structural skeleton) */}
        <Suspense
          fallback={
            <section id="pavilions" className="py-14 sm:py-section bg-light-surface border-b border-light-outline-variant/45">
              <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                <div className="lg:col-span-8 h-80 sm:h-96 rounded-xl neu-surface" />
                <div className="lg:col-span-4 h-80 sm:h-96 rounded-xl neu-surface" />
              </div>
            </section>
          }
        >
          <SpatialPavilionsSection
            activeRoom={activeRoom}
            onEnterRoom={handleEnterRoom}
            onEnterShowroom={handleEnterShowroom}
          />
        </Suspense>

        {/* B. Architectural Furniture & Wall Artifacts Collection (lazy-loaded with structural skeleton) */}
        <Suspense
          fallback={
            <section id="collections" className="py-14 sm:py-section bg-light-surface-container-low/55">
              <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-72 rounded-xl neu-surface" />
                ))}
              </div>
            </section>
          }
        >
          <FurnitureCollectionSection
            finishes={finishes}
            onSelectFinish={handleSelectFinish}
            onInspectProduct={handleInspectCollectionPiece}
            onOpenWallArtifacts={() => handleRunStudioCommand('wall-art')}
          />
        </Suspense>

        {/* C. Design Philosophy & Material Provenance */}
        <Suspense
          fallback={
            <section id="about" className="py-14 sm:py-section bg-light-surface">
              <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-56 rounded-xl neu-surface" />
                ))}
              </div>
            </section>
          }
        >
          <MaterialProvenanceSection />
        </Suspense>

        {/* D. Interactive 3D Studio & Sensory Experience Hub */}
        <Suspense
          fallback={
            <section id="experience" className="py-14 sm:py-section bg-light-surface-container-low/65">
              <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-52 rounded-xl neu-surface" />
                ))}
              </div>
            </section>
          }
        >
          <InteractiveExperienceSection
            lightingPreset={lightingPreset}
            onChangeLightingPreset={handleChangeLightingFromExperience}
            isMuted={isMuted}
            soundscapeMode={soundscapeMode}
            pianoVolume={pianoVolume}
            onToggleMute={handleToggleMute}
            onChangeSoundscapeMode={handleChangeSoundscapeMode}
            onChangePianoVolume={handleChangePianoVolume}
            onRunStudioCommand={handleRunStudioCommand}
          />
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

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-7">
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
              href="#pavilions"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              Pavilions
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
              Philosophy
            </a>
            <a
              href="#experience"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors py-1"
            >
              Experience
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
          </nav>
        </div>
      </footer>
    </div>
  );
}
