import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import {
  createAlabasterTexture,
  createBasaltTexture,
  createOakParquetTexture,
  createPlasterTexture,
  createTravertineTexture,
  createWalnutTexture,
} from '../../three/proceduralTextures';
import {
  FLOOR_MATERIAL_OPTIONS,
  WALL_SHEEN_OPTIONS,
  type LightingPresetId,
  type RoomCustomization,
  type RoomSurfaceId,
} from '../../data/showroomCatalog';

interface ArchitecturalRoomProps {
  isSoftwareGl: boolean;
  lightingPreset: LightingPresetId;
  roomConfig: RoomCustomization;
  activeSurface: RoomSurfaceId | null;
  hoveredSurface: RoomSurfaceId | null;
  onSelectSurface: (surface: RoomSurfaceId) => void;
  onHoverSurface: (surface: RoomSurfaceId | null) => void;
}

const _tmpColor = new THREE.Color();

export function ArchitecturalRoom({
  isSoftwareGl,
  lightingPreset,
  roomConfig,
  activeSurface,
  hoveredSurface,
  onSelectSurface,
  onHoverSurface,
}: ArchitecturalRoomProps) {
  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const plasterTexture = useMemo(() => createPlasterTexture(maxAnisotropy, 3), [maxAnisotropy]);
  const travertineTexture = useMemo(
    () => createTravertineTexture(maxAnisotropy, 6),
    [maxAnisotropy]
  );
  const oakTexture = useMemo(() => createOakParquetTexture(maxAnisotropy, 5), [maxAnisotropy]);
  const basaltTexture = useMemo(() => createBasaltTexture(maxAnisotropy, 5), [maxAnisotropy]);
  const alabasterTexture = useMemo(
    () => createAlabasterTexture(maxAnisotropy, 4),
    [maxAnisotropy]
  );
  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy, '#9D7B5F', 'rgba(34, 21, 13, '),
    [maxAnisotropy]
  );

  useEffect(() => {
    return () => {
      plasterTexture.dispose();
      travertineTexture.dispose();
      oakTexture.dispose();
      basaltTexture.dispose();
      alabasterTexture.dispose();
      walnutTexture.dispose();
    };
  }, [
    plasterTexture,
    travertineTexture,
    oakTexture,
    basaltTexture,
    alabasterTexture,
    walnutTexture,
  ]);

  const backWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const leftWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const ceilingMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const beamMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const baseboardBackMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const baseboardLeftMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const coveMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const frameColorObj = useMemo(() => new THREE.Color(roomConfig.frameColor), [roomConfig.frameColor]);
  const panellingColorObj = useMemo(
    () => new THREE.Color(roomConfig.panellingColor),
    [roomConfig.panellingColor]
  );

  // Smooth GSAP paint transitions across walls, floor, ceiling, trim, and cove strip
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reducedMotion ? 0 : 0.38;

    const targets: Array<{
      mat: THREE.MeshStandardMaterial | null;
      hex: string;
      emissiveHex?: string;
    }> = [
      { mat: backWallMatRef.current, hex: roomConfig.backWallColor },
      { mat: leftWallMatRef.current, hex: roomConfig.leftWallColor },
      { mat: floorMatRef.current, hex: roomConfig.floorColor },
      { mat: ceilingMatRef.current, hex: roomConfig.ceilingColor },
      { mat: beamMatRef.current, hex: roomConfig.ceilingColor },
      { mat: baseboardBackMatRef.current, hex: roomConfig.baseboardColor },
      { mat: baseboardLeftMatRef.current, hex: roomConfig.baseboardColor },
      { mat: coveMatRef.current, hex: roomConfig.coveColor, emissiveHex: roomConfig.coveColor },
    ];

    const tweens: gsap.core.Tween[] = [];

    targets.forEach(({ mat, hex, emissiveHex }) => {
      if (!mat) return;
      _tmpColor.set(hex);
      if (dur === 0) {
        mat.color.copy(_tmpColor);
        if (emissiveHex) {
          mat.emissive.set(emissiveHex);
        }
      } else {
        tweens.push(
          gsap.to(mat.color, {
            r: _tmpColor.r,
            g: _tmpColor.g,
            b: _tmpColor.b,
            duration: dur,
            ease: 'power2.out',
          })
        );
        if (emissiveHex) {
          _tmpColor.set(emissiveHex);
          tweens.push(
            gsap.to(mat.emissive, {
              r: _tmpColor.r,
              g: _tmpColor.g,
              b: _tmpColor.b,
              duration: dur,
              ease: 'power2.out',
            })
          );
        }
      }
    });

    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [roomConfig]);

  const activeFloorMap = useMemo(() => {
    switch (roomConfig.floorMaterial) {
      case 'oak-parquet':
        return oakTexture;
      case 'basalt':
        return basaltTexture;
      case 'alabaster':
        return alabasterTexture;
      default:
        return travertineTexture;
    }
  }, [roomConfig.floorMaterial, travertineTexture, oakTexture, basaltTexture, alabasterTexture]);

  const floorRoughness = useMemo(
    () =>
      FLOOR_MATERIAL_OPTIONS.find((f) => f.id === roomConfig.floorMaterial)?.roughness ?? 0.62,
    [roomConfig.floorMaterial]
  );

  const wallRoughness = useMemo(
    () => WALL_SHEEN_OPTIONS.find((w) => w.id === roomConfig.wallSheen)?.roughness ?? 0.9,
    [roomConfig.wallSheen]
  );

  const makeSurfaceHandlers = (surface: RoomSurfaceId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (e.delta > 5) return;
      e.stopPropagation();
      onSelectSurface(surface);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverSurface(surface);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'default';
      onHoverSurface(null);
    },
  });

  const surfaceHighlight = (surface: RoomSurfaceId) => {
    const isWallLinked =
      activeSurface === 'allWalls' && (surface === 'backWall' || surface === 'leftWall');
    if (activeSurface === surface || isWallLinked) return { color: '#143242', intensity: 0.14 };
    if (hoveredSurface === surface) return { color: '#102733', intensity: 0.09 };
    return { color: '#000000', intensity: 0 };
  };

  const backHi = surfaceHighlight('backWall');
  const leftHi = surfaceHighlight('leftWall');
  const panellingHi = surfaceHighlight('panelling');
  const floorHi = surfaceHighlight('floor');
  const ceilingHi = surfaceHighlight('ceiling');
  const frameHi = surfaceHighlight('frames');

  return (
    <group name="ArchitecturalRoom">
      {/* Editable Room Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        {...makeSurfaceHandlers('floor')}
      >
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial
          ref={floorMatRef}
          map={activeFloorMap}
          color={roomConfig.floorColor}
          roughness={floorRoughness}
          metalness={0.02}
          emissive={floorHi.color}
          emissiveIntensity={floorHi.intensity}
        />
      </mesh>

      {/* Exterior Terrace Ground beyond Glass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6.2, -0.02, -0.5]} receiveShadow>
        <planeGeometry args={[6.5, 16]} />
        <meshStandardMaterial color="#DFD6C7" roughness={0.85} />
      </mesh>

      {/* Paintable Back Architectural Wall */}
      <mesh
        position={[-0.6, 1.9, -2.85]}
        receiveShadow
        castShadow
        {...makeSurfaceHandlers('backWall')}
      >
        <boxGeometry args={[6.2, 3.8, 0.2]} />
        <meshStandardMaterial
          ref={backWallMatRef}
          map={plasterTexture}
          color={roomConfig.backWallColor}
          roughness={wallRoughness}
          metalness={0.0}
          emissive={backHi.color}
          emissiveIntensity={backHi.intensity}
        />
      </mesh>

      {/* Paintable Left Architectural Wall */}
      <mesh
        position={[-3.65, 1.9, 0.9]}
        receiveShadow
        castShadow
        {...makeSurfaceHandlers('leftWall')}
      >
        <boxGeometry args={[0.2, 3.8, 7.7]} />
        <meshStandardMaterial
          ref={leftWallMatRef}
          map={plasterTexture}
          color={roomConfig.leftWallColor}
          roughness={wallRoughness}
          metalness={0.0}
          emissive={leftHi.color}
          emissiveIntensity={leftHi.intensity}
        />
      </mesh>

      {/* Architectural Acoustic Walnut Panelling on Left Wall */}
      <group position={[-3.535, 1.82, -0.7]} {...makeSurfaceHandlers('panelling')}>
        {/* Dark Acoustic Felt Backing */}
        <mesh position={[-0.008, 0, 0]} receiveShadow>
          <boxGeometry args={[0.014, 3.32, 2.55]} />
          <meshStandardMaterial color="#1F1A17" roughness={0.95} />
        </mesh>
        {/* 14 Vertical Fluted Walnut Slats */}
        {Array.from({ length: 14 }).map((_, idx) => {
          const z = -1.17 + idx * 0.18;
          return (
            <mesh key={idx} position={[0.012, 0, z]} castShadow receiveShadow>
              <boxGeometry args={[0.032, 3.32, 0.085]} />
              <meshStandardMaterial
                map={walnutTexture}
                color={panellingColorObj}
                roughness={0.44}
                metalness={0.04}
                emissive={panellingHi.color}
                emissiveIntensity={panellingHi.intensity}
              />
            </mesh>
          );
        })}
      </group>

      {/* Minimal Baseboard Reveals */}
      <mesh position={[-0.6, 0.05, -2.74]}>
        <boxGeometry args={[6.0, 0.1, 0.025]} />
        <meshStandardMaterial
          ref={baseboardBackMatRef}
          color={roomConfig.baseboardColor}
          roughness={0.7}
        />
      </mesh>
      <mesh position={[-3.54, 0.05, 0.9]}>
        <boxGeometry args={[0.025, 0.1, 7.5]} />
        <meshStandardMaterial
          ref={baseboardLeftMatRef}
          color={roomConfig.baseboardColor}
          roughness={0.7}
        />
      </mesh>

      {/* Architectural Ceiling Header Beam & Customizable Cove Light Strip */}
      <mesh
        position={[-0.1, 3.68, -2.65]}
        castShadow
        {...makeSurfaceHandlers('ceiling')}
      >
        <boxGeometry args={[7.4, 0.24, 0.42]} />
        <meshStandardMaterial
          ref={beamMatRef}
          map={plasterTexture}
          color={roomConfig.ceilingColor}
          roughness={0.82}
          emissive={ceilingHi.color}
          emissiveIntensity={ceilingHi.intensity}
        />
      </mesh>
      <mesh position={[-0.1, 3.55, -2.46]} {...makeSurfaceHandlers('cove')}>
        <boxGeometry args={[5.8, 0.024, 0.032]} />
        <meshStandardMaterial
          ref={coveMatRef}
          color={roomConfig.coveColor}
          emissive={roomConfig.coveColor}
          emissiveIntensity={
            lightingPreset === 'evening' ? 2.25 : lightingPreset === 'golden' ? 0.9 : 1.3
          }
          roughness={0.2}
        />
      </mesh>

      {/* Editable Ceiling Structural Slab */}
      <mesh
        position={[0, 3.84, 0.4]}
        receiveShadow
        {...makeSurfaceHandlers('ceiling')}
      >
        <boxGeometry args={[8.2, 0.12, 7.4]} />
        <meshStandardMaterial
          ref={ceilingMatRef}
          map={plasterTexture}
          color={roomConfig.ceilingColor}
          roughness={0.88}
          emissive={ceilingHi.color}
          emissiveIntensity={ceilingHi.intensity}
        />
      </mesh>

      {/* Editable Floor-to-Ceiling Window Frames (Right Architectural Facade x = 3.25) */}
      <group position={[3.25, 0, -0.35]} {...makeSurfaceHandlers('frames')}>
        {/* Top & Bottom Window Tracks */}
        <mesh position={[0, 3.74, 0]} castShadow>
          <boxGeometry args={[0.1, 0.12, 5.1]} />
          <meshStandardMaterial
            color={frameColorObj}
            roughness={0.42}
            metalness={0.55}
            emissive={frameHi.color}
            emissiveIntensity={frameHi.intensity}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.1, 0.08, 5.1]} />
          <meshStandardMaterial
            color={frameColorObj}
            roughness={0.42}
            metalness={0.55}
            emissive={frameHi.color}
            emissiveIntensity={frameHi.intensity}
          />
        </mesh>

        {/* Vertical Floor-to-Ceiling Mullions */}
        {[-2.5, -0.85, 0.85, 2.5].map((mz, idx) => (
          <mesh key={idx} position={[0, 1.89, mz]} castShadow>
            <boxGeometry args={[0.09, 3.7, 0.07]} />
            <meshStandardMaterial
              color={frameColorObj}
              roughness={0.42}
              metalness={0.55}
              emissive={frameHi.color}
              emissiveIntensity={frameHi.intensity}
            />
          </mesh>
        ))}

        {/* Large Glass Window Panels */}
        {[-1.675, 0, 1.675].map((pz, idx) => (
          <mesh key={idx} position={[0, 1.89, pz]} renderOrder={2}>
            <boxGeometry args={[0.018, 3.62, 1.58]} />
            <meshPhysicalMaterial
              color="#EAF5FC"
              roughness={0.08}
              metalness={0.05}
              transparent
              opacity={isSoftwareGl ? 0.22 : 0.16}
              transmission={isSoftwareGl ? 0 : 0.82}
              ior={1.5}
              thickness={0.04}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Back-Right Glazing Span connecting Back Wall to Window Corner */}
      <group position={[2.88, 0, -2.85]} {...makeSurfaceHandlers('frames')}>
        <mesh position={[0, 3.74, 0]}>
          <boxGeometry args={[0.85, 0.12, 0.1]} />
          <meshStandardMaterial
            color={frameColorObj}
            roughness={0.42}
            metalness={0.55}
            emissive={frameHi.color}
            emissiveIntensity={frameHi.intensity}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.85, 0.08, 0.1]} />
          <meshStandardMaterial
            color={frameColorObj}
            roughness={0.42}
            metalness={0.55}
            emissive={frameHi.color}
            emissiveIntensity={frameHi.intensity}
          />
        </mesh>
        <mesh position={[0.37, 1.89, 0]} castShadow>
          <boxGeometry args={[0.08, 3.7, 0.1]} />
          <meshStandardMaterial
            color={frameColorObj}
            roughness={0.42}
            metalness={0.55}
            emissive={frameHi.color}
            emissiveIntensity={frameHi.intensity}
          />
        </mesh>
        <mesh position={[-0.02, 1.89, 0]} renderOrder={2}>
          <boxGeometry args={[0.74, 3.62, 0.018]} />
          <meshPhysicalMaterial
            color="#EAF5FC"
            roughness={0.08}
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
