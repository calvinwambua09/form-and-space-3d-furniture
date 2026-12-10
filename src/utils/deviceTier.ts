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
      maxDpr: [1, 1.5],
      shadowMapSize: 1024,
      maxAnisotropyCap: 8,
      textureSize: 224,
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
  const isLowTier =
    saveData || slowConnection || deviceMemory <= 2 || hardwareConcurrency <= 2;

  cachedTier = {
    isMobile,
    isLowTier,
    prefersReducedMotion,
    maxDpr: isLowTier ? [1, 1.35] : isMobile ? [1, 1.75] : [1, 2],
    shadowMapSize: isLowTier ? 1024 : isMobile ? 1536 : 2048,
    maxAnisotropyCap: isLowTier ? 4 : isMobile ? 8 : 16,
    textureSize: isLowTier ? 256 : 512,
  };

  return cachedTier;
}
