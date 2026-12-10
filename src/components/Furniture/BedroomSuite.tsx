import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import {
  createBoucleTexture,
  createRugTexture,
  createWallArtTexture,
  createWalnutTexture,
} from '../../three/proceduralTextures';
import type { FinishId, ProductId, WallArtStyleId } from '../../data/showroomCatalog';
import { useFurnitureMotion } from './useFurnitureMotion';

interface BedroomSuiteProps {
  selectedId: ProductId | null;
  hoveredId: ProductId | null;
  finishes: Record<ProductId, FinishId>;
  wallArtStyle?: WallArtStyleId;
  rugColor?: string;
  onSelect: (id: ProductId) => void;
  onHoverChange: (id: ProductId | null) => void;
  onSelectRug?: () => void;
  onHoverRug?: (hovering: boolean) => void;
}

export const BedroomSuite = memo(function BedroomSuite({
  selectedId,
  hoveredId,
  finishes,
  wallArtStyle = 'bas-relief',
  rugColor = '#FFFFFF',
  onSelect,
  onHoverChange,
  onSelectRug,
  onHoverRug,
}: BedroomSuiteProps) {
  const bedRef = useRef<THREE.Group | null>(null);
  const nightstandRef = useRef<THREE.Group | null>(null);

  const bedFinish = finishes['atelier-bed'];
  const standFinish = finishes['travertine-nightstand'];

  useFurnitureMotion(bedRef, bedFinish, { delay: 0.05, initialRotY: -0.05 });
  useFurnitureMotion(nightstandRef, standFinish, { delay: 0.14, initialRotY: 0.06 });

  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const bedFabric = useMemo(() => {
    if (bedFinish === 'warm-oat') return { base: '#D8CCBA', accent: '#BFAEA0' };
    if (bedFinish === 'charcoal-linen') return { base: '#403C38', accent: '#2E2B27' };
    return { base: '#E6DDD0', accent: '#CFC2AE' };
  }, [bedFinish]);

  const headboardTex = useMemo(
    () => createBoucleTexture(bedFabric.base, bedFabric.accent, maxAnisotropy, 5),
    [bedFabric, maxAnisotropy]
  );

  const standTone = useMemo(() => {
    if (standFinish === 'natural-walnut') return { base: '#7B583D', grain: 'rgba(54, 35, 20, ' };
    return { base: '#4C3628', grain: 'rgba(26, 16, 10, ' };
  }, [standFinish]);

  const walnutTex = useMemo(
    () => createWalnutTexture(maxAnisotropy, standTone.base, standTone.grain),
    [maxAnisotropy, standTone]
  );

  const rugTex = useMemo(() => createRugTexture(maxAnisotropy), [maxAnisotropy]);
  const artTex = useMemo(
    () => createWallArtTexture(maxAnisotropy, wallArtStyle),
    [maxAnisotropy, wallArtStyle]
  );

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
  const getIntensity = (id: ProductId) =>
    selectedId === id ? 0.28 : hoveredId === id ? 0.16 : 0;

  return (
    <group name="BedroomSuite">
      {/* Warm Woven Editable Bedroom Area Rug */}
      <mesh
        position={[-0.2, 0.012, -0.75]}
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
        <boxGeometry args={[4.1, 0.02, 3.4]} />
        <meshStandardMaterial map={rugTex} color={rugColor} roughness={0.96} />
      </mesh>

      {/* Serene Platform Bed */}
      <group ref={bedRef} position={[-0.2, 0, -1.1]} {...makeHandlers('atelier-bed')}>
        {/* Recessed Dark Plinth Legs */}
        <mesh position={[0, 0.06, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.12, 2.02]} />
          <meshStandardMaterial color="#231D18" roughness={0.6} />
        </mesh>

        {/* Walnut Timber Platform Deck */}
        <mesh position={[0, 0.17, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[2.22, 0.1, 2.24]} />
          <meshStandardMaterial
            map={walnutTex}
            roughness={0.4}
            emissive={getEmissive('atelier-bed')}
            emissiveIntensity={getIntensity('atelier-bed')}
          />
        </mesh>

        {/* Upholstered Curved Bouclé Headboard */}
        <mesh position={[0, 0.66, -0.96]} castShadow receiveShadow>
          <boxGeometry args={[2.32, 0.94, 0.16]} />
          <meshStandardMaterial
            map={headboardTex}
            roughness={0.93}
            emissive={getEmissive('atelier-bed')}
            emissiveIntensity={getIntensity('atelier-bed')}
          />
        </mesh>

        {/* Plush Mattress */}
        <mesh position={[0, 0.34, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.26, 2.02]} />
          <meshStandardMaterial color="#ECE6DC" roughness={0.92} />
        </mesh>

        {/* Tailored Folded Linen Duvet Throw */}
        <mesh position={[0, 0.37, 0.38]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.24, 1.38]} />
          <meshStandardMaterial
            map={headboardTex}
            roughness={0.94}
            emissive={getEmissive('atelier-bed')}
            emissiveIntensity={getIntensity('atelier-bed')}
          />
        </mesh>

        {/* Four Layered Pillows */}
        {[-0.48, 0.48].map((px, idx) => (
          <group key={idx} position={[px, 0.52, -0.68]}>
            <mesh rotation={[0.28, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.18, 0.42]} />
              <meshStandardMaterial color="#F8F4ED" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.03, 0.18]} rotation={[0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.56, 0.15, 0.32]} />
              <meshStandardMaterial color="#E5DDD0" roughness={0.93} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Twin Colonna Bedside Plinths & Opal Globe Lamps */}
      <group ref={nightstandRef} {...makeHandlers('travertine-nightstand')}>
        {[-1.78, 1.38].map((nx, idx) => (
          <group key={idx} position={[nx, 0, -1.78]}>
            {/* Cylindrical Fluted Walnut Pedestal */}
            <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.25, 0.5, 28]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.42}
                emissive={getEmissive('travertine-nightstand')}
                emissiveIntensity={getIntensity('travertine-nightstand')}
              />
            </mesh>
            {/* Brass Shadow Collar */}
            <mesh position={[0, 0.505, 0]}>
              <cylinderGeometry args={[0.244, 0.244, 0.015, 28]} />
              <meshStandardMaterial color="#C8A971" roughness={0.25} metalness={0.85} />
            </mesh>
            {/* Opal Glass Sphere Bedside Lamp */}
            <mesh position={[0, 0.65, 0]} castShadow>
              <sphereGeometry args={[0.135, 24, 24]} />
              <meshStandardMaterial
                color="#F5EDE0"
                emissive="#FFE1B0"
                emissiveIntensity={0.78}
                roughness={0.34}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Wall Artwork centered above Platform Bed */}
      <group position={[-0.2, 2.08, -2.722]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.64, 1.02, 0.05]} />
          <meshStandardMaterial map={walnutTex} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.021]} receiveShadow>
          <boxGeometry args={[1.56, 0.94, 0.01]} />
          <meshStandardMaterial color="#EDE6DA" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.027]} receiveShadow>
          <planeGeometry args={[1.4, 0.8]} />
          <meshStandardMaterial map={artTex} roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
});
