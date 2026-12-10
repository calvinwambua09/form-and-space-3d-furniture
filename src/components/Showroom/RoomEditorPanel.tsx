import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  CEILING_SWATCHES,
  COVE_SWATCHES,
  FLOOR_MATERIAL_OPTIONS,
  FRAME_SWATCHES,
  PANELLING_SWATCHES,
  ROOM_SURFACE_LABELS,
  ROOM_THEME_PRESETS,
  RUG_SWATCHES,
  WALL_PAINT_SWATCHES,
  WALL_SHEEN_OPTIONS,
  type RoomCustomization,
  type RoomSurfaceId,
} from '../../data/showroomCatalog';

interface RoomEditorPanelProps {
  open: boolean;
  activeSurface: RoomSurfaceId;
  roomConfig: RoomCustomization;
  onSelectSurface: (surface: RoomSurfaceId) => void;
  onUpdateRoom: (patch: Partial<RoomCustomization>) => void;
  onResetRoom: () => void;
  onClose: () => void;
}

const SURFACE_TABS: RoomSurfaceId[] = [
  'allWalls',
  'backWall',
  'leftWall',
  'panelling',
  'floor',
  'ceiling',
  'frames',
  'cove',
  'rug',
];

export function RoomEditorPanel({
  open,
  activeSurface,
  roomConfig,
  onSelectSurface,
  onUpdateRoom,
  onResetRoom,
  onClose,
}: RoomEditorPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!open || !el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, x: -16, scale: 0.98 },
      { opacity: 1, x: 0, scale: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [open]);

  if (!open) return null;

  const isWallTab =
    activeSurface === 'allWalls' || activeSurface === 'backWall' || activeSurface === 'leftWall';

  const currentColor = (() => {
    switch (activeSurface) {
      case 'allWalls':
      case 'backWall':
        return roomConfig.backWallColor;
      case 'leftWall':
        return roomConfig.leftWallColor;
      case 'panelling':
        return roomConfig.panellingColor;
      case 'floor':
        return roomConfig.floorColor;
      case 'ceiling':
        return roomConfig.ceilingColor;
      case 'frames':
        return roomConfig.frameColor;
      case 'cove':
        return roomConfig.coveColor;
      case 'rug':
        return roomConfig.rugColor;
    }
  })();

  const applyColor = (hex: string) => {
    switch (activeSurface) {
      case 'allWalls':
        onUpdateRoom({ backWallColor: hex, leftWallColor: hex, baseboardColor: hex });
        break;
      case 'backWall':
        onUpdateRoom({ backWallColor: hex });
        break;
      case 'leftWall':
        onUpdateRoom({ leftWallColor: hex });
        break;
      case 'panelling':
        onUpdateRoom({ panellingColor: hex });
        break;
      case 'floor':
        onUpdateRoom({ floorColor: hex });
        break;
      case 'ceiling':
        onUpdateRoom({ ceilingColor: hex });
        break;
      case 'frames':
        onUpdateRoom({ frameColor: hex });
        break;
      case 'cove':
        onUpdateRoom({ coveColor: hex });
        break;
      case 'rug':
        onUpdateRoom({ rugColor: hex });
        break;
    }
  };

  const activeSwatches = (() => {
    if (isWallTab) return WALL_PAINT_SWATCHES;
    if (activeSurface === 'panelling') return PANELLING_SWATCHES;
    if (activeSurface === 'ceiling') return CEILING_SWATCHES;
    if (activeSurface === 'frames') return FRAME_SWATCHES;
    if (activeSurface === 'cove') return COVE_SWATCHES;
    if (activeSurface === 'rug') return RUG_SWATCHES;
    return [
      { name: 'Natural Finish', hex: '#FFFFFF' },
      { name: 'Warm Sand', hex: '#EBE1D1' },
      { name: 'Smoked Walnut', hex: '#8C7056' },
      { name: 'Charcoal Wash', hex: '#54504C' },
    ];
  })();

  return (
    <aside
      ref={panelRef}
      aria-label="Room Paint and Surfaces Studio"
      className="pointer-events-auto w-[min(23.5rem,calc(100vw-2rem))] max-h-[calc(100dvh-10.5rem)] sm:max-h-[calc(100dvh-12rem)] overflow-y-auto rounded-md bg-light-surface-container-lowest/95 border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 sm:gap-4 shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            Room Studio · Click Any Surface in 3D
          </span>
          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 leading-snug">
            Paint &amp; Surfaces
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close room editor"
          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      {/* Surface Selector Grid */}
      <div className="flex flex-col gap-1.5">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
          Target Surface
        </span>
        <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Editable room surfaces">
          {SURFACE_TABS.map((surfaceId) => {
            const active = activeSurface === surfaceId;
            return (
              <button
                key={surfaceId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSurface(surfaceId)}
                className={`min-h-[38px] sm:min-h-0 px-2.5 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-wider sm:tracking-widest text-left transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {ROOM_SURFACE_LABELS[surfaceId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Floor Material Picker when Floor tab is active */}
      {activeSurface === 'floor' && (
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/50">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Floor Material
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {FLOOR_MATERIAL_OPTIONS.map((mat) => {
              const selected = roomConfig.floorMaterial === mat.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => onUpdateRoom({ floorMaterial: mat.id, floorColor: '#FFFFFF' })}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-sm border text-left transition-colors cursor-pointer min-w-0 ${
                    selected
                      ? 'border-light-primary bg-light-surface-container-low'
                      : 'border-light-outline-variant/60 hover:border-light-primary'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full border border-light-outline-variant shrink-0"
                    style={{ backgroundColor: mat.swatchHex }}
                  />
                  <span className="font-body text-body-sm text-light-on-surface truncate">
                    {mat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color Swatches + Custom Color Picker */}
      <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant/50">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            {activeSurface === 'floor' ? 'Surface Tint' : 'Paint & Color'}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface uppercase tabular-nums">
            {currentColor}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeSwatches.map((swatch) => {
            const selected = currentColor.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.name}
                type="button"
                title={swatch.name}
                aria-label={`Paint ${ROOM_SURFACE_LABELS[activeSurface]} ${swatch.name}`}
                aria-pressed={selected}
                onClick={() => applyColor(swatch.hex)}
                className={`w-9 h-9 sm:w-7 sm:h-7 rounded-full border transition-all duration-150 cursor-pointer ${
                  selected
                    ? 'border-light-primary ring-2 ring-accent-blue scale-110'
                    : 'border-light-outline-variant hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}

          {/* Custom Native Color Picker */}
          <label
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary cursor-pointer"
            title="Pick any custom paint color"
          >
            <input
              type="color"
              value={currentColor}
              onChange={(e) => applyColor(e.target.value)}
              aria-label={`Custom color for ${ROOM_SURFACE_LABELS[activeSurface]}`}
              className="w-4 h-4 border-0 bg-transparent p-0 cursor-pointer"
            />
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">
              Custom
            </span>
          </label>
        </div>
      </div>

      {/* Wall Sheen Selector */}
      {isWallTab && (
        <div className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant/50">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            Wall Plaster Sheen
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {WALL_SHEEN_OPTIONS.map((sheen) => {
              const selected = roomConfig.wallSheen === sheen.id;
              return (
                <button
                  key={sheen.id}
                  type="button"
                  onClick={() => onUpdateRoom({ wallSheen: sheen.id })}
                  className={`px-2 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-wider transition-colors cursor-pointer ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {sheen.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* One-Click Full Room Palettes */}
      <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/50">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
          Full Room Palettes
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {ROOM_THEME_PRESETS.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onUpdateRoom(theme.config)}
              className="px-2.5 py-1.5 rounded-sm border border-light-outline-variant/70 bg-light-surface-container-low hover:border-light-primary font-label text-label-sm uppercase tracking-widest text-light-on-surface text-left transition-colors cursor-pointer"
            >
              {theme.label}
            </button>
          ))}
        </div>
      </div>

      <footer className="pt-2 border-t border-light-outline-variant/50 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onResetRoom}
          className="px-3 py-2 rounded-sm border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer"
        >
          Reset Room
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer"
        >
          Done
        </button>
      </footer>
    </aside>
  );
}
