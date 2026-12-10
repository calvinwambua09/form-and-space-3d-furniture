import {
  LIGHTING_PRESETS,
  LIGHTING_PRESET_ORDER,
  type LightingPresetId,
} from '../data/showroomCatalog';
import type { SoundscapeMode } from '../audio/ambientSoundscape';
import type { StudioCommand } from './Showroom/Showroom';
import { useRevealInView } from '../hooks/useRevealInView';

interface InteractiveExperienceSectionProps {
  lightingPreset: LightingPresetId;
  onChangeLightingPreset: (preset: LightingPresetId) => void;
  isMuted: boolean;
  soundscapeMode: SoundscapeMode;
  pianoVolume: number;
  onToggleMute: () => void;
  onChangeSoundscapeMode: (mode: SoundscapeMode) => void;
  onChangePianoVolume: (volume: number) => void;
  onRunStudioCommand: (type: StudioCommand['type']) => void;
}

export function InteractiveExperienceSection({
  lightingPreset,
  onChangeLightingPreset,
  isMuted,
  soundscapeMode,
  pianoVolume,
  onToggleMute,
  onChangeSoundscapeMode,
  onChangePianoVolume,
  onRunStudioCommand,
}: InteractiveExperienceSectionProps) {
  const { ref: sectionRef, visible: revealed } = useRevealInView<HTMLElement>(0.08);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="Interactive 3D Experience Controls"
      className="py-14 sm:py-section bg-light-surface-container-low/65 border-t border-light-outline-variant/45"
    >
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-12 transition-[opacity,transform] duration-500 ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-[0.22em] text-light-secondary">
              Interactive Studio · Real-Time Controls
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-display-lg text-light-on-surface mt-2.5 text-balance">
              Compose furniture, light, walls, and atmosphere in real time.
            </h2>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm text-pretty">
            Every adjustment here connects directly to the live WebGL pavilion above — curate wall
            artifacts, shift daylight to twilight, or enter mobile VR.
          </p>
        </div>

        {/* 6 Functional Soft-Neumorphic Interactive Experience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {/* 1. Add Furniture */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    add_box
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  01 · Spatial Layout
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Add Furniture
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Place bouclé armchairs, fluted credenzas, brass column lamps, or sculptural ottomans
                and drag them cleanly across any room floorplan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRunStudioCommand('add-furniture')}
              className="w-full min-h-[44px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors inline-flex items-center justify-between cursor-pointer"
            >
              <span>Open Piece Catalog</span>
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                arrow_upward
              </span>
            </button>
          </article>

          {/* 2. Wall Art & Artifacts */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    gallery_thumbnail
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  02 · Gallery Wall
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Wall Art &amp; Artifacts
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Hang mineral bas-relief triptychs, Solis brass wall sculptures, ceramic wall discs,
                loomed wool tapestries, and arched smoked mirrors.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRunStudioCommand('wall-art')}
              className="w-full min-h-[44px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors inline-flex items-center justify-between cursor-pointer"
            >
              <span>Curate Wall Artifacts</span>
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                arrow_upward
              </span>
            </button>
          </article>

          {/* 3. Paint Room & Surfaces */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    format_paint
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  03 · Interior Surfaces
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Paint Room &amp; Floors
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Recoat mineral lime plaster walls, swap walnut panelling stains, change travertine to
                oak parquet, and tune perimeter sky-cove lighting.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRunStudioCommand('paint-room')}
              className="w-full min-h-[44px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors inline-flex items-center justify-between cursor-pointer"
            >
              <span>Customize Room Finishes</span>
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                arrow_upward
              </span>
            </button>
          </article>

          {/* 4. Architectural Lighting (Live Synchronized Selector) */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    {LIGHTING_PRESETS[lightingPreset].icon}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  04 · Daylight Rig
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Architectural Lighting
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Shift live directional sunlight and interior cove temperature across crisp Morning
                Daylight, warm Golden Hour, or blue-toned Evening Mood.
              </p>
            </div>

            <div
              role="group"
              aria-label="Live 3D lighting mood presets"
              className="neu-inset rounded-md p-1.5 grid grid-cols-3 gap-1"
            >
              {LIGHTING_PRESET_ORDER.map((presetId) => {
                const preset = LIGHTING_PRESETS[presetId];
                const active = lightingPreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeLightingPreset(presetId)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-[6px] font-label text-label-sm uppercase tracking-wider transition-all cursor-pointer truncate ${
                      active
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {preset.label.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </article>

          {/* 5. Sound Experience (Live Synchronized Audio + Piano Volume) */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    {isMuted ? 'volume_off' : 'music_note'}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  05 · Spatial Audio
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Sound Experience
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Pair architectural browsing with generative soft felt piano harmonies or quiet
                architectural room acoustics at custom volume.
              </p>
            </div>

            <div className="neu-inset rounded-lg p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-pressed={!isMuted}
                  className={`min-h-[38px] px-3 py-1 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer ${
                    !isMuted
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface text-light-on-surface border border-light-outline-variant/60'
                  }`}
                >
                  {isMuted ? 'Enable Sound' : 'Playing'}
                </button>
                <div className="inline-flex items-center gap-1">
                  {(['piano', 'room'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeSoundscapeMode(mode)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-sm font-mono text-mono-sm uppercase cursor-pointer transition-colors ${
                        soundscapeMode === mode
                          ? 'bg-light-tertiary text-white'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {mode === 'piano' ? 'Soft Piano' : 'Room Tone'}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-3 font-mono text-mono-sm text-light-secondary">
                <span className="shrink-0">Piano Vol</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={Math.round(pianoVolume * 100)}
                  onChange={(e) => onChangePianoVolume(Number(e.target.value) / 100)}
                  aria-label="Soft piano ambient volume"
                  className="flex-1 accent-[#004C69] cursor-pointer"
                />
                <span className="tabular-nums w-9 text-right text-light-on-surface">
                  {Math.round(pianoVolume * 100)}%
                </span>
              </label>
            </div>
          </article>

          {/* 6. Stereoscopic VR Mode */}
          <article
            data-exp-card
            className="neu-surface neu-surface-hover rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="neu-inset w-11 h-11 rounded-lg flex items-center justify-center text-light-tertiary">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    vrpano
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                  06 · Stereoscopic View
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Mobile VR Mode
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Step inside any furnished room with dual side-by-side eye cameras, adjustable IPD
                lens spacing, and responsive gyroscope head tracking.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRunStudioCommand('vr')}
              className="w-full min-h-[44px] px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors inline-flex items-center justify-between cursor-pointer"
            >
              <span>Launch VR Headset View</span>
              <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                vrpano
              </span>
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
