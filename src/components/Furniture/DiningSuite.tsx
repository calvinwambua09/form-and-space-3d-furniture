import { memo, useEffect, useMemo, useRef } from 'react';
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

interface DiningSuiteProps {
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

function createRoundedRect(halfW: number, halfD: number, r: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-halfW + r, -halfD);
  shape.lineTo(halfW - r, -halfD);
  shape.quadraticCurveTo(halfW, -halfD, halfW, -halfD + r);
  shape.lineTo(halfW, halfD - r);
  shape.quadraticCurveTo(halfW, halfD, halfW - r, halfD);
  shape.lineTo(-halfW + r, halfD);
  shape.quadraticCurveTo(-halfW, halfD, -halfW, halfD - r);
  shape.lineTo(-halfW, -halfD + r);
  shape.quadraticCurveTo(-halfW, -halfD, -halfW + r, -halfD);
  return shape;
}

export const DiningSuite = memo(function DiningSuite({
  selectedId,
  hoveredId,
  finishes,
  wallArtStyle = 'bas-relief',
  rugColor = '#FFFFFF',
  onSelect,
  onHoverChange,
  onSelectRug,
  onHoverRug,
}: DiningSuiteProps) {
  const tableRef = useRef<THREE.Group | null>(null);
  const chairsRef = useRef<THREE.Group | null>(null);
  const pendantRef = useRef<THREE.Group | null>(null);

  const tableFinish = finishes['monolith-dining-table'];
  const chairFinish = finishes['curved-dining-chairs'];
  const pendantFinish = finishes['halo-pendant'];

  useFurnitureMotion(tableRef, tableFinish, { delay: 0.04, initialRotY: -0.04 });
  useFurnitureMotion(chairsRef, chairFinish, { delay: 0.12, initialRotY: 0.05 });
  useFurnitureMotion(pendantRef, pendantFinish, { delay: 0.16, initialRotY: 0, baseY: 0 });

  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const tableTone = useMemo(() => {
    if (tableFinish === 'natural-walnut') return { base: '#7B583D', grain: 'rgba(54, 35, 20, ' };
    return { base: '#4C3628', grain: 'rgba(26, 16, 10, ' };
  }, [tableFinish]);

  const chairFabric = useMemo(() => {
    if (chairFinish === 'warm-oat') return { base: '#D8CCBA', accent: '#BFAEA0' };
    if (chairFinish === 'charcoal-linen') return { base: '#403C38', accent: '#2E2B27' };
    return { base: '#E6DDD0', accent: '#CFC2AE' };
  }, [chairFinish]);

  const walnutTex = useMemo(
    () => createWalnutTexture(maxAnisotropy, tableTone.base, tableTone.grain),
    [maxAnisotropy, tableTone]
  );

  const boucleTex = useMemo(
    () => createBoucleTexture(chairFabric.base, chairFabric.accent, maxAnisotropy, 4),
    [chairFabric, maxAnisotropy]
  );

  const rugTex = useMemo(() => createRugTexture(maxAnisotropy), [maxAnisotropy]);
  const artTex = useMemo(
    () => createWallArtTexture(maxAnisotropy, wallArtStyle),
    [maxAnisotropy, wallArtStyle]
  );

  const { tabletopGeo, chairSeatGeo, chairBackGeo } = useMemo(() => {
    const tGeo = new THREE.ExtrudeGeometry(createRoundedRect(1.18, 0.52, 0.24), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
      curveSegments: 28,
    });
    tGeo.rotateX(-Math.PI / 2);

    const sGeo = new THREE.ExtrudeGeometry(createRoundedRect(0.24, 0.22, 0.08), {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    sGeo.rotateX(-Math.PI / 2);

    const bShape = new THREE.Shape();
    bShape.absarc(0, 0, 0.27, Math.PI * 0.1, Math.PI * 0.9, false);
    bShape.absarc(0, 0, 0.19, Math.PI * 0.9, Math.PI * 0.1, true);
    bShape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 3,
      curveSegments: 24,
    });
    bGeo.rotateX(-Math.PI / 2);

    return { tabletopGeo: tGeo, chairSeatGeo: sGeo, chairBackGeo: bGeo };
  }, []);

  useEffect(() => {
    return () => {
      tabletopGeo.dispose();
      chairSeatGeo.dispose();
      chairBackGeo.dispose();
    };
  }, [tabletopGeo, chairSeatGeo, chairBackGeo]);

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

  const chairPlacements: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-0.62, 0, 0.68], rotY: Math.PI },
    { pos: [0.0, 0, 0.68], rotY: Math.PI },
    { pos: [0.62, 0, 0.68], rotY: Math.PI },
    { pos: [-0.62, 0, -0.68], rotY: 0 },
    { pos: [0.0, 0, -0.68], rotY: 0 },
    { pos: [0.62, 0, -0.68], rotY: 0 },
  ];

  return (
    <group name="DiningSuite">
      {/* Large Editable Dining Area Rug */}
      <mesh
        position={[-0.15, 0.012, -0.15]}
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
        <boxGeometry args={[4.4, 0.02, 3.2]} />
        <meshStandardMaterial map={rugTex} color={rugColor} roughness={0.96} />
      </mesh>

      {/* Atelier Dining Table */}
      <group ref={tableRef} position={[-0.15, 0, -0.15]} {...makeHandlers('monolith-dining-table')}>
        {[-0.68, 0.68].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.2, 0.24, 0.68, 28]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.4}
                emissive={getEmissive('monolith-dining-table')}
                emissiveIntensity={getIntensity('monolith-dining-table')}
              />
            </mesh>
            <mesh position={[0, 0.685, 0]}>
              <cylinderGeometry args={[0.205, 0.205, 0.018, 28]} />
              <meshStandardMaterial color="#C8A971" roughness={0.24} metalness={0.86} />
            </mesh>
          </group>
        ))}

        <mesh geometry={tabletopGeo} position={[0, 0.695, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={walnutTex}
            roughness={0.36}
            emissive={getEmissive('monolith-dining-table')}
            emissiveIntensity={getIntensity('monolith-dining-table')}
          />
        </mesh>

        {/* Centered Ceramic Centerpiece Bowl */}
        <mesh position={[0, 0.81, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.09, 0.1, 28]} />
          <meshStandardMaterial color="#F2ECE2" roughness={0.72} />
        </mesh>
      </group>

      {/* Six Curved Bouclé Dining Chairs */}
      <group ref={chairsRef} position={[-0.15, 0, -0.15]} {...makeHandlers('curved-dining-chairs')}>
        {chairPlacements.map((c, idx) => (
          <group key={idx} position={c.pos} rotation={[0, c.rotY, 0]}>
            {/* Four Tapered Walnut Legs */}
            {(
              [
                [-0.18, -0.16],
                [0.18, -0.16],
                [-0.18, 0.16],
                [0.18, 0.16],
              ] as Array<[number, number]>
            ).map(([lx, lz], lIdx) => (
              <mesh key={lIdx} position={[lx, 0.21, lz]} castShadow>
                <cylinderGeometry args={[0.018, 0.013, 0.42, 12]} />
                <meshStandardMaterial map={walnutTex} roughness={0.42} />
              </mesh>
            ))}

            {/* Upholstered Seat */}
            <mesh geometry={chairSeatGeo} position={[0, 0.41, 0.01]} castShadow receiveShadow>
              <meshStandardMaterial
                map={boucleTex}
                roughness={0.92}
                emissive={getEmissive('curved-dining-chairs')}
                emissiveIntensity={getIntensity('curved-dining-chairs')}
              />
            </mesh>

            {/* Curved Barrel Backrest */}
            <mesh geometry={chairBackGeo} position={[0, 0.48, 0]} castShadow receiveShadow>
              <meshStandardMaterial
                map={boucleTex}
                roughness={0.92}
                emissive={getEmissive('curved-dining-chairs')}
                emissiveIntensity={getIntensity('curved-dining-chairs')}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Suspended Halo Ring Luminaire */}
      <group ref={pendantRef} position={[-0.15, 0, -0.15]} {...makeHandlers('halo-pendant')}>
        {/* Suspension Cables */}
        {[-0.48, 0.48].map((cx, idx) => (
          <mesh key={idx} position={[cx, 3.04, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 1.6, 8]} />
            <meshStandardMaterial color="#2A2420" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* Brushed Brass Halo Frame */}
        <mesh position={[0, 2.24, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.52, 0.024, 16, 56]} />
          <meshPhysicalMaterial
            color="#C9AA72"
            roughness={0.22}
            metalness={0.92}
            emissive={getEmissive('halo-pendant')}
            emissiveIntensity={getIntensity('halo-pendant')}
          />
        </mesh>

        {/* Warm Inner Diffuser Ring */}
        <mesh position={[0, 2.23, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.495, 0.014, 12, 56]} />
          <meshStandardMaterial
            color="#F5EBDA"
            emissive="#FFE4B5"
            emissiveIntensity={0.92}
          />
        </mesh>
      </group>

      {/* Architectural Wall Art */}
      <group position={[-0.2, 2.05, -2.722]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.56, 1.14, 0.05]} />
          <meshStandardMaterial map={walnutTex} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.021]} receiveShadow>
          <boxGeometry args={[1.48, 1.06, 0.01]} />
          <meshStandardMaterial color="#EDE6DA" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.027]} receiveShadow>
          <planeGeometry args={[1.32, 0.92]} />
          <meshStandardMaterial map={artTex} roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
});
