import { useEffect, useRef, useState } from 'react';
import {
  LIGHTING_PRESETS,
  LIGHTING_PRESET_ORDER,
  type LightingPresetId,
} from '../../data/showroomCatalog';

interface LightingMenuProps {
  activePreset: LightingPresetId;
  onSelectPreset: (preset: LightingPresetId) => void;
  variant?: 'dock' | 'hero';
}

export function LightingMenu({
  activePreset,
  onSelectPreset,
  variant = 'dock',
}: LightingMenuProps) {
  const [open, setOpen] = useState(false);
  const [popoverCoords, setPopoverCoords] = useState<{ bottom: number; left: number }>({
    bottom: 80,
    left: 16,
  });
  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const current = LIGHTING_PRESETS[activePreset];

  // Position popover via viewport coordinates so overflow-x-auto control bars never clip it
  useEffect(() => {
    if (!open || !rootRef.current || typeof window === 'undefined') return;

    const updatePosition = () => {
      if (!rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const popoverWidth = Math.min(256, window.innerWidth - 24);
      const bottom = Math.max(16, window.innerHeight - rect.top + 10);
      const preferredLeft = rect.right - popoverWidth;
      const clampedLeft = Math.max(
        12,
        Math.min(preferredLeft, window.innerWidth - popoverWidth - 12)
      );
      setPopoverCoords({ bottom, left: clampedLeft });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [open]);

  // Close menu on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const triggerClasses =
    variant === 'hero'
      ? `inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-sm bg-[#140F0C]/90 border font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          open
            ? 'border-accent-blue text-accent-blue'
            : 'border-white/25 text-white hover:border-accent-blue'
        }`
      : `inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          open
            ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
            : 'border-white/20 text-white/90 hover:border-accent-blue'
        }`;

  return (
    <div ref={rootRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Lighting preset menu, current: ${current.label}`}
        className={triggerClasses}
      >
        <span
          className="material-symbols-outlined text-body-md text-accent-blue"
          aria-hidden="true"
        >
          {current.icon}
        </span>
        <span>Lighting</span>
        <span className="hidden sm:inline text-white/50" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline text-white/85">{current.label}</span>
        <span className="material-symbols-outlined text-body-sm text-white/70" aria-hidden="true">
          {open ? 'expand_more' : 'expand_less'}
        </span>
      </button>

      {open && (
        <div
          ref={popoverRef}
          role="menu"
          aria-label="Scene lighting presets"
          style={{
            position: 'fixed',
            bottom: `${popoverCoords.bottom}px`,
            left: `${popoverCoords.left}px`,
          }}
          className="z-[90] w-[min(16rem,calc(100vw-1.5rem))] max-h-[60dvh] overflow-y-auto rounded-md bg-[#140F0C]/95 backdrop-blur-md border border-white/20 p-2 shadow-xl flex flex-col gap-1"
        >
          <div className="px-2.5 py-1.5 border-b border-white/10 flex items-center justify-between">
            <span className="font-label text-label-sm uppercase tracking-widest text-white/60">
              Lighting Atmosphere
            </span>
            <span className="font-mono text-[10px] text-accent-blue uppercase">3D Live</span>
          </div>

          {LIGHTING_PRESET_ORDER.map((presetId) => {
            const preset = LIGHTING_PRESETS[presetId];
            const selected = presetId === activePreset;
            return (
              <button
                key={presetId}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onSelectPreset(presetId);
                  setOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-sm flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-accent-blue/15 text-white border border-accent-blue/50'
                    : 'text-white/85 hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                  <div className="min-w-0">
                    <span className="block font-title text-[12px] font-medium leading-tight">
                      {preset.label}
                    </span>
                    <span className="block font-body text-[11px] text-white/60 leading-tight mt-0.5 truncate">
                      {preset.description}
                    </span>
                  </div>
                </div>

                {selected && (
                  <span
                    className="material-symbols-outlined text-body-md text-accent-blue shrink-0"
                    aria-hidden="true"
                  >
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
