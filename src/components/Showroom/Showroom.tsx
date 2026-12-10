import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARCHITECTURAL_CALLOUTS,
  DEFAULT_ROOM_CUSTOMIZATION,
  HERO_CAMERA_VIEW,
  PLACEABLE_FURNITURE_CATALOG,
  ROOM_SCENES,
  ROOM_SURFACE_LABELS,
  SHOWROOM_PRODUCTS,
  type FinishId,
  type FurnitureTransform,
  type LightingPresetId,
  type PlaceableFurnitureKey,
  type PlacedFurnitureItem,
  type ProductId,
  type RoomCustomization,
  type RoomId,
  type RoomSurfaceId,
  type WallArtStyleId,
} from '../../data/showroomCatalog';
import type { CatalogPlacementFilter } from './AddFurnitureMenu';
import { Hero } from '../Hero/Hero';
import { ProductHotspot } from '../ProductHotspot/ProductHotspot';
import type { CalloutAnchorMap, HotspotAnchorMap } from '../Scene/ShowroomScene';
import type { CameraGoal } from '../Scene/CameraRig';
import type { SoundscapeMode } from '../../audio/ambientSoundscape';
import { MagneticButton } from '../Motion/MagneticButton';
import { LightingMenu } from './LightingMenu';
import { ArchitecturalCallout } from './ArchitecturalCallout';

const loadShowroomScene = () =>
  import('../Scene/ShowroomScene').then((m) => ({ default: m.ShowroomScene }));
const ShowroomScene = lazy(loadShowroomScene);
const ProductPanel = lazy(() =>
  import('../ProductPanel/ProductPanel').then((m) => ({ default: m.ProductPanel }))
);
const RoomEditorPanel = lazy(() =>
  import('./RoomEditorPanel').then((m) => ({ default: m.RoomEditorPanel }))
);
const AddFurnitureMenu = lazy(() =>
  import('./AddFurnitureMenu').then((m) => ({ default: m.AddFurnitureMenu }))
);
const PlacedPiecePanel = lazy(() =>
  import('./PlacedPiecePanel').then((m) => ({ default: m.PlacedPiecePanel }))
);
const VrOverlay = lazy(() =>
  import('./VrOverlay').then((m) => ({ default: m.VrOverlay }))
);

const ZERO_TRANSFORM: FurnitureTransform = { x: 0, z: 0, rotY: 0 };

export interface StudioCommand {
  type: 'add-furniture' | 'wall-art' | 'paint-room' | 'vr';
  nonce: number;
}

interface ShowroomProps {
  activeRoom: RoomId;
  onSelectRoom: (room: RoomId) => void;
  inShowroomMode: boolean;
  onEnterShowroom: () => void;
  onExploreCollection: () => void;
  selectedProductId: ProductId | null;
  onSelectProduct: (id: ProductId | null) => void;
  finishes: Record<ProductId, FinishId>;
  onSelectFinish: (productId: ProductId, finishId: FinishId) => void;
  resetSignal: number;
  isMuted: boolean;
  soundscapeMode: SoundscapeMode;
  pianoVolume: number;
  onToggleMute: () => void;
  onChangeSoundscapeMode: (mode: SoundscapeMode) => void;
  onChangePianoVolume: (volume: number) => void;
  lightingPreset?: LightingPresetId;
  onChangeLightingPreset?: (preset: LightingPresetId) => void;
  studioCommand?: StudioCommand | null;
}

const ROOM_ORDER: RoomId[] = ['living', 'bedroom', 'dining'];

const HOTSPOT_PRODUCT_IDS: ProductId[] = [
  'lune-sofa',
  'walnut-table',
  'atelier-bed',
  'travertine-nightstand',
  'monolith-dining-table',
  'curved-dining-chairs',
  'halo-pendant',
];

const ROOM_DOCK_ITEMS: Record<RoomId, Array<{ id: ProductId; label: string }>> = {
  living: [
    { id: 'lune-sofa', label: 'Curved Sofa' },
    { id: 'walnut-table', label: 'Coffee Table' },
    { id: 'ceramic-decor', label: 'Vase & Books' },
    { id: 'indoor-plant', label: 'Olive Planter' },
    { id: 'wall-art', label: 'Wall Art' },
  ],
  bedroom: [
    { id: 'atelier-bed', label: 'Platform Bed' },
    { id: 'travertine-nightstand', label: 'Bedside Plinth' },
  ],
  dining: [
    { id: 'monolith-dining-table', label: 'Dining Table' },
    { id: 'curved-dining-chairs', label: 'Dining Chairs' },
    { id: 'halo-pendant', label: 'Halo Luminaire' },
  ],
};

export function Showroom({
  activeRoom,
  onSelectRoom,
  inShowroomMode,
  onEnterShowroom,
  onExploreCollection,
  selectedProductId,
  onSelectProduct,
  finishes,
  onSelectFinish,
  resetSignal,
  isMuted,
  soundscapeMode,
  pianoVolume,
  onToggleMute,
  onChangeSoundscapeMode,
  onChangePianoVolume,
  lightingPreset: controlledLightingPreset,
  onChangeLightingPreset,
  studioCommand,
}: ShowroomProps) {
  const scrollSectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);

  const luneSofaAnchorRef = useRef<HTMLDivElement | null>(null);
  const walnutTableAnchorRef = useRef<HTMLDivElement | null>(null);
  const atelierBedAnchorRef = useRef<HTMLDivElement | null>(null);
  const nightstandAnchorRef = useRef<HTMLDivElement | null>(null);
  const diningTableAnchorRef = useRef<HTMLDivElement | null>(null);
  const diningChairsAnchorRef = useRef<HTMLDivElement | null>(null);
  const haloPendantAnchorRef = useRef<HTMLDivElement | null>(null);

  const hotspotAnchors = useMemo<HotspotAnchorMap>(
    () => ({
      'lune-sofa': luneSofaAnchorRef,
      'walnut-table': walnutTableAnchorRef,
      'atelier-bed': atelierBedAnchorRef,
      'travertine-nightstand': nightstandAnchorRef,
      'monolith-dining-table': diningTableAnchorRef,
      'curved-dining-chairs': diningChairsAnchorRef,
      'halo-pendant': haloPendantAnchorRef,
    }),
    []
  );

  const framesCalloutRef = useRef<HTMLDivElement | null>(null);
  const panellingCalloutRef = useRef<HTMLDivElement | null>(null);
  const backWallCalloutRef = useRef<HTMLDivElement | null>(null);
  const floorCalloutRef = useRef<HTMLDivElement | null>(null);
  const coveCalloutRef = useRef<HTMLDivElement | null>(null);

  const calloutAnchors = useMemo<CalloutAnchorMap>(
    () => ({
      frames: framesCalloutRef,
      panelling: panellingCalloutRef,
      backWall: backWallCalloutRef,
      floor: floorCalloutRef,
      cove: coveCalloutRef,
    }),
    []
  );

  const [canvasMounted, setCanvasMounted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [loaderDismissed, setLoaderDismissed] = useState(false);
  const [isCanvasInView, setIsCanvasInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );

  // Paint Hero & Navigation on Frame 0 while warming ShowroomScene chunk immediately
  useEffect(() => {
    void loadShowroomScene();
    const rafId = requestAnimationFrame(() => {
      setCanvasMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);
  const [hoveredProductId, setHoveredProductId] = useState<ProductId | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [vrMode, setVrMode] = useState(false);
  const [vrIpdMm, setVrIpdMm] = useState(64);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [internalLightingPreset, setInternalLightingPreset] = useState<LightingPresetId>('morning');
  const lightingPreset = controlledLightingPreset ?? internalLightingPreset;
  const setLightingPreset = useCallback(
    (next: LightingPresetId) => {
      if (onChangeLightingPreset) {
        onChangeLightingPreset(next);
      } else {
        setInternalLightingPreset(next);
      }
    },
    [onChangeLightingPreset]
  );
  const [roomConfig, setRoomConfig] = useState<RoomCustomization>(DEFAULT_ROOM_CUSTOMIZATION);
  const [wallArtStyle, setWallArtStyle] = useState<WallArtStyleId>('bas-relief');
  const [roomEditorOpen, setRoomEditorOpen] = useState(false);
  const [addFurnitureOpen, setAddFurnitureOpen] = useState(false);
  const [addCatalogFilter, setAddCatalogFilter] = useState<CatalogPlacementFilter>('all');
  const [activeSurface, setActiveSurface] = useState<RoomSurfaceId>('allWalls');
  const [hoveredSurface, setHoveredSurface] = useState<RoomSurfaceId | null>(null);
  const [hoveredCalloutSurface, setHoveredCalloutSurface] = useState<RoomSurfaceId | null>(null);
  const [furnitureTransforms, setFurnitureTransforms] = useState<
    Partial<Record<ProductId, FurnitureTransform>>
  >({});
  const [placedItems, setPlacedItems] = useState<PlacedFurnitureItem[]>([]);
  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);
  const [hoveredPlacedId, setHoveredPlacedId] = useState<string | null>(null);
  const [storyStep, setStoryStep] = useState<1 | 2>(1);
  const [cursorSwayAllowedByScroll, setCursorSwayAllowedByScroll] = useState(true);
  const [isDesktopStory, setIsDesktopStory] = useState(false);
  const [isTouchOrNarrow, setIsTouchOrNarrow] = useState(false);

  const heroScrollRef = useRef<HTMLDivElement | null>(null);
  const storyOverlayRef = useRef<HTMLDivElement | null>(null);
  const storyBarRef = useRef<HTMLDivElement | null>(null);
  const storyPctRef = useRef<HTMLSpanElement | null>(null);
  const prevRoomRef = useRef<RoomId>(activeRoom);
  const nextPlacedIdRef = useRef(1);

  const [cameraGoal, setCameraGoal] = useState<CameraGoal>({
    position: HERO_CAMERA_VIEW.position,
    target: HERO_CAMERA_VIEW.target,
    nonce: 0,
  });

  // Pause WebGL render loop automatically when canvas scrolls off-screen or browser tab is hidden
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsCanvasInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '80px', threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Track desktop vs mobile + reduced motion + touch pointer for Scroll Storytelling & touch-scroll ergonomics
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setIsDesktopStory(mqDesktop.matches && !mqMotion.matches);
      setIsTouchOrNarrow(mqCoarse.matches || !mqDesktop.matches);
    };
    update();
    mqDesktop.addEventListener('change', update);
    mqMotion.addEventListener('change', update);
    mqCoarse.addEventListener('change', update);
    return () => {
      mqDesktop.removeEventListener('change', update);
      mqMotion.removeEventListener('change', update);
      mqCoarse.removeEventListener('change', update);
    };
  }, []);

  // Prevent mobile drawer/dock collision by collapsing the bottom dock when an inspector opens on < 768px
  const hasDrawerOpen = Boolean(
    selectedProductId || selectedPlacedId || roomEditorOpen || addFurnitureOpen
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !hasDrawerOpen) return;
    if (window.innerWidth < 768) {
      setDockExpanded(false);
    }
  }, [hasDrawerOpen]);

  // Smooth fade-out of non-blocking 3D loading status badge once WebGL scene mounts
  useEffect(() => {
    if (!sceneReady || loaderDismissed) return;
    if (typeof window === 'undefined') {
      setLoaderDismissed(true);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setLoaderDismissed(true);
      return;
    }

    const timerId = window.setTimeout(() => setLoaderDismissed(true), 320);
    return () => window.clearTimeout(timerId);
  }, [sceneReady, loaderDismissed]);

  // Animation 3: Zero-rerender passive scroll tracking synchronizing camera + direct DOM story overlay updates
  const storyTrackActive = isDesktopStory && !inShowroomMode && !selectedProductId && !isFullscreen;

  useEffect(() => {
    if (!storyTrackActive || !scrollSectionRef.current) {
      scrollProgressRef.current = 0;
      setStoryStep(1);
      setCursorSwayAllowedByScroll(true);
      if (heroScrollRef.current) {
        heroScrollRef.current.style.opacity = '1';
        heroScrollRef.current.style.pointerEvents = '';
      }
      if (storyOverlayRef.current) {
        storyOverlayRef.current.style.opacity = '0';
        storyOverlayRef.current.style.visibility = 'hidden';
      }
      return;
    }

    const applyScrollUi = (p: number) => {
      const heroOp = Math.max(0, 1 - p * 2.4);
      if (heroScrollRef.current) {
        heroScrollRef.current.style.opacity = heroOp.toFixed(3);
        heroScrollRef.current.style.pointerEvents = heroOp <= 0.08 ? 'none' : '';
      }

      const capOp = Math.min(1, Math.max(0, (p - 0.18) * 2.2));
      if (storyOverlayRef.current) {
        storyOverlayRef.current.style.opacity = capOp.toFixed(3);
        storyOverlayRef.current.style.visibility = capOp > 0.02 ? 'visible' : 'hidden';
      }

      const pct = `${Math.round(p * 100)}%`;
      if (storyBarRef.current) {
        storyBarRef.current.style.width = pct;
      }
      if (storyPctRef.current) {
        storyPctRef.current.textContent = pct;
      }

      const nextStep: 1 | 2 = p > 0.56 ? 2 : 1;
      setStoryStep((prev) => (prev === nextStep ? prev : nextStep));
      const nextSway = p < 0.15;
      setCursorSwayAllowedByScroll((prev) => (prev === nextSway ? prev : nextSway));
    };

    let rafPending = false;
    const syncProgress = () => {
      rafPending = false;
      const section = scrollSectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / totalScrollable));
      scrollProgressRef.current = progress;
      applyScrollUi(progress);
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(syncProgress);
    };

    syncProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [storyTrackActive]);

  // Reset hover states and cursor whenever active room changes
  useEffect(() => {
    document.body.style.cursor = 'default';
    setHoveredProductId(null);
    setHoveredPlacedId(null);
    setHoveredSurface(null);
    setHoveredCalloutSurface(null);
  }, [activeRoom]);

  const mountedCameraSyncRef = useRef(false);

  // Animation 5 & Showroom Mode Transitions: Camera goal sync across Hero, Showroom, Rooms, and Collection Inspect
  useEffect(() => {
    if (!mountedCameraSyncRef.current) {
      mountedCameraSyncRef.current = true;
      prevRoomRef.current = activeRoom;
      return;
    }

    const roomChanged = prevRoomRef.current !== activeRoom;
    prevRoomRef.current = activeRoom;

    if (selectedProductId) {
      const productView = SHOWROOM_PRODUCTS[selectedProductId].cameraView;
      setCameraGoal((prev) => ({
        position: productView.position,
        target: productView.target,
        nonce: prev.nonce + 1,
      }));
      return;
    }

    const view =
      inShowroomMode || roomChanged || activeRoom !== 'living'
        ? ROOM_SCENES[activeRoom].cameraView
        : HERO_CAMERA_VIEW;

    setCameraGoal((prev) => ({
      position: view.position,
      target: view.target,
      nonce: prev.nonce + 1,
    }));
  }, [activeRoom, inShowroomMode, selectedProductId, resetSignal]);

  // Listen to native fullscreen exit
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Allow Escape key to exit VR mode cleanly
  useEffect(() => {
    if (!vrMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVrMode(false);
        setGyroEnabled(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vrMode]);

  const handleSelectProduct = useCallback(
    (id: ProductId) => {
      const product = SHOWROOM_PRODUCTS[id];
      if (product.room !== activeRoom) {
        onSelectRoom(product.room);
      }
      setRoomEditorOpen(false);
      setAddFurnitureOpen(false);
      setSelectedPlacedId(null);
      onSelectProduct(id);
      setCameraGoal((prev) => ({
        position: product.cameraView.position,
        target: product.cameraView.target,
        nonce: prev.nonce + 1,
      }));
    },
    [activeRoom, onSelectProduct, onSelectRoom]
  );

  const handleSelectSurface = useCallback(
    (surface: RoomSurfaceId) => {
      onSelectProduct(null);
      setSelectedPlacedId(null);
      setAddFurnitureOpen(false);
      setActiveSurface(surface);
      setRoomEditorOpen(true);
    },
    [onSelectProduct]
  );

  const handleUpdateRoom = useCallback((patch: Partial<RoomCustomization>) => {
    setRoomConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetRoom = useCallback(() => {
    setRoomConfig(DEFAULT_ROOM_CUSTOMIZATION);
    setFurnitureTransforms({});
  }, []);

  const handleUpdateTransform = useCallback(
    (productId: ProductId, next: FurnitureTransform) => {
      setFurnitureTransforms((prev) => ({ ...prev, [productId]: next }));
    },
    []
  );

  const handleAddFurniturePiece = useCallback(
    (catalogKey: PlaceableFurnitureKey) => {
      const spec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === catalogKey);
      if (!spec) return;

      const existingInRoom = placedItems.filter((i) => i.room === activeRoom);

      if (spec.placement === 'wall') {
        const wallSpots: Array<{ wallSide: 'back' | 'left'; x: number; y: number; z: number; rotY: number }> = [
          { wallSide: 'back', x: 1.5, y: 2.02, z: -2.73, rotY: 0 },
          { wallSide: 'back', x: -1.95, y: 2.02, z: -2.73, rotY: 0 },
          { wallSide: 'left', x: -3.532, y: 2.02, z: 1.55, rotY: Math.PI / 2 },
          { wallSide: 'left', x: -3.47, y: 2.02, z: -0.7, rotY: Math.PI / 2 },
          { wallSide: 'left', x: -3.532, y: 2.02, z: 2.45, rotY: Math.PI / 2 },
        ];
        const existingWallCount = existingInRoom.filter((i) => {
          const itemSpec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === i.catalogKey);
          return itemSpec?.placement === 'wall';
        }).length;
        const spot = wallSpots[existingWallCount % wallSpots.length];

        const newItem: PlacedFurnitureItem = {
          instanceId: `placed-${nextPlacedIdRef.current++}`,
          catalogKey,
          room: activeRoom,
          x: spot.x,
          y: spot.y,
          z: spot.z,
          rotY: spot.rotY,
          wallSide: spot.wallSide,
          finishId: spec.defaultFinish,
          artStyleId: spec.defaultArtStyle,
        };

        setPlacedItems((prev) => [...prev, newItem]);
        onSelectProduct(null);
        setRoomEditorOpen(false);
        setAddFurnitureOpen(false);
        setSelectedPlacedId(newItem.instanceId);
        return;
      }

      const spawnSpots: Array<[number, number, number]> = [
        [1.55, 0.55, -0.45],
        [-1.95, 0.45, 0.55],
        [1.65, -1.25, -0.6],
        [-2.05, 1.55, 0.4],
        [0.45, 1.65, 0],
      ];
      const existingFloorCount = existingInRoom.filter((i) => {
        const itemSpec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === i.catalogKey);
        return itemSpec?.placement !== 'wall';
      }).length;
      const spot = spawnSpots[existingFloorCount % spawnSpots.length];
      const jitter = Math.floor(existingFloorCount / spawnSpots.length) * 0.25;

      const newItem: PlacedFurnitureItem = {
        instanceId: `placed-${nextPlacedIdRef.current++}`,
        catalogKey,
        room: activeRoom,
        x: spot[0] + jitter,
        z: spot[1],
        rotY: spot[2],
        finishId: spec.defaultFinish,
      };

      setPlacedItems((prev) => [...prev, newItem]);
      onSelectProduct(null);
      setRoomEditorOpen(false);
      setAddFurnitureOpen(false);
      setSelectedPlacedId(newItem.instanceId);
    },
    [activeRoom, onSelectProduct, placedItems]
  );

  const handleSelectPlaced = useCallback(
    (instanceId: string) => {
      onSelectProduct(null);
      setRoomEditorOpen(false);
      setAddFurnitureOpen(false);
      setSelectedPlacedId(instanceId);
    },
    [onSelectProduct]
  );

  const handleUpdatePlaced = useCallback(
    (instanceId: string, patch: Partial<PlacedFurnitureItem>) => {
      setPlacedItems((prev) =>
        prev.map((item) => (item.instanceId === instanceId ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const handleDuplicatePlaced = useCallback((source: PlacedFurnitureItem) => {
    const spec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === source.catalogKey);
    const isWall = spec?.placement === 'wall';
    const dup: PlacedFurnitureItem = {
      ...source,
      instanceId: `placed-${nextPlacedIdRef.current++}`,
      x: isWall && source.wallSide !== 'left' ? Math.min(1.9, source.x + 0.55) : isWall ? source.x : Math.min(2.3, source.x + 0.45),
      z: isWall && source.wallSide === 'left' ? Math.min(2.6, source.z + 0.55) : isWall ? source.z : Math.min(2.3, source.z + 0.25),
    };
    setPlacedItems((prev) => [...prev, dup]);
    setSelectedPlacedId(dup.instanceId);
  }, []);

  const handleRemovePlaced = useCallback((instanceId: string) => {
    setPlacedItems((prev) => prev.filter((item) => item.instanceId !== instanceId));
    setSelectedPlacedId((prev) => (prev === instanceId ? null : prev));
  }, []);

  const handleSwitchRoom = useCallback(
    (nextRoom: RoomId) => {
      if (nextRoom === activeRoom && !selectedProductId && !selectedPlacedId) return;
      onSelectProduct(null);
      setSelectedPlacedId(null);
      setHoveredProductId(null);
      setHoveredPlacedId(null);
      onSelectRoom(nextRoom);
      const view = ROOM_SCENES[nextRoom].cameraView;
      setCameraGoal((prev) => ({
        position: view.position,
        target: view.target,
        nonce: prev.nonce + 1,
      }));
    },
    [activeRoom, onSelectProduct, onSelectRoom, selectedPlacedId, selectedProductId]
  );

  const handleFocusCamera = useCallback((id: ProductId) => {
    const product = SHOWROOM_PRODUCTS[id];
    setCameraGoal((prev) => ({
      position: product.cameraView.position,
      target: product.cameraView.target,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleResetCamera = useCallback(() => {
    onSelectProduct(null);
    setSelectedPlacedId(null);
    const view = inShowroomMode
      ? ROOM_SCENES[activeRoom].cameraView
      : activeRoom === 'living'
        ? HERO_CAMERA_VIEW
        : ROOM_SCENES[activeRoom].cameraView;
    setCameraGoal((prev) => ({
      position: view.position,
      target: view.target,
      nonce: prev.nonce + 1,
    }));
  }, [activeRoom, inShowroomMode, onSelectProduct]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = viewportRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const handleToggleVrMode = useCallback(async () => {
    const nextVr = !vrMode;
    setVrMode(nextVr);

    if (nextVr) {
      onSelectProduct(null);
      setSelectedPlacedId(null);
      setRoomEditorOpen(false);
      setAddFurnitureOpen(false);
      if (!inShowroomMode) {
        onEnterShowroom();
      }
      const el = viewportRef.current;
      if (el && !document.fullscreenElement) {
        try {
          await el.requestFullscreen();
          setIsFullscreen(true);
        } catch {
          // Fullscreen blocked in embedded iframe; CSS fixed viewport still renders full-screen VR
        }
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orientation?.lock) {
        try {
          await orientation.lock('landscape');
        } catch {
          // Ignore on desktop or unsupported browsers
        }
      }
    } else {
      setGyroEnabled(false);
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Ignore on unsupported browsers
      }
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore
        }
      }
    }
  }, [inShowroomMode, onEnterShowroom, onSelectProduct, vrMode]);

  const handleToggleGyro = useCallback(async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const devOri = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> })
      | undefined;
    if (devOri?.requestPermission) {
      try {
        const res = await devOri.requestPermission();
        if (res !== 'granted') return;
      } catch {
        return;
      }
    }
    setGyroEnabled(true);
  }, [gyroEnabled]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const activeRoomConfig = ROOM_SCENES[activeRoom];
  const frameloopActive = isCanvasInView && isTabVisible;
  const heroOverlayVisible =
    !inShowroomMode &&
    !vrMode &&
    !selectedProductId &&
    !selectedPlacedId &&
    !roomEditorOpen &&
    !addFurnitureOpen;
  const isInteractiveMode =
    inShowroomMode ||
    vrMode ||
    Boolean(selectedProductId) ||
    Boolean(selectedPlacedId) ||
    roomEditorOpen ||
    addFurnitureOpen ||
    isFullscreen;
  const interactiveCanvasEnabled = !isTouchOrNarrow || isInteractiveMode;

  const lastStudioNonceRef = useRef<number>(0);
  useEffect(() => {
    if (!studioCommand || studioCommand.nonce === lastStudioNonceRef.current) return;
    lastStudioNonceRef.current = studioCommand.nonce;

    onSelectProduct(null);
    setSelectedPlacedId(null);

    if (studioCommand.type === 'add-furniture') {
      setRoomEditorOpen(false);
      setAddCatalogFilter('all');
      setAddFurnitureOpen(true);
    } else if (studioCommand.type === 'wall-art') {
      setRoomEditorOpen(false);
      setAddCatalogFilter('wall');
      setAddFurnitureOpen(true);
    } else if (studioCommand.type === 'paint-room') {
      setAddFurnitureOpen(false);
      setActiveSurface('allWalls');
      setRoomEditorOpen(true);
    } else if (studioCommand.type === 'vr' && !vrMode) {
      void handleToggleVrMode();
    }
  }, [handleToggleVrMode, onSelectProduct, studioCommand, vrMode]);

  return (
    <section
      id="showroom"
      ref={scrollSectionRef}
      aria-label="Interactive 3D Furniture Showroom"
      className={`relative w-full bg-[#EFE9DF] ${
        isFullscreen || vrMode
          ? 'fixed inset-0 z-[80] h-[100dvh]'
          : storyTrackActive
            ? 'h-[185dvh]'
            : 'h-[100dvh] min-h-[540px] [@media(max-height:500px)]:min-h-[420px]'
      }`}
    >
      <div
        ref={viewportRef}
        className={`w-full overflow-hidden bg-gradient-to-br from-[#F4EFE6] via-[#EAE2D4] to-[#DCD1BF] ${
          isFullscreen || vrMode
            ? 'h-full relative'
            : storyTrackActive
              ? 'sticky top-0 h-[100dvh]'
              : 'relative h-full'
        }`}
      >
        {/* Lazy-Loaded Live 3D Architectural Pavilion Canvas (mounts after Frame 0 Hero paint) */}
        {canvasMounted && (
          <Suspense fallback={null}>
            <ShowroomScene
              activeRoom={activeRoom}
              lightingPreset={lightingPreset}
              roomConfig={roomConfig}
              activeSurface={roomEditorOpen ? activeSurface : null}
              hoveredSurface={hoveredSurface}
              furnitureTransforms={furnitureTransforms}
              placedItems={placedItems}
              selectedPlacedId={selectedPlacedId}
              hoveredPlacedId={hoveredPlacedId}
              cameraGoal={cameraGoal}
              selectedProductId={selectedProductId}
              hoveredProductId={hoveredProductId}
              finishes={finishes}
              wallArtStyle={wallArtStyle}
              interactiveEnabled={interactiveCanvasEnabled}
              frameloopActive={frameloopActive}
              showHotspots={showHotspots}
              heroOverlayActive={heroOverlayVisible && !isFullscreen}
              hotspotAnchors={hotspotAnchors}
              calloutAnchors={calloutAnchors}
              scrollProgressRef={scrollProgressRef}
              scrollSyncEnabled={
                !inShowroomMode &&
                !vrMode &&
                !selectedProductId &&
                !selectedPlacedId &&
                !roomEditorOpen &&
                !addFurnitureOpen
              }
              cursorSwayEnabled={
                !inShowroomMode &&
                !vrMode &&
                !selectedProductId &&
                !selectedPlacedId &&
                !roomEditorOpen &&
                !addFurnitureOpen &&
                cursorSwayAllowedByScroll
              }
              vrMode={vrMode}
              vrIpdMm={vrIpdMm}
              gyroEnabled={gyroEnabled}
              onSelectProduct={handleSelectProduct}
              onHoverChange={setHoveredProductId}
              onSelectPlaced={handleSelectPlaced}
              onHoverPlaced={setHoveredPlacedId}
              onSelectSurface={handleSelectSurface}
              onHoverSurface={setHoveredSurface}
              onSceneReady={handleSceneReady}
            />
          </Suspense>
        )}

        {/* Projected 3D Hotspots in Main React Tree (filtered by active room) */}
        {HOTSPOT_PRODUCT_IDS.map((pid) => (
          <ProductHotspot
            key={pid}
            productId={pid}
            anchorRef={hotspotAnchors[pid]!}
            isSelected={selectedProductId === pid}
            isHovered={hoveredProductId === pid}
            visible={
              sceneReady && showHotspots && !vrMode && activeRoomConfig.hotspotIds.includes(pid)
            }
            onSelect={handleSelectProduct}
          />
        ))}

        {/* Projected Subtle Architectural Feature Labels (Fade In on Feature Interaction) */}
        {ARCHITECTURAL_CALLOUTS.map((callout) => {
          const active =
            hoveredSurface === callout.surface ||
            hoveredCalloutSurface === callout.surface ||
            (roomEditorOpen &&
              (activeSurface === callout.surface ||
                (activeSurface === 'allWalls' && callout.surface === 'backWall')));
          return (
            <ArchitecturalCallout
              key={callout.id}
              callout={callout}
              anchorRef={calloutAnchors[callout.id]}
              isActive={active}
              visible={sceneReady && showHotspots && !vrMode}
              onHoverMarker={setHoveredCalloutSurface}
              onSelectMarker={handleSelectSurface}
            />
          );
        })}

        {/* Non-blocking Lightweight 3D Streaming Indicator (keeps Hero & Navigation immediately visible) */}
        {!loaderDismissed && (
          <div
            ref={loaderRef}
            role="status"
            aria-live="polite"
            className={`pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 z-30 inline-flex flex-col gap-1.5 px-4 py-2 rounded-sm bg-[#140F0C]/85 border border-white/15 text-white shadow-sm transition-opacity duration-300 ${
              sceneReady ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="material-symbols-outlined text-body-md text-accent-blue"
                aria-hidden="true"
              >
                view_in_ar
              </span>
              <span className="font-label text-label-sm uppercase tracking-widest text-white/90 whitespace-nowrap">
                Preparing 3D Pavilion…
              </span>
            </div>
            <div className="w-full h-0.5 bg-white/15 overflow-hidden rounded-full">
              <div className="h-full w-1/2 bg-accent-blue rounded-full transition-transform duration-500" />
            </div>
          </div>
        )}

        {/* Non-Overlapping Hero Layer + Compact Experience Controls Bar (CSS Grid Rows) */}
        {heroOverlayVisible && (
          <div
            ref={heroScrollRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end transition-opacity duration-150"
          >
            {/* Subtle bottom/left gradient scrim for crisp editorial text legibility without darkening upper 3D room */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] md:h-[58%] bg-gradient-to-t from-[#140F0C]/86 via-[#140F0C]/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-[#140F0C]/36 via-[#140F0C]/14 to-transparent"
            />

            <div className="relative z-10 grid grid-rows-[minmax(0,1fr)_auto_auto] h-full pt-[4.5rem] sm:pt-24 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-6">
              {/* Row 1: Breathing window exposing 3D architectural room & hotspots */}
              <div className="min-h-[112px] sm:min-h-[140px]" aria-hidden="true" />

              {/* Row 2: Main Editorial Hero Copy & Primary CTAs */}
              <Hero
                visible={heroOverlayVisible}
                onEnterShowroom={onEnterShowroom}
                onExploreCollection={onExploreCollection}
              />

              {/* Row 3: Compact Scrollable Bottom Experience Control Panel (never overlaps CTAs or Headline) */}
              {sceneReady && !isFullscreen && (
                <div className="relative z-20 w-full mt-3.5 sm:mt-5">
                  <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
                    <div
                      role="region"
                      aria-label="3D room studio and sensory experience controls"
                      className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar rounded-md bg-[#140F0C]/88 backdrop-blur-md border border-white/18 p-1.5 sm:px-3 sm:py-2 shadow-[0_12px_30px_rgba(20,15,12,0.32)]"
                    >
                      <MagneticButton
                        type="button"
                        strength={0.18}
                        onClick={() => {
                          setAddCatalogFilter('all');
                          setAddFurnitureOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-sm bg-white/6 border border-white/18 text-white font-label text-label-sm uppercase tracking-widest hover:border-accent-blue hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                          add_box
                        </span>
                        <span>Add Furniture</span>
                      </MagneticButton>

                      <MagneticButton
                        type="button"
                        strength={0.18}
                        onClick={() => {
                          setAddCatalogFilter('wall');
                          setAddFurnitureOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-sm bg-white/6 border border-white/18 text-white font-label text-label-sm uppercase tracking-widest hover:border-accent-blue hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                          gallery_thumbnail
                        </span>
                        <span>Wall Art</span>
                      </MagneticButton>

                      <MagneticButton
                        type="button"
                        strength={0.18}
                        onClick={() => handleSelectSurface('allWalls')}
                        className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-sm bg-white/6 border border-white/18 text-white font-label text-label-sm uppercase tracking-widest hover:border-accent-blue hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                          format_paint
                        </span>
                        <span>Paint Room</span>
                      </MagneticButton>

                      <LightingMenu
                        activePreset={lightingPreset}
                        onSelectPreset={setLightingPreset}
                        variant="hero"
                      />

                      <div className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 rounded-sm bg-white/6 border border-white/18 text-white shrink-0">
                        <button
                          type="button"
                          onClick={onToggleMute}
                          aria-pressed={!isMuted}
                          aria-label={isMuted ? 'Unmute ambient showroom sound' : 'Mute ambient showroom sound'}
                          className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-widest hover:text-accent-blue transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span
                            className={`material-symbols-outlined text-body-md ${isMuted ? 'text-white/70' : 'text-accent-blue'}`}
                            aria-hidden="true"
                          >
                            {isMuted ? 'volume_off' : 'music_note'}
                          </span>
                          <span>
                            {isMuted
                              ? 'Sound Off'
                              : soundscapeMode === 'piano'
                                ? 'Soft Piano'
                                : 'Room Tone'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSoundscapeMode(soundscapeMode === 'piano' ? 'room' : 'piano')
                          }
                          title="Switch between Soft Piano and Ambient Room Tone"
                          className="border-l border-white/20 pl-2 font-mono text-mono-sm text-white/80 hover:text-accent-blue transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {soundscapeMode === 'piano' ? 'Piano' : 'Room'}
                        </button>
                        <label className="inline-flex items-center gap-1.5 border-l border-white/20 pl-2 font-mono text-mono-sm text-white/75 whitespace-nowrap">
                          <span>Vol</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={2}
                            value={Math.round(pianoVolume * 100)}
                            onChange={(e) => onChangePianoVolume(Number(e.target.value) / 100)}
                            aria-label="Soft piano volume"
                            className="w-12 sm:w-16 accent-[#38BDF8] cursor-pointer"
                          />
                          <span className="tabular-nums w-8 text-right">
                            {Math.round(pianoVolume * 100)}%
                          </span>
                        </label>
                      </div>

                      <MagneticButton
                        type="button"
                        strength={0.18}
                        onClick={handleToggleVrMode}
                        aria-pressed={vrMode}
                        className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-sm bg-white/6 border border-white/18 text-white font-label text-label-sm uppercase tracking-widest hover:border-accent-blue hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap shrink-0 ml-auto"
                      >
                        <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                          vrpano
                        </span>
                        <span>VR Mode</span>
                      </MagneticButton>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Animation 3: Scroll Storytelling Architectural Chapter Overlay (imperative DOM progress) */}
        {storyTrackActive && (
          <div
            ref={storyOverlayRef}
            style={{ opacity: 0, visibility: 'hidden' }}
            className="pointer-events-none absolute bottom-10 left-4 sm:left-6 lg:left-12 z-25 max-w-md flex flex-col gap-3"
          >
            <div className="pointer-events-auto rounded-md bg-[#140F0C]/88 border border-white/15 px-5 py-4 text-white flex flex-col gap-2.5 shadow-md">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-mono-sm text-accent-blue uppercase tracking-widest">
                  {storyStep === 1 ? '01 · Sculptural Form' : '02 · Pavilion Transitions'}
                </span>
                <span
                  ref={storyPctRef}
                  className="font-mono text-mono-sm text-white/60 tabular-nums"
                >
                  0%
                </span>
              </div>

              <p className="font-body text-body-sm text-white/90 text-pretty">
                {storyStep === 1
                  ? 'Sweeping French bouclé upholstery meets solid American walnut across calibrated spatial proportions.'
                  : `${activeRoomConfig.title} — glide seamlessly across rooms or enter full orbit mode.`}
              </p>

              {/* Progress bar */}
              <div className="w-full h-0.5 bg-white/15 overflow-hidden">
                <div
                  ref={storyBarRef}
                  className="h-full bg-accent-blue transition-[width] duration-75"
                  style={{ width: '0%' }}
                />
              </div>

              {/* Room Quick Switcher inside Scroll Story */}
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                {ROOM_ORDER.map((rid) => {
                  const active = activeRoom === rid;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => handleSwitchRoom(rid)}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap ${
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
            </div>
          </div>
        )}

        {/* Hover Tooltip when hovering 3D furniture, added piece, or paintable room surface */}
        {hoveredProductId && hoveredProductId !== selectedProductId ? (
          <div className="pointer-events-none absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-2rem)] truncate px-3.5 sm:px-4 py-1.5 rounded-sm bg-[#140F0C]/90 border border-accent-blue/60 text-white">
            <span className="font-title text-body-sm">
              {SHOWROOM_PRODUCTS[hoveredProductId].name}
            </span>
            <span className="mx-2 text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-mono-sm text-accent-blue tabular-nums">
              Click to inspect
            </span>
          </div>
        ) : hoveredPlacedId && hoveredPlacedId !== selectedPlacedId ? (
          <div className="pointer-events-none absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-2rem)] truncate px-3.5 sm:px-4 py-1.5 rounded-sm bg-[#140F0C]/90 border border-accent-blue/60 text-white">
            <span className="font-title text-body-sm">
              {(() => {
                const item = placedItems.find((i) => i.instanceId === hoveredPlacedId);
                return (
                  PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === item?.catalogKey)?.name ??
                  'Added Piece'
                );
              })()}
            </span>
            <span className="mx-2 text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-mono-sm text-accent-blue tabular-nums">
              Click to move or style
            </span>
          </div>
        ) : hoveredSurface ? (
          <div className="pointer-events-none absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-2rem)] truncate px-3.5 sm:px-4 py-1.5 rounded-sm bg-[#140F0C]/90 border border-white/30 text-white">
            <span className="font-title text-body-sm">
              {ROOM_SURFACE_LABELS[hoveredSurface]}
            </span>
            <span className="mx-2 text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-mono-sm text-accent-blue tabular-nums">
              Click to paint / edit
            </span>
          </div>
        ) : null}

        {/* Lazy-Loaded Floating Product Information Panel */}
        {selectedProductId && (
          <div className="pointer-events-none absolute top-[4.75rem] sm:top-24 left-4 sm:left-6 lg:left-12 z-30 max-w-[calc(100vw-2rem)]">
            <Suspense fallback={null}>
              <ProductPanel
                productId={selectedProductId}
                activeFinishId={finishes[selectedProductId]}
                activeWallArtStyle={wallArtStyle}
                transform={furnitureTransforms[selectedProductId] ?? ZERO_TRANSFORM}
                onSelectFinish={onSelectFinish}
                onSelectWallArtStyle={setWallArtStyle}
                onBrowseWallArtifacts={() => {
                  onSelectProduct(null);
                  setSelectedPlacedId(null);
                  setRoomEditorOpen(false);
                  setAddCatalogFilter('wall');
                  setAddFurnitureOpen(true);
                }}
                onUpdateTransform={handleUpdateTransform}
                onFocusCamera={handleFocusCamera}
                onClose={() => onSelectProduct(null)}
              />
            </Suspense>
          </div>
        )}

        {/* Lazy-Loaded Floating Placed Extra Furniture Inspector */}
        {selectedPlacedId &&
          !selectedProductId &&
          (() => {
            const activeItem = placedItems.find((i) => i.instanceId === selectedPlacedId);
            if (!activeItem) return null;
            return (
              <div className="pointer-events-none absolute top-[4.75rem] sm:top-24 left-4 sm:left-6 lg:left-12 z-30 max-w-[calc(100vw-2rem)]">
                <Suspense fallback={null}>
                  <PlacedPiecePanel
                    item={activeItem}
                    onUpdate={handleUpdatePlaced}
                    onDuplicate={handleDuplicatePlaced}
                    onRemove={handleRemovePlaced}
                    onClose={() => setSelectedPlacedId(null)}
                  />
                </Suspense>
              </div>
            );
          })()}

        {/* Lazy-Loaded Floating Room Paint & Surfaces Studio Panel */}
        {roomEditorOpen && !selectedProductId && !selectedPlacedId && (
          <div className="pointer-events-none absolute top-[4.75rem] sm:top-24 left-4 sm:left-6 lg:left-12 z-30 max-w-[calc(100vw-2rem)]">
            <Suspense fallback={null}>
              <RoomEditorPanel
                open={roomEditorOpen}
                activeSurface={activeSurface}
                roomConfig={roomConfig}
                onSelectSurface={setActiveSurface}
                onUpdateRoom={handleUpdateRoom}
                onResetRoom={handleResetRoom}
                onClose={() => setRoomEditorOpen(false)}
              />
            </Suspense>
          </div>
        )}

        {/* Lazy-Loaded Floating Add Furniture Library Drawer */}
        {addFurnitureOpen && !selectedProductId && !selectedPlacedId && !roomEditorOpen && (
          <div className="pointer-events-none absolute top-[4.75rem] sm:top-24 left-4 sm:left-6 lg:left-12 z-30 max-w-[calc(100vw-2rem)]">
            <Suspense fallback={null}>
              <AddFurnitureMenu
                open={addFurnitureOpen}
                activeRoom={activeRoom}
                initialFilter={addCatalogFilter}
                placedInRoom={placedItems.filter((i) => i.room === activeRoom)}
                onAddPiece={handleAddFurniturePiece}
                onSelectPlaced={handleSelectPlaced}
                onRemovePlaced={handleRemovePlaced}
                onClose={() => setAddFurnitureOpen(false)}
              />
            </Suspense>
          </div>
        )}

        {/* Lazy-Loaded Stereoscopic VR Headset Mask & HUD Overlay */}
        {vrMode && (
          <Suspense fallback={null}>
            <VrOverlay
              activeRoom={activeRoom}
              vrIpdMm={vrIpdMm}
              gyroEnabled={gyroEnabled}
              isMuted={isMuted}
              pianoVolume={pianoVolume}
              onSelectRoom={handleSwitchRoom}
              onChangeIpdMm={setVrIpdMm}
              onToggleGyro={handleToggleGyro}
              onToggleMute={onToggleMute}
              onChangePianoVolume={onChangePianoVolume}
              onExitVr={handleToggleVrMode}
            />
          </Suspense>
        )}

        {/* Unified Collapsible Showroom Control Dock with Room Transitions */}
        {!vrMode &&
          (inShowroomMode ||
            selectedProductId ||
            selectedPlacedId ||
            roomEditorOpen ||
            addFurnitureOpen ||
            isFullscreen) && (
          <div className="pointer-events-none absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 w-[min(1040px,calc(100vw-1.5rem))] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="pointer-events-auto mb-2 min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-1 rounded-sm bg-[#140F0C]/92 border border-white/15 text-white/90 font-label text-label-sm uppercase tracking-widest hover:border-accent-blue transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                {dockExpanded ? 'keyboard_arrow_down' : 'keyboard_arrow_up'}
              </span>
              <span>{dockExpanded ? 'Hide Controls' : 'Show Controls'}</span>
            </button>

            {dockExpanded && (
              <div className="pointer-events-auto w-full max-h-[46dvh] overflow-y-auto rounded-md bg-[#140F0C]/92 border border-white/15 text-white px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col gap-2.5">
                {/* Top Row: Room Suite Transitions + Utility Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Room suites">
                    <span className="font-mono text-mono-sm text-white/55 uppercase mr-1">
                      Room:
                    </span>
                    {ROOM_ORDER.map((rid) => {
                      const active = activeRoom === rid;
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => handleSwitchRoom(rid)}
                          aria-pressed={active}
                          className={`min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-white text-[#140F0C] font-semibold'
                              : 'bg-white/8 text-white/80 hover:bg-white/16'
                          }`}
                        >
                          {ROOM_SCENES[rid].label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(null);
                        setSelectedPlacedId(null);
                        setRoomEditorOpen(false);
                        setAddCatalogFilter('all');
                        setAddFurnitureOpen((prev) =>
                          prev && addCatalogFilter === 'all' ? false : true
                        );
                      }}
                      aria-pressed={addFurnitureOpen && addCatalogFilter !== 'wall'}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                        addFurnitureOpen && addCatalogFilter !== 'wall'
                          ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                          : 'border-white/20 text-white/90 hover:border-accent-blue'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                        add_box
                      </span>
                      <span>Add Furniture</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(null);
                        setSelectedPlacedId(null);
                        setRoomEditorOpen(false);
                        setAddCatalogFilter('wall');
                        setAddFurnitureOpen((prev) =>
                          prev && addCatalogFilter === 'wall' ? false : true
                        );
                      }}
                      aria-pressed={addFurnitureOpen && addCatalogFilter === 'wall'}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                        addFurnitureOpen && addCatalogFilter === 'wall'
                          ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                          : 'border-white/20 text-white/90 hover:border-accent-blue'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                        gallery_thumbnail
                      </span>
                      <span>Wall Art</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(null);
                        setSelectedPlacedId(null);
                        setAddFurnitureOpen(false);
                        setRoomEditorOpen((prev) => !prev);
                      }}
                      aria-pressed={roomEditorOpen}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                        roomEditorOpen
                          ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                          : 'border-white/20 text-white/90 hover:border-accent-blue'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                        format_paint
                      </span>
                      <span>Paint Room</span>
                    </button>

                    <LightingMenu
                      activePreset={lightingPreset}
                      onSelectPreset={setLightingPreset}
                      variant="dock"
                    />

                    <div
                      className="inline-flex flex-wrap items-center max-w-full rounded-sm border border-white/20"
                      role="group"
                      aria-label="Showroom background audio and soft piano volume controls"
                    >
                      <button
                        type="button"
                        onClick={onToggleMute}
                        aria-pressed={!isMuted}
                        aria-label={isMuted ? 'Unmute showroom soundscape' : 'Mute showroom soundscape'}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 py-1 font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                          !isMuted
                            ? 'bg-accent-blue/15 text-accent-blue'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          {isMuted ? 'volume_off' : 'volume_up'}
                        </span>
                        <span>{isMuted ? 'Muted' : 'Audio'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeSoundscapeMode(soundscapeMode === 'piano' ? 'room' : 'piano')
                        }
                        title="Switch between Soft Piano and Ambient Room Tone"
                        className="min-h-[38px] sm:min-h-0 px-2.5 py-1 border-l border-white/15 font-mono text-mono-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {soundscapeMode === 'piano' ? 'Piano' : 'Room'}
                      </button>
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 border-l border-white/15 font-mono text-mono-sm text-white/75 whitespace-nowrap">
                        <span>Vol</span>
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
                        <span className="tabular-nums w-8 text-right">
                          {Math.round(pianoVolume * 100)}%
                        </span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHotspots((prev) => !prev)}
                      className={`min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                        showHotspots
                          ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                          : 'border-white/20 text-white/75 hover:text-white'
                      }`}
                    >
                      Hotspots
                    </button>

                    <button
                      type="button"
                      onClick={handleResetCamera}
                      className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border border-white/20 text-white/90 hover:border-accent-blue font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        restart_alt
                      </span>
                      <span>Reset Camera</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleVrMode}
                      aria-pressed={vrMode}
                      aria-label="Enter stereoscopic mobile VR mode"
                      className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm border font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                        vrMode
                          ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                          : 'border-white/20 text-white/90 hover:border-accent-blue'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md text-accent-blue" aria-hidden="true">
                        vrpano
                      </span>
                      <span>VR Mode</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                      className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1 rounded-sm bg-white text-[#140F0C] hover:bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                      </span>
                      <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
                    </button>
                  </div>
                </div>

                {/* Bottom Row: Active Room Pieces */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-mono-sm text-white/55 uppercase mr-1">
                    Pieces:
                  </span>
                  {ROOM_DOCK_ITEMS[activeRoom].map((item) => {
                    const active = selectedProductId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProduct(item.id)}
                        className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-accent-blue text-[#140F0C] font-semibold'
                            : 'bg-white/10 text-white/85 hover:bg-white/18'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
