export interface DevicePerformanceTier {
  isMobile: boolean;
  isLowTier: boolean;
  prefersReducedMotion: boolean;
  maxDpr: [number, number];
  shadowMapSize: number;
  maxAnisotropyCap: number;
  textureSize: number;
}

let cachedTier: DevicePerformanceTier | null = null;

export function getDevicePerformanceTier(): DevicePerformanceTier {
  if (cachedTier) return cachedTier;

  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isLowTier: false,
      prefersReducedMotion: false,
      maxDpr: [1, 1.75],
      shadowMapSize: 2048,
      maxAnisotropyCap: 8,
      textureSize: 512,
    };
  }

  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const deviceMemory = nav.deviceMemory ?? 8;
  const hardwareConcurrency = nav.hardwareConcurrency ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  const slowConnection =
    nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g';

  const isMobile = coarsePointer || smallViewport;
  const isLowTier = isMobile || deviceMemory <= 4 || hardwareConcurrency <= 4 || saveData || slowConnection;

  cachedTier = {
    isMobile,
    isLowTier,
    prefersReducedMotion,
    maxDpr: isLowTier ? [1, 1.35] : [1, 1.75],
    shadowMapSize: isLowTier ? 1024 : 2048,
    maxAnisotropyCap: isLowTier ? 4 : 8,
    textureSize: isLowTier ? 256 : 512,
  };

  return cachedTier;
}
