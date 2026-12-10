import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import {
  createAlabasterTexture,
  createBasaltTexture,
  createBumpTexture,
  createLinenTexture,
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

function createPleatedCurtainGeometry(spanZ: number, heightY: number, folds: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const steps = folds * 20;
  const amp = 0.042;
  const thickness = 0.007;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -spanZ / 2 + t * spanZ;
    const x = Math.sin(t * folds * Math.PI * 2) * amp;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const z = -spanZ / 2 + t * spanZ;
    const x = Math.sin(t * folds * Math.PI * 2) * amp + thickness;
    shape.lineTo(x, z);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: heightY,
    bevelEnabled: false,
    curveSegments: 6,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export const ArchitecturalRoom = memo(function ArchitecturalRoom({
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
  const plasterBump = useMemo(() => createBumpTexture('plaster', maxAnisotropy, 4), [maxAnisotropy]);
  const woodBump = useMemo(() => createBumpTexture('wood', maxAnisotropy, 3), [maxAnisotropy]);
  const linenTexture = useMemo(
    () => createLinenTexture('#F3EEE4', maxAnisotropy, 3),
    [maxAnisotropy]
  );
  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy, '#9D7B5F', 'rgba(34, 21, 13, '),
    [maxAnisotropy]
  );
  const cedarTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy, '#9E7958', 'rgba(54, 34, 18, '),
    [maxAnisotropy]
  );

  // Lazy-create only the currently selected floor texture & matching bump
  const activeFloorMap = useMemo(() => {
    switch (roomConfig.floorMaterial) {
      case 'oak-parquet':
        return createOakParquetTexture(maxAnisotropy, 5);
      case 'basalt':
        return createBasaltTexture(maxAnisotropy, 5);
      case 'alabaster':
        return createAlabasterTexture(maxAnisotropy, 4);
      default:
        return createTravertineTexture(maxAnisotropy, 6);
    }
  }, [roomConfig.floorMaterial, maxAnisotropy]);

  const activeFloorBump = useMemo(() => {
    switch (roomConfig.floorMaterial) {
      case 'oak-parquet':
        return createBumpTexture('wood', maxAnisotropy, 5);
      case 'alabaster':
        return createBumpTexture('plaster', maxAnisotropy, 4);
      default:
        return createBumpTexture('stone', maxAnisotropy, 6);
    }
  }, [roomConfig.floorMaterial, maxAnisotropy]);

  // Shared geometries for slats, mullions, glazing, sheer drapes, terrace decking & outdoor botanicals
  const sharedGeo = useMemo(
    () => ({
      slat: new THREE.BoxGeometry(0.032, 3.32, 0.085),
      mullion: new THREE.BoxGeometry(0.09, 3.7, 0.07),
      glass: new THREE.BoxGeometry(0.018, 3.62, 1.58),
      curtainNear: createPleatedCurtainGeometry(0.86, 3.64, 5),
      curtainFar: createPleatedCurtainGeometry(0.76, 3.64, 4),
      terracePlank: new THREE.BoxGeometry(0.19, 0.032, 6.8),
      pergolaRafter: new THREE.BoxGeometry(2.75, 0.14, 0.065),
      canLightTrim: new THREE.CylinderGeometry(0.068, 0.068, 0.016, 20),
      canLightBulb: new THREE.CircleGeometry(0.048, 20),
      leafCluster: new THREE.IcosahedronGeometry(0.28, 2),
    }),
    []
  );

  // Instanced courtyard foliage clusters & batched architectural repetitions (cuts ~42 draw calls to 5)
  const gardenLeavesRef = useRef<THREE.InstancedMesh | null>(null);
  const terracePlanksRef = useRef<THREE.InstancedMesh | null>(null);
  const pergolaRaftersRef = useRef<THREE.InstancedMesh | null>(null);
  const slatsRef = useRef<THREE.InstancedMesh | null>(null);
  const mullionsRef = useRef<THREE.InstancedMesh | null>(null);
  const gardenFoliageData = useMemo(() => {
    const clusters: Array<{ pos: [number, number, number]; scale: [number, number, number]; rot: number; tint: string }> = [
      // Tall Mediterranean Olive / Cypress 1 (x = 7.7, z = -1.75)
      { pos: [7.65, 2.35, -1.75], scale: [1.5, 1.1, 1.4], rot: 0.2, tint: '#4F6345' },
      { pos: [7.35, 2.05, -1.42], scale: [1.2, 0.9, 1.2], rot: 0.7, tint: '#5F7353' },
      { pos: [7.92, 2.58, -1.98], scale: [1.3, 1.0, 1.3], rot: 1.2, tint: '#6B805F' },
      { pos: [7.55, 2.85, -1.65], scale: [1.2, 0.95, 1.1], rot: 0.4, tint: '#5B6F4F' },
      // Olive / Courtyard Tree 2 (x = 7.85, z = 0.65)
      { pos: [7.85, 2.25, 0.65], scale: [1.55, 1.15, 1.5], rot: 0.5, tint: '#546849' },
      { pos: [7.52, 1.95, 0.96], scale: [1.25, 0.95, 1.25], rot: 1.1, tint: '#647958' },
      { pos: [8.12, 2.52, 0.35], scale: [1.35, 1.05, 1.3], rot: 0.1, tint: '#4A5D41' },
      { pos: [7.78, 2.75, 0.75], scale: [1.15, 0.9, 1.15], rot: 1.7, tint: '#6E8361' },
      // Low ornamental rosemary / agave shrubs along limestone planter (z = -2.8..2.4)
      { pos: [7.75, 0.58, -2.55], scale: [1.1, 0.75, 1.15], rot: 0.3, tint: '#5A6E4E' },
      { pos: [7.82, 0.62, -1.15], scale: [1.2, 0.85, 1.1], rot: 0.9, tint: '#4E6244' },
      { pos: [7.78, 0.56, -0.25], scale: [1.1, 0.75, 1.2], rot: 1.4, tint: '#677B5B' },
      { pos: [7.85, 0.64, 1.65], scale: [1.25, 0.85, 1.2], rot: 0.6, tint: '#566A4B' },
      { pos: [7.75, 0.58, 2.45], scale: [1.05, 0.72, 1.1], rot: 1.9, tint: '#627656' },
    ];
    return clusters;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    const mesh = gardenLeavesRef.current;
    if (mesh) {
      const color = new THREE.Color();
      gardenFoliageData.forEach((item, idx) => {
        dummy.position.set(...item.pos);
        dummy.rotation.set(item.rot * 0.3, item.rot, 0);
        dummy.scale.set(...item.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        mesh.setColorAt(idx, color.set(item.tint));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }

    const planks = terracePlanksRef.current;
    if (planks) {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      for (let i = 0; i < 18; i++) {
        dummy.position.set(3.48 + i * 0.21, -0.004, -0.35);
        dummy.updateMatrix();
        planks.setMatrixAt(i, dummy.matrix);
      }
      planks.instanceMatrix.needsUpdate = true;
      planks.computeBoundingSphere();
    }

    const rafters = pergolaRaftersRef.current;
    if (rafters) {
      const rafterZ = [-2.6, -1.65, -0.7, 0.25, 1.2, 2.15];
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      rafterZ.forEach((rz, idx) => {
        dummy.position.set(4.55, 3.7, rz);
        dummy.updateMatrix();
        rafters.setMatrixAt(idx, dummy.matrix);
      });
      rafters.instanceMatrix.needsUpdate = true;
      rafters.computeBoundingSphere();
    }

    const slats = slatsRef.current;
    if (slats) {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      for (let i = 0; i < 14; i++) {
        dummy.position.set(0.012, 0, -1.17 + i * 0.18);
        dummy.updateMatrix();
        slats.setMatrixAt(i, dummy.matrix);
      }
      slats.instanceMatrix.needsUpdate = true;
      slats.computeBoundingSphere();
    }

    const mullions = mullionsRef.current;
    if (mullions) {
      const mullionZ = [-2.5, -0.85, 0.85, 2.5];
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      mullionZ.forEach((mz, idx) => {
        dummy.position.set(0, 1.89, mz);
        dummy.updateMatrix();
        mullions.setMatrixAt(idx, dummy.matrix);
      });
      mullions.instanceMatrix.needsUpdate = true;
      mullions.computeBoundingSphere();
    }
  }, [gardenFoliageData]);

  useEffect(() => {
    return () => {
      Object.values(sharedGeo).forEach((g) => g.dispose());
    };
  }, [sharedGeo]);

  const backWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const leftWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const ceilingMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const beamMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const baseboardBackMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const baseboardLeftMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const coveMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const panellingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: walnutTexture,
        bumpMap: woodBump,
        bumpScale: 0.008,
        color: '#7D5B42',
        roughness: 0.48,
        metalness: 0.03,
      }),
    [walnutTexture, woodBump]
  );

  const frameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#231E1B',
        roughness: 0.42,
        metalness: 0.55,
      }),
    []
  );

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#E5F0F7',
        roughness: 0.04,
        metalness: 0.08,
        reflectivity: 0.85,
        clearcoat: isSoftwareGl ? 0 : 0.45,
        transparent: true,
        opacity: isSoftwareGl ? 0.14 : 0.11,
        depthWrite: false,
      }),
    [isSoftwareGl]
  );

  const curtainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: linenTexture,
        color: '#F5F0E6',
        roughness: 0.94,
        metalness: 0.0,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      }),
    [linenTexture]
  );

  const initializedPaintRef = useRef(false);

  // Smooth GSAP paint transitions across walls, floor, ceiling, trim, panelling, frames, and cove strip
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const immediate = !initializedPaintRef.current || reducedMotion;
    initializedPaintRef.current = true;
    const dur = immediate ? 0 : 0.38;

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
      { mat: panellingMat, hex: roomConfig.panellingColor },
      { mat: frameMat, hex: roomConfig.frameColor },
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
  }, [roomConfig, panellingMat, frameMat]);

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

  useEffect(() => {
    panellingMat.emissive.set(panellingHi.color);
    panellingMat.emissiveIntensity = panellingHi.intensity;
  }, [panellingMat, panellingHi.color, panellingHi.intensity]);

  useEffect(() => {
    frameMat.emissive.set(frameHi.color);
    frameMat.emissiveIntensity = frameHi.intensity;
  }, [frameMat, frameHi.color, frameHi.intensity]);

  useEffect(() => {
    return () => {
      panellingMat.dispose();
      frameMat.dispose();
      glassMat.dispose();
      curtainMat.dispose();
    };
  }, [panellingMat, frameMat, glassMat, curtainMat]);

  const ceilingDownlights: Array<[number, number]> = [
    [-2.05, -1.45],
    [1.15, -1.45],
    [-2.05, 1.35],
    [1.15, 1.35],
  ];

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
          bumpMap={activeFloorBump}
          bumpScale={roomConfig.floorMaterial === 'alabaster' ? 0.004 : 0.009}
          roughness={floorRoughness}
          metalness={0.02}
          emissive={floorHi.color}
          emissiveIntensity={floorHi.intensity}
        />
      </mesh>

      {/* Landscaped Exterior Terrace & Courtyard Garden beyond Glass (x > 3.25) */}
      <group name="ExteriorCourtyard">
        {/* Honed limestone sub-base */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8.6, -0.025, -0.4]} receiveShadow>
          <planeGeometry args={[11.2, 18]} />
          <meshStandardMaterial color="#CFC6B7" roughness={0.92} />
        </mesh>

        {/* Warm slatted cedar outdoor patio decking (single instanced draw call) */}
        <instancedMesh
          ref={terracePlanksRef}
          args={[sharedGeo.terracePlank, undefined, 18]}
          receiveShadow
        >
          <meshStandardMaterial map={cedarTexture} roughness={0.78} metalness={0.02} />
        </instancedMesh>

        {/* Limestone coping edge separating patio from garden bed */}
        <mesh position={[7.28, 0.06, -0.35]} receiveShadow>
          <boxGeometry args={[0.24, 0.14, 7.2]} />
          <meshStandardMaterial color="#DDD4C6" roughness={0.86} />
        </mesh>

        {/* Garden mulch & river stone planter bed */}
        <mesh position={[8.15, 0.04, -0.35]} receiveShadow>
          <boxGeometry args={[1.5, 0.1, 7.2]} />
          <meshStandardMaterial color="#3F362D" roughness={0.96} />
        </mesh>

        {/* Architectural lime-plaster courtyard privacy wall */}
        <mesh position={[9.15, 1.32, -0.35]} receiveShadow castShadow>
          <boxGeometry args={[0.32, 2.65, 9.4]} />
          <meshStandardMaterial
            map={plasterTexture}
            bumpMap={plasterBump}
            bumpScale={0.006}
            color="#E5DDD0"
            roughness={0.92}
          />
        </mesh>
        {/* Warm limestone wall cap */}
        <mesh position={[9.15, 2.67, -0.35]}>
          <boxGeometry args={[0.38, 0.06, 9.45]} />
          <meshStandardMaterial color="#D4C9B8" roughness={0.82} />
        </mesh>

        {/* Exterior cantilevered cedar-soffit patio overhang & architectural rafters */}
        <mesh position={[4.55, 3.82, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[2.75, 0.14, 6.2]} />
          <meshStandardMaterial map={cedarTexture} roughness={0.75} />
        </mesh>
        <instancedMesh
          ref={pergolaRaftersRef}
          args={[sharedGeo.pergolaRafter, undefined, 6]}
          castShadow
        >
          <meshStandardMaterial color="#3A2D24" roughness={0.68} />
        </instancedMesh>

        {/* Courtyard Olive / Cypress Tree Trunks */}
        {[
          { x: 7.65, z: -1.75, h: 2.15 },
          { x: 7.85, z: 0.65, h: 2.05 },
        ].map((tree, idx) => (
          <group key={idx} position={[tree.x, 0.08, tree.z]}>
            <mesh position={[0, tree.h * 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.085, tree.h, 10]} />
              <meshStandardMaterial color="#584839" roughness={0.92} />
            </mesh>
            <mesh position={[-0.12, tree.h * 0.78, 0.08]} rotation={[0.2, 0, 0.45]} castShadow>
              <cylinderGeometry args={[0.024, 0.042, 0.65, 8]} />
              <meshStandardMaterial color="#584839" roughness={0.92} />
            </mesh>
            <mesh position={[0.14, tree.h * 0.82, -0.1]} rotation={[-0.25, 0, -0.4]} castShadow>
              <cylinderGeometry args={[0.022, 0.038, 0.6, 8]} />
              <meshStandardMaterial color="#584839" roughness={0.92} />
            </mesh>
          </group>
        ))}

        {/* Instanced Exterior Courtyard Foliage */}
        <instancedMesh
          ref={gardenLeavesRef}
          args={[sharedGeo.leafCluster, undefined, gardenFoliageData.length]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial roughness={0.86} metalness={0.0} />
        </instancedMesh>
      </group>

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
          bumpMap={plasterBump}
          bumpScale={0.005}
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
          bumpMap={plasterBump}
          bumpScale={0.005}
          roughness={wallRoughness}
          metalness={0.0}
          emissive={leftHi.color}
          emissiveIntensity={leftHi.intensity}
        />
      </mesh>

      {/* Architectural Acoustic Walnut Panelling on Left Wall */}
      <group position={[-3.535, 1.82, -0.7]} {...makeSurfaceHandlers('panelling')}>
        {/* Dark Acoustic Felt Backing */}
        <mesh position={[-0.005, 0, 0]} receiveShadow>
          <boxGeometry args={[0.014, 3.32, 2.55]} />
          <meshStandardMaterial color="#1F1A17" roughness={0.95} />
        </mesh>
        {/* 14 Vertical Fluted Walnut Slats (single instanced draw call) */}
        <instancedMesh
          ref={slatsRef}
          args={[sharedGeo.slat, panellingMat, 14]}
          castShadow
          receiveShadow
        />
      </group>

      {/* Minimal Baseboard Reveals (flush cleanly in front of plaster faces) */}
      <mesh position={[-0.6, 0.05, -2.736]}>
        <boxGeometry args={[6.0, 0.1, 0.024]} />
        <meshStandardMaterial ref={baseboardBackMatRef} roughness={0.7} />
      </mesh>
      <mesh position={[-3.536, 0.05, 0.9]}>
        <boxGeometry args={[0.024, 0.1, 7.5]} />
        <meshStandardMaterial ref={baseboardLeftMatRef} roughness={0.7} />
      </mesh>

      {/* Architectural Ceiling Header Beam & Customizable Cove Light Strip */}
      <mesh
        position={[-0.17, 3.66, -2.59]}
        castShadow
        {...makeSurfaceHandlers('ceiling')}
      >
        <boxGeometry args={[6.74, 0.24, 0.32]} />
        <meshStandardMaterial
          ref={beamMatRef}
          map={plasterTexture}
          bumpMap={plasterBump}
          bumpScale={0.004}
          roughness={0.86}
          emissive={ceilingHi.color}
          emissiveIntensity={ceilingHi.intensity}
        />
      </mesh>
      <mesh position={[-0.17, 3.53, -2.44]} {...makeSurfaceHandlers('cove')}>
        <boxGeometry args={[6.0, 0.02, 0.024]} />
        <meshStandardMaterial
          ref={coveMatRef}
          emissiveIntensity={
            lightingPreset === 'evening' ? 1.35 : lightingPreset === 'golden' ? 0.5 : 0.52
          }
          roughness={0.28}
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
          bumpMap={plasterBump}
          bumpScale={0.004}
          roughness={0.88}
          emissive={ceilingHi.color}
          emissiveIntensity={ceilingHi.intensity}
        />
      </mesh>

      {/* Trimless Recessed Architectural Ceiling Downlights */}
      {ceilingDownlights.map(([lx, lz], idx) => (
        <group key={idx} position={[lx, 3.775, lz]}>
          <mesh geometry={sharedGeo.canLightTrim}>
            <meshStandardMaterial color="#25211D" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh
            geometry={sharedGeo.canLightBulb}
            position={[0, -0.009, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshStandardMaterial
              color="#F5EBD8"
              emissive="#FFE1B2"
              emissiveIntensity={lightingPreset === 'evening' ? 1.25 : 0.52}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}

      {/* Floor-to-Ceiling Sheer Belgian Linen Drapes & Concealed Track */}
      <group name="SheerLinenDrapes">
        <mesh position={[3.04, 3.74, -0.35]}>
          <boxGeometry args={[0.04, 0.035, 5.1]} />
          <meshStandardMaterial color="#231E1B" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh
          geometry={sharedGeo.curtainNear}
          material={curtainMat}
          position={[3.02, 0.02, -2.35]}
          receiveShadow
        />
        <mesh
          geometry={sharedGeo.curtainFar}
          material={curtainMat}
          position={[3.02, 0.02, 1.78]}
          receiveShadow
        />
      </group>

      {/* Editable Floor-to-Ceiling Window Frames (Right Architectural Facade x = 3.25) */}
      <group position={[3.25, 0, -0.35]} {...makeSurfaceHandlers('frames')}>
        {/* Top & Bottom Window Tracks */}
        <mesh position={[0, 3.74, 0]} material={frameMat} castShadow>
          <boxGeometry args={[0.1, 0.12, 5.1]} />
        </mesh>
        <mesh position={[0, 0.04, 0]} material={frameMat}>
          <boxGeometry args={[0.1, 0.08, 5.1]} />
        </mesh>

        {/* Vertical Floor-to-Ceiling Mullions (single instanced draw call) */}
        <instancedMesh
          ref={mullionsRef}
          args={[sharedGeo.mullion, frameMat, 4]}
          castShadow
        />

        {/* Large Glass Window Panels (single-pass reflective glazing) */}
        {[-1.675, 0, 1.675].map((pz, idx) => (
          <mesh
            key={idx}
            position={[0, 1.89, pz]}
            geometry={sharedGeo.glass}
            material={glassMat}
            renderOrder={2}
          />
        ))}
      </group>

      {/* Back-Right Glazing Span cleanly bridging x = 2.50..3.20 without coplanar overlaps */}
      <group position={[2.85, 0, -2.85]} {...makeSurfaceHandlers('frames')}>
        <mesh position={[0, 3.74, 0]} material={frameMat}>
          <boxGeometry args={[0.7, 0.12, 0.1]} />
        </mesh>
        <mesh position={[0, 0.04, 0]} material={frameMat}>
          <boxGeometry args={[0.7, 0.08, 0.1]} />
        </mesh>
        <mesh position={[-0.33, 1.89, 0]} material={frameMat} castShadow>
          <boxGeometry args={[0.04, 3.7, 0.1]} />
        </mesh>
        <mesh position={[0.02, 1.89, 0]} material={glassMat} renderOrder={2}>
          <boxGeometry args={[0.66, 3.62, 0.018]} />
        </mesh>
      </group>
    </group>
  );
});
