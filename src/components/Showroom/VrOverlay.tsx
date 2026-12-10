import { ROOM_SCENES, type RoomId } from '../../data/showroomCatalog';

interface VrOverlayProps {
  activeRoom: RoomId;
  vrIpdMm: number;
  gyroEnabled: boolean;
  isMuted: boolean;
  pianoVolume: number;
  onSelectRoom: (room: RoomId) => void;
  onChangeIpdMm: (mm: number) => void;
  onToggleGyro: () => void;
  onToggleMute: () => void;
  onChangePianoVolume: (volume: number) => void;
  onExitVr: () => void;
}

const ROOM_ORDER: RoomId[] = ['living', 'bedroom', 'dining'];

export function VrOverlay({
  activeRoom,
  vrIpdMm,
  gyroEnabled,
  isMuted,
  pianoVolume,
  onSelectRoom,
  onChangeIpdMm,
  onToggleGyro,
  onToggleMute,
  onChangePianoVolume,
  onExitVr,
}: VrOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[90]">
      {/* Left & Right Stereoscopic Optical Aperture Guides */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1/2 border-r border-black/85 shadow-[inset_0_0_64px_rgba(12,10,8,0.55)]"
      >
        <span className="absolute bottom-3 left-4 font-mono text-[10px] tracking-widest uppercase text-white/45">
          L · {ROOM_SCENES[activeRoom].label}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-1/2 border-l border-black/85 shadow-[inset_0_0_64px_rgba(12,10,8,0.55)]"
      >
        <span className="absolute bottom-3 right-4 font-mono text-[10px] tracking-widest uppercase text-white/45">
          R · {vrIpdMm}mm IPD
        </span>
      </div>

      {/* Center Headset Alignment Notch */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-7 rounded-t-full bg-black/90 border border-white/15"
      />

      {/* Compact Top-Center VR Control Strip */}
      <div className="pointer-events-auto absolute top-2.5 sm:top-3 left-1/2 -translate-x-1/2 w-fit max-w-[calc(100vw-1rem)] max-h-[42dvh] overflow-y-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-md bg-[#140F0C]/92 border border-white/20 text-white shadow-lg">
        <button
          type="button"
          onClick={onExitVr}
          className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm bg-white text-[#140F0C] hover:bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            close
          </span>
          <span>Exit VR</span>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1 sm:border-l sm:border-white/15 sm:pl-2">
          {ROOM_ORDER.map((rid) => {
            const active = activeRoom === rid;
            return (
              <button
                key={rid}
                type="button"
                onClick={() => onSelectRoom(rid)}
                aria-pressed={active}
                className={`min-h-[36px] sm:min-h-0 px-2 py-1 rounded-sm font-label text-label-sm uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-accent-blue text-[#140F0C] font-semibold'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {ROOM_SCENES[rid].label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleGyro}
          aria-pressed={gyroEnabled}
          className={`inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded-sm border font-label text-label-sm uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
            gyroEnabled
              ? 'border-accent-blue text-accent-blue bg-accent-blue/15'
              : 'border-white/20 text-white/80 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            screen_rotation
          </span>
          <span>{gyroEnabled ? 'Gyro On' : 'Gyro Look'}</span>
        </button>

        <label className="inline-flex items-center gap-1.5 sm:border-l sm:border-white/15 sm:pl-2 font-mono text-mono-sm text-white/80 whitespace-nowrap">
          <span>IPD</span>
          <input
            type="range"
            min={56}
            max={74}
            step={1}
            value={vrIpdMm}
            onChange={(e) => onChangeIpdMm(Number(e.target.value))}
            aria-label="VR interpupillary distance in millimeters"
            className="w-14 sm:w-16 accent-[#38BDF8] cursor-pointer"
          />
          <span className="tabular-nums w-8 text-right">{vrIpdMm}mm</span>
        </label>

        <div className="inline-flex items-center gap-2 sm:border-l sm:border-white/15 sm:pl-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute showroom sound' : 'Mute showroom sound'}
            className={`inline-flex items-center justify-center gap-1 min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 px-2 py-1 rounded-sm border font-label text-label-sm uppercase tracking-wider transition-colors cursor-pointer ${
              !isMuted
                ? 'border-accent-blue text-accent-blue bg-accent-blue/15'
                : 'border-white/20 text-white/75'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {isMuted ? 'volume_off' : 'volume_up'}
            </span>
          </button>

          <label className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-white/80 whitespace-nowrap">
            <span>Piano</span>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={Math.round(pianoVolume * 100)}
              onChange={(e) => onChangePianoVolume(Number(e.target.value) / 100)}
              aria-label="Soft piano volume"
              className="w-14 sm:w-16 accent-[#38BDF8] cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
