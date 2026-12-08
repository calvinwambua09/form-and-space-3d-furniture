import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import {
  createRugTexture,
  createWallArtTexture,
  createWalnutTexture,
} from '../../three/proceduralTextures';
import type { FinishId, ProductId } from '../../data/showroomCatalog';
import { useFurnitureMotion } from './useFurnitureMotion';

interface RoomDecorProps {
  selectedId: ProductId | null;
  hoveredId: ProductId | null;
  finishes: Record<ProductId, FinishId>;
  rugColor?: string;
  tableOffset?: [number, number];
  onSelect: (id: ProductId) => void;
  onHoverChange: (id: ProductId | null) => void;
  onSelectRug?: () => void;
  onHoverRug?: (hovering: boolean) => void;
}

export const RoomDecor = memo(function RoomDecor({
  selectedId,
  hoveredId,
  finishes,
  rugColor = '#FFFFFF',
  tableOffset = [0, 0],
  onSelect,
  onHoverChange,
  onSelectRug,
  onHoverRug,
}: RoomDecorProps) {
  const ceramicRef = useRef<THREE.Group | null>(null);
  const plantRef = useRef<THREE.Group | null>(null);
  const artRef = useRef<THREE.Group | null>(null);

  useFurnitureMotion(ceramicRef, finishes['ceramic-decor'], {
    delay: 0.22,
    initialRotY: 0.08,
    baseY: 0.37,
  });
  useFurnitureMotion(plantRef, finishes['indoor-plant'], {
    delay: 0.28,
    initialRotY: -0.06,
    baseY: 0,
  });
  useFurnitureMotion(artRef, finishes['wall-art'], {
    delay: 0.18,
    initialRotY: 0.02,
    baseY: 2.05,
  });
  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const rugTexture = useMemo(() => createRugTexture(maxAnisotropy), [maxAnisotropy]);
  const artTexture = useMemo(() => createWallArtTexture(maxAnisotropy), [maxAnisotropy]);
  const walnutTexture = useMemo(() => createWalnutTexture(maxAnisotropy), [maxAnisotropy]);

  // Lathed minimalist ceramic vase profile
  const vaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.065, 0),
      new THREE.Vector2(0.095, 0.08),
      new THREE.Vector2(0.082, 0.17),
      new THREE.Vector2(0.042, 0.23),
      new THREE.Vector2(0.048, 0.255),
      new THREE.Vector2(0.036, 0.255),
      new THREE.Vector2(0.034, 0.21),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Multi-stem organic plant branches
  const stemGeometries = useMemo(() => {
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.42, 0),
        new THREE.Vector3(-0.06, 0.85, 0.04),
        new THREE.Vector3(-0.14, 1.32, 0.08),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 0.42, -0.02),
        new THREE.Vector3(0.08, 0.92, -0.04),
        new THREE.Vector3(0.15, 1.48, -0.06),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.42, -0.03),
        new THREE.Vector3(0.01, 0.78, 0.09),
        new THREE.Vector3(0.05, 1.18, 0.16),
      ]),
    ];
    return curves.map((curve) => new THREE.TubeGeometry(curve, 16, 0.014, 8, false));
  }, []);

  const leafPlacements = useMemo(() => {
    const tips: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number }> = [
      { pos: [-0.14, 1.32, 0.08], rot: [0.3, 0.2, 0.5], scale: 1.0 },
      { pos: [-0.19, 1.25, 0.12], rot: [0.4, -0.5, 0.8], scale: 0.9 },
      { pos: [-0.09, 1.18, 0.04], rot: [-0.2, 0.8, 0.4], scale: 0.85 },
      { pos: [0.15, 1.48, -0.06], rot: [-0.3, 0.4, -0.5], scale: 1.05 },
      { pos: [0.21, 1.38, -0.1], rot: [0.2, -0.4, -0.7], scale: 0.9 },
      { pos: [0.11, 1.28, -0.02], rot: [-0.4, 0.7, -0.3], scale: 0.85 },
      { pos: [0.05, 1.18, 0.16], rot: [0.5, 0.1, -0.2], scale: 0.95 },
      { pos: [0.09, 1.06, 0.19], rot: [0.6, -0.5, -0.4], scale: 0.85 },
      { pos: [-0.01, 1.02, 0.11], rot: [0.3, 0.9, 0.3], scale: 0.8 },
    ];
    return tips;
  }, []);

  const leafGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);

  useEffect(() => {
    return () => {
      vaseGeo.dispose();
      leafGeo.dispose();
      stemGeometries.forEach((g) => g.dispose());
    };
  }, [vaseGeo, leafGeo, stemGeometries]);

  const makeHandlers = (id: ProductId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (e.delta > 5) return;
      e.stopPropagation();
      onSelect(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverChange(id);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'default';
      onHoverChange(null);
    },
  });

  const getEmissive = (id: ProductId) =>
    selectedId === id ? '#173A4A' : hoveredId === id ? '#102A36' : '#000000';
  const getEmissiveIntensity = (id: ProductId) =>
    selectedId === id ? 0.3 : hoveredId === id ? 0.18 : 0;

  const ceramicColor = finishes['ceramic-decor'] === 'warm-oat' ? '#DED2C0' : '#F4EFE6';
  const planterColor = finishes['indoor-plant'] === 'warm-oat' ? '#DDD1BF' : '#F2ECE2';

  return (
    <group name="RoomDecor">
      {/* Large Editable Area Rug beneath Seating & Coffee Table */}
      <mesh
        position={[-0.15, 0.009, -0.05]}
        receiveShadow
        onClick={(e) => {
          if (e.delta > 5 || !onSelectRug) return;
          e.stopPropagation();
          onSelectRug();
        }}
        onPointerOver={(e) => {
          if (!onHoverRug) return;
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHoverRug(true);
        }}
        onPointerOut={(e) => {
          if (!onHoverRug) return;
          e.stopPropagation();
          document.body.style.cursor = 'default';
          onHoverRug(false);
        }}
      >
        <boxGeometry args={[4.4, 0.018, 3.25]} />
        <meshStandardMaterial map={rugTexture} color={rugColor} roughness={0.96} metalness={0.0} />
      </mesh>

      {/* Minimal Ceramic Vase + Decorative Books resting cleanly on Coffee Table (y = 0.37) */}
      <group
        ref={ceramicRef}
        position={[-0.15 + tableOffset[0], 0.37, 0.65 + tableOffset[1]]}
        {...makeHandlers('ceramic-decor')}
      >
        {/* Minimal Ceramic Vase */}
        <mesh geometry={vaseGeo} position={[0.24, 0, -0.06]} castShadow receiveShadow>
          <meshStandardMaterial
            color={ceramicColor}
            roughness={0.72}
            metalness={0.02}
            emissive={getEmissive('ceramic-decor')}
            emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
          />
        </mesh>

        {/* Stacked Decorative Architectural Books */}
        <group position={[-0.2, 0, 0.06]} rotation={[0, 0.22, 0]}>
          <mesh position={[0, 0.016, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, 0.032, 0.22]} />
            <meshStandardMaterial
              color="#DDD3C4"
              roughness={0.85}
              emissive={getEmissive('ceramic-decor')}
              emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
            />
          </mesh>
          <mesh position={[0.01, 0.044, -0.01]} rotation={[0, -0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.27, 0.024, 0.2]} />
            <meshStandardMaterial
              color="#2A2420"
              roughness={0.78}
              emissive={getEmissive('ceramic-decor')}
              emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
            />
          </mesh>
        </group>
      </group>

      {/* Indoor Plant in Architectural Ceramic Planter (Near Sunlit Window Corner) */}
      <group ref={plantRef} position={[2.35, 0, -2.05]} {...makeHandlers('indoor-plant')}>
        {/* Ceramic Planter */}
        <mesh position={[0, 0.23, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.19, 0.46, 28]} />
          <meshStandardMaterial
            color={planterColor}
            roughness={0.68}
            emissive={getEmissive('indoor-plant')}
            emissiveIntensity={getEmissiveIntensity('indoor-plant')}
          />
        </mesh>
        {/* Soil Bed */}
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 24]} />
          <meshStandardMaterial color="#3B2E24" roughness={0.95} />
        </mesh>

        {/* Organic Stems */}
        {stemGeometries.map((geo, idx) => (
          <mesh key={idx} geometry={geo} castShadow>
            <meshStandardMaterial color="#5C4938" roughness={0.85} />
          </mesh>
        ))}

        {/* Botanical Olive Leaf Clusters (shared geometry) */}
        {leafPlacements.map((leaf, idx) => (
          <mesh
            key={idx}
            geometry={leafGeo}
            position={leaf.pos}
            rotation={leaf.rot}
            scale={[leaf.scale * 0.12, leaf.scale * 0.02, leaf.scale * 0.24]}
            castShadow
          >
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#5D7052' : '#6F8262'}
              roughness={0.72}
              emissive={getEmissive('indoor-plant')}
              emissiveIntensity={getEmissiveIntensity('indoor-plant')}
            />
          </mesh>
        ))}
      </group>

      {/* Minimalist Framed Wall Art mounted on Back Wall */}
      <group ref={artRef} position={[-0.2, 2.05, -2.74]} {...makeHandlers('wall-art')}>
        {/* Walnut Outer Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.56, 1.14, 0.045]} />
          <meshStandardMaterial
            map={walnutTexture}
            roughness={0.4}
            emissive={getEmissive('wall-art')}
            emissiveIntensity={getEmissiveIntensity('wall-art')}
          />
        </mesh>
        {/* Plaster Bas-Relief Artwork Plane */}
        <mesh position={[0, 0, 0.024]} receiveShadow>
          <planeGeometry args={[1.44, 1.02]} />
          <meshStandardMaterial
            map={artTexture}
            roughness={0.86}
            emissive={getEmissive('wall-art')}
            emissiveIntensity={getEmissiveIntensity('wall-art')}
          />
        </mesh>
      </group>
    </group>
  );
});
