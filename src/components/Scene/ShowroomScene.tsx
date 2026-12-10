import React, {
  Component,
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ARCHITECTURAL_CALLOUTS,
  ROOM_SCENES,
  SHOWROOM_PRODUCTS,
  type ArchitecturalCalloutId,
  type FinishId,
  type FurnitureTransform,
  type LightingPresetId,
  type PlacedFurnitureItem,
  type ProductId,
  type RoomCustomization,
  type RoomId,
  type RoomSurfaceId,
  type WallArtStyleId,
} from '../../data/showroomCatalog';
import { ArchitecturalRoom } from '../Furniture/ArchitecturalRoom';
import { CurvedSofa } from '../Furniture/CurvedSofa';
import { CoffeeTable } from '../Furniture/CoffeeTable';
import { RoomDecor } from '../Furniture/RoomDecor';
import { LightingRig } from './LightingRig';
import { CameraRig, type CameraGoal } from './CameraRig';
import { getDevicePerformanceTier } from '../../utils/deviceTier';
import { disposeAllCachedTextures } from '../../three/proceduralTextures';

const BedroomSuite = lazy(() =>
  import('../Furniture/BedroomSuite').then((m) => ({ default: m.BedroomSuite }))
);
const DiningSuite = lazy(() =>
  import('../Furniture/DiningSuite').then((m) => ({ default: m.DiningSuite }))
);
const PlaceableFurnitureMesh = lazy(() =>
  import('../Furniture/PlaceableFurnitureMesh').then((m) => ({ default: m.PlaceableFurnitureMesh }))
);
const StereoscopicRenderer = lazy(() =>
  import('./StereoscopicRenderer').then((m) => ({ default: m.StereoscopicRenderer }))
);

export type HotspotAnchorMap = Partial<Record<ProductId, React.RefObject<HTMLDivElement | null>>>;
export type CalloutAnchorMap = Record<
  ArchitecturalCalloutId,
  React.RefObject<HTMLDivElement | null>
>;

interface ShowroomSceneProps {
  activeRoom: RoomId;
  lightingPreset: LightingPresetId;
  roomConfig: RoomCustomization;
  activeSurface: RoomSurfaceId | null;
  hoveredSurface: RoomSurfaceId | null;
  furnitureTransforms: Partial<Record<ProductId, FurnitureTransform>>;
  placedItems: PlacedFurnitureItem[];
  selectedPlacedId: string | null;
  hoveredPlacedId: string | null;
  cameraGoal: CameraGoal;
  selectedProductId: ProductId | null;
  hoveredProductId: ProductId | null;
  finishes: Record<ProductId, FinishId>;
  wallArtStyle?: WallArtStyleId;
  interactiveEnabled: boolean;
  frameloopActive: boolean;
  showHotspots: boolean;
  heroOverlayActive?: boolean;
  hotspotAnchors: HotspotAnchorMap;
  calloutAnchors: CalloutAnchorMap;
  scrollProgressRef: React.RefObject<number>;
  scrollSyncEnabled: boolean;
  cursorSwayEnabled: boolean;
  vrMode: boolean;
  vrIpdMm: number;
  gyroEnabled: boolean;
  onSelectProduct: (id: ProductId) => void;
  onHoverChange: (id: ProductId | null) => void;
  onSelectPlaced: (instanceId: string) => void;
  onHoverPlaced: (instanceId: string | null) => void;
  onSelectSurface: (surface: RoomSurfaceId) => void;
  onHoverSurface: (surface: RoomSurfaceId | null) => void;
  onSceneReady: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function SceneReadyNotifier({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady());
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

const _projVec = new THREE.Vector3();
const DEFAULT_TRANSFORM: FurnitureTransform = { x: 0, z: 0, rotY: 0 };

function isInsideHeroSafeZone(
  rawX: number,
  rawY: number,
  width: number,
  height: number
): boolean {
  // Always keep clear of top navigation bar
  if (rawY < 76) return true;
  if (width < 768) {
    // Mobile: lower band holds Hero copy, CTAs, and bottom controls strip
    return rawY > height * 0.44;
  }
  // Desktop / tablet: lower-left holds Hero headline/CTAs; bottom strip holds experience controls
  const inHeroCopyBand = rawY > height * 0.5 && rawX < width * 0.56;
  const inBottomControlBand = rawY > height - 120;
  return inHeroCopyBand || inBottomControlBand;
}

function HotspotProjector({
  anchors,
  activeRoom,
  furnitureTransforms,
  enabled,
  heroOverlayActive,
}: {
  anchors: HotspotAnchorMap;
  activeRoom: RoomId;
  furnitureTransforms: Partial<Record<ProductId, FurnitureTransform>>;
  enabled: boolean;
  heroOverlayActive: boolean;
}) {
  useFrame(({ camera, size }) => {
    if (!enabled) return;

    const allowedIds = ROOM_SCENES[activeRoom].hotspotIds;

    (Object.keys(anchors) as ProductId[]).forEach((productId) => {
      const ref = anchors[productId];
      const el = ref?.current;
      if (!el) return;

      if (!allowedIds.includes(productId)) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const worldPos = SHOWROOM_PRODUCTS[productId].hotspotPosition;
      const offset = furnitureTransforms[productId];
      _projVec.set(
        worldPos[0] + (offset?.x ?? 0),
        worldPos[1],
        worldPos[2] + (offset?.z ?? 0)
      );
      _projVec.project(camera);

      if (_projVec.z > 1 || _projVec.z < -1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const rawX = (_projVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-_projVec.y * 0.5 + 0.5) * size.height;

      if (heroOverlayActive && isInsideHeroSafeZone(rawX, rawY, size.width, size.height)) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const maxY = heroOverlayActive ? Math.max(78, size.height - 130) : Math.max(78, size.height - 86);
      const x = THREE.MathUtils.clamp(rawX, 26, Math.max(26, size.width - 26));
      const y = THREE.MathUtils.clamp(rawY, 78, maxY);
      el.dataset.flip = x > size.width * 0.58 ? 'left' : 'right';
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  });

  return null;
}

function ArchitecturalCalloutProjector({
  anchors,
  enabled,
  heroOverlayActive,
}: {
  anchors: CalloutAnchorMap;
  enabled: boolean;
  heroOverlayActive: boolean;
}) {
  useFrame(({ camera, size }) => {
    if (!enabled) return;

    ARCHITECTURAL_CALLOUTS.forEach((callout) => {
      const el = anchors[callout.id]?.current;
      if (!el) return;

      _projVec.set(callout.position[0], callout.position[1], callout.position[2]);
      _projVec.project(camera);

      if (_projVec.z > 1 || _projVec.z < -1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const rawX = (_projVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-_projVec.y * 0.5 + 0.5) * size.height;

      if (heroOverlayActive && isInsideHeroSafeZone(rawX, rawY, size.width, size.height)) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const maxY = heroOverlayActive ? Math.max(78, size.height - 130) : Math.max(78, size.height - 86);
      const x = THREE.MathUtils.clamp(rawX, 24, Math.max(24, size.width - 24));
      const y = THREE.MathUtils.clamp(rawY, 78, maxY);
      el.dataset.flip = x > size.width * 0.55 ? 'left' : 'right';
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  });

  return null;
}

export const ShowroomScene = memo(function ShowroomScene({
  activeRoom,
  lightingPreset,
  roomConfig,
  activeSurface,
  hoveredSurface,
  furnitureTransforms,
  placedItems,
  selectedPlacedId,
  hoveredPlacedId,
  cameraGoal,
  selectedProductId,
  hoveredProductId,
  finishes,
  wallArtStyle = 'bas-relief',
  interactiveEnabled,
  frameloopActive,
  showHotspots,
  heroOverlayActive = false,
  hotspotAnchors,
  calloutAnchors,
  scrollProgressRef,
  scrollSyncEnabled,
  cursorSwayEnabled,
  vrMode,
  vrIpdMm,
  gyroEnabled,
  onSelectProduct,
  onHoverChange,
  onSelectPlaced,
  onHoverPlaced,
  onSelectSurface,
  onHoverSurface,
  onSceneReady,
}: ShowroomSceneProps) {
  const { supported, isSoftwareGl } = useMemo(() => detectWebGLSupport(), []);
  const perfTier = useMemo(() => getDevicePerformanceTier(), []);
  const [contextLost, setContextLost] = useState(false);
  const canvasCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!supported) {
      onSceneReady();
    }
  }, [supported, onSceneReady]);

  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.();
      canvasCleanupRef.current = null;
      disposeAllCachedTextures();
      document.body.style.cursor = 'default';
    };
  }, []);

  const handleSelectRug = useCallback(() => onSelectSurface('rug'), [onSelectSurface]);
  const handleHoverRug = useCallback(
    (h: boolean) => onHoverSurface(h ? 'rug' : null),
    [onHoverSurface]
  );

  const sofaT = furnitureTransforms['lune-sofa'] ?? DEFAULT_TRANSFORM;
  const tableT = furnitureTransforms['walnut-table'] ?? DEFAULT_TRANSFORM;
  const bedT = furnitureTransforms['atelier-bed'] ?? DEFAULT_TRANSFORM;
  const diningTableT = furnitureTransforms['monolith-dining-table'] ?? DEFAULT_TRANSFORM;
  const livingTableOffset = useMemo<[number, number]>(
    () => [tableT.x, tableT.z],
    [tableT.x, tableT.z]
  );

  const activePlacedItems = useMemo(
    () => placedItems.filter((item) => item.room === activeRoom),
    [placedItems, activeRoom]
  );

  const fallbackView = (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F6F3EE] via-[#EBE4D8] to-[#DFD6C7] text-light-on-surface p-8 text-center">
      <span className="material-symbols-outlined text-4xl text-light-tertiary mb-3" aria-hidden="true">
        view_in_ar
      </span>
      <h3 className="font-display text-headline-md text-light-on-surface">
        3D Spatial Showroom Fallback
      </h3>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md mt-2">
        WebGL rendering is unavailable or paused in this browser context. You can still inspect
        architectural specifications and material finishes across the collection.
      </p>
      {supported && contextLost && (
        <button
          type="button"
          onClick={() => {
            disposeAllCachedTextures();
            setContextLost(false);
          }}
          className="mt-5 px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer"
        >
          Restore 3D Showroom
        </button>
      )}
    </div>
  );

  if (!supported || contextLost) {
    return fallbackView;
  }

  return (
    <WebGLErrorBoundary fallback={fallbackView}>
      <div
        className={`w-full h-full relative ${interactiveEnabled ? 'touch-none' : 'touch-pan-y'}`}
        onPointerLeave={() => {
          document.body.style.cursor = 'default';
          onHoverChange(null);
          onHoverPlaced(null);
          onHoverSurface(null);
        }}
      >
        <Canvas
          frameloop={frameloopActive ? 'always' : 'never'}
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : perfTier.maxDpr}
          camera={{
            fov: 44,
            near: 0.18,
            far: 48,
            position: cameraGoal.position,
          }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.91,
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.shadowMap.enabled = !isSoftwareGl;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            canvasCleanupRef.current?.();
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost);
            canvas.addEventListener('webglcontextrestored', handleRestored);
            canvasCleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleLost);
              canvas.removeEventListener('webglcontextrestored', handleRestored);
            };
          }}
        >
          <color attach="background" args={['#EAE3D6']} />
          <fog attach="fog" args={['#EAE3D6', 13, 34]} />

          <LightingRig
            isSoftwareGl={isSoftwareGl}
            shadowMapSize={perfTier.shadowMapSize}
            activeRoom={activeRoom}
            lightingPreset={lightingPreset}
            coveColorOverride={roomConfig.coveColor}
          />
          <CameraRig
            cameraGoal={cameraGoal}
            isSoftwareGl={isSoftwareGl || perfTier.isLowTier}
            interactiveEnabled={interactiveEnabled}
            scrollProgressRef={scrollProgressRef}
            scrollSyncEnabled={scrollSyncEnabled}
            cursorSwayEnabled={cursorSwayEnabled}
            vrMode={vrMode}
            gyroEnabled={gyroEnabled}
          />

          {/* Continuous Editable Architectural Pavilion */}
          <ArchitecturalRoom
            isSoftwareGl={isSoftwareGl}
            lightingPreset={lightingPreset}
            roomConfig={roomConfig}
            activeSurface={activeSurface}
            hoveredSurface={hoveredSurface}
            onSelectSurface={onSelectSurface}
            onHoverSurface={onHoverSurface}
          />

            {/* Room 01: Living Room */}
            {activeRoom === 'living' && (
              <group name="LivingRoomSuite">
                <group position={[sofaT.x - 0.2, 0, sofaT.z - 1.1]} rotation={[0, sofaT.rotY, 0]}>
                  <CurvedSofa
                    productId="lune-sofa"
                    position={[0, 0, 0]}
                    finishId={finishes['lune-sofa']}
                    isSelected={selectedProductId === 'lune-sofa'}
                    isHovered={hoveredProductId === 'lune-sofa'}
                    onSelect={onSelectProduct}
                    onHoverChange={onHoverChange}
                  />
                </group>

                <group position={[tableT.x - 0.15, 0, tableT.z + 0.65]} rotation={[0, tableT.rotY, 0]}>
                  <CoffeeTable
                    productId="walnut-table"
                    position={[0, 0, 0]}
                    finishId={finishes['walnut-table']}
                    isSelected={selectedProductId === 'walnut-table'}
                    isHovered={hoveredProductId === 'walnut-table'}
                    onSelect={onSelectProduct}
                    onHoverChange={onHoverChange}
                  />
                </group>

                <RoomDecor
                  selectedId={selectedProductId}
                  hoveredId={hoveredProductId}
                  finishes={finishes}
                  wallArtStyle={wallArtStyle}
                  rugColor={roomConfig.rugColor}
                  tableOffset={livingTableOffset}
                  onSelect={onSelectProduct}
                  onHoverChange={onHoverChange}
                  onSelectRug={handleSelectRug}
                  onHoverRug={handleHoverRug}
                />
              </group>
            )}

            {/* Room 02: Bedroom (isolated Suspense so room & lighting never unmount while chunk loads) */}
            {activeRoom === 'bedroom' && (
              <Suspense fallback={null}>
                <group position={[bedT.x, 0, bedT.z]} rotation={[0, bedT.rotY, 0]}>
                  <BedroomSuite
                    selectedId={selectedProductId}
                    hoveredId={hoveredProductId}
                    finishes={finishes}
                    wallArtStyle={wallArtStyle}
                    rugColor={roomConfig.rugColor}
                    onSelect={onSelectProduct}
                    onHoverChange={onHoverChange}
                    onSelectRug={handleSelectRug}
                    onHoverRug={handleHoverRug}
                  />
                </group>
              </Suspense>
            )}

            {/* Room 03: Dining Room (isolated Suspense so room & lighting never unmount while chunk loads) */}
            {activeRoom === 'dining' && (
              <Suspense fallback={null}>
                <group position={[diningTableT.x, 0, diningTableT.z]} rotation={[0, diningTableT.rotY, 0]}>
                  <DiningSuite
                    selectedId={selectedProductId}
                    hoveredId={hoveredProductId}
                    finishes={finishes}
                    wallArtStyle={wallArtStyle}
                    rugColor={roomConfig.rugColor}
                    onSelect={onSelectProduct}
                    onHoverChange={onHoverChange}
                    onSelectRug={handleSelectRug}
                    onHoverRug={handleHoverRug}
                  />
                </group>
              </Suspense>
            )}

            {/* Extra User-Added Furniture Pieces in Active Room */}
            {activePlacedItems.length > 0 && (
              <Suspense fallback={null}>
                {activePlacedItems.map((item) => (
                  <PlaceableFurnitureMesh
                    key={item.instanceId}
                    item={item}
                    isSelected={selectedPlacedId === item.instanceId}
                    isHovered={hoveredPlacedId === item.instanceId}
                    onSelect={onSelectPlaced}
                    onHoverChange={onHoverPlaced}
                  />
                ))}
              </Suspense>
            )}

            <HotspotProjector
              anchors={hotspotAnchors}
              activeRoom={activeRoom}
              furnitureTransforms={furnitureTransforms}
              enabled={showHotspots && !vrMode && frameloopActive}
              heroOverlayActive={heroOverlayActive}
            />
            <ArchitecturalCalloutProjector
              anchors={calloutAnchors}
              enabled={showHotspots && !vrMode && frameloopActive}
              heroOverlayActive={heroOverlayActive}
            />
            {vrMode && (
              <Suspense fallback={null}>
                <StereoscopicRenderer ipdMm={vrIpdMm} />
              </Suspense>
            )}
            <SceneReadyNotifier onReady={onSceneReady} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
});
