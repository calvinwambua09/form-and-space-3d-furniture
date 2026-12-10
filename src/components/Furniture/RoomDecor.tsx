import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import {
  createBumpTexture,
  createContactShadowTexture,
  createLinenTexture,
  createRugTexture,
  createTravertineTexture,
  createWallArtTexture,
  createWalnutTexture,
} from '../../three/proceduralTextures';
import type { FinishId, ProductId, WallArtStyleId } from '../../data/showroomCatalog';
import { useFurnitureMotion } from './useFurnitureMotion';

interface RoomDecorProps {
  selectedId: ProductId | null;
  hoveredId: ProductId | null;
  finishes: Record<ProductId, FinishId>;
  wallArtStyle?: WallArtStyleId;
  rugColor?: string;
  tableOffset?: [number, number];
  onSelect: (id: ProductId) => void;
  onHoverChange: (id: ProductId | null) => void;
  onSelectRug?: () => void;
  onHoverRug?: (hovering: boolean) => void;
}

function createOliveLeafBladeGeometry(): THREE.ShapeGeometry {
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0);
  leaf.quadraticCurveTo(0.014, 0.036, 0.008, 0.076);
  leaf.quadraticCurveTo(0, 0.098, 0, 0.104);
  leaf.quadraticCurveTo(0, 0.098, -0.008, 0.076);
  leaf.quadraticCurveTo(-0.014, 0.036, 0, 0);

  const geo = new THREE.ShapeGeometry(leaf, 3);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export const RoomDecor = memo(function RoomDecor({
  selectedId,
  hoveredId,
  finishes,
  wallArtStyle = 'bas-relief',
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
  const leavesMeshRef = useRef<THREE.InstancedMesh | null>(null);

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
  const rugBump = useMemo(() => createBumpTexture('rug', maxAnisotropy, 3), [maxAnisotropy]);
  const artTexture = useMemo(
    () => createWallArtTexture(maxAnisotropy, wallArtStyle),
    [maxAnisotropy, wallArtStyle]
  );
  const plasterBump = useMemo(() => createBumpTexture('plaster', maxAnisotropy, 2), [maxAnisotropy]);
  const artFrameTone =
    finishes['wall-art'] === 'natural-walnut'
      ? { base: '#7B583D', grain: 'rgba(54, 35, 20, ' }
      : { base: '#4C3628', grain: 'rgba(26, 16, 10, ' };
  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy, artFrameTone.base, artFrameTone.grain),
    [maxAnisotropy, artFrameTone.base, artFrameTone.grain]
  );
  const travertineTexture = useMemo(() => createTravertineTexture(maxAnisotropy, 2), [maxAnisotropy]);
  const shadeLinenTex = useMemo(() => createLinenTexture('#F4EDE1', maxAnisotropy, 3), [maxAnisotropy]);
  const contactShadowTex = useMemo(() => createContactShadowTexture(), []);

  // Lathed minimalist ceramic carafe profile
  const vaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.062, 0),
      new THREE.Vector2(0.092, 0.075),
      new THREE.Vector2(0.078, 0.165),
      new THREE.Vector2(0.036, 0.225),
      new THREE.Vector2(0.042, 0.252),
      new THREE.Vector2(0.032, 0.252),
      new THREE.Vector2(0.028, 0.205),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Tapered olive-tree trunks + secondary forks + delicate tabletop vase twigs
  const { trunkGeometries, twigGeometries, vaseBranchGeos } = useMemo(() => {
    const mainTrunks = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.43, 0.01),
        new THREE.Vector3(-0.05, 0.78, 0.03),
        new THREE.Vector3(-0.13, 1.18, 0.06),
        new THREE.Vector3(-0.19, 1.48, 0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.03, 0.43, -0.02),
        new THREE.Vector3(0.06, 0.84, -0.04),
        new THREE.Vector3(0.14, 1.28, -0.07),
        new THREE.Vector3(0.2, 1.62, -0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.43, -0.01),
        new THREE.Vector3(0.02, 0.74, 0.07),
        new THREE.Vector3(0.06, 1.08, 0.14),
        new THREE.Vector3(0.09, 1.36, 0.19),
      ]),
    ].map((c) => new THREE.TubeGeometry(c, 16, 0.016, 8, false));

    const twigs = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.09, 1.05, 0.04),
        new THREE.Vector3(-0.22, 1.24, -0.04),
        new THREE.Vector3(-0.29, 1.42, -0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.11, 1.14, -0.05),
        new THREE.Vector3(0.24, 1.34, 0.05),
        new THREE.Vector3(0.31, 1.52, 0.1),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.04, 0.98, 0.1),
        new THREE.Vector3(-0.06, 1.18, 0.21),
        new THREE.Vector3(-0.12, 1.34, 0.27),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.14, 1.32, -0.07),
        new THREE.Vector3(0.04, 1.54, -0.16),
        new THREE.Vector3(-0.02, 1.72, -0.2),
      ]),
    ].map((c) => new THREE.TubeGeometry(c, 12, 0.007, 6, false));

    const vaseBranches = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.21, 0),
        new THREE.Vector3(0.02, 0.34, -0.02),
        new THREE.Vector3(0.07, 0.47, -0.04),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.01, 0.21, 0.01),
        new THREE.Vector3(-0.04, 0.33, 0.03),
        new THREE.Vector3(-0.09, 0.43, 0.05),
      ]),
    ].map((c) => new THREE.TubeGeometry(c, 10, 0.0032, 5, false));

    return { trunkGeometries: mainTrunks, twigGeometries: twigs, vaseBranchGeos: vaseBranches };
  }, []);

  const leafBladeGeo = useMemo(() => createOliveLeafBladeGeometry(), []);

  // 88 tapered botanical olive leaves clustered naturally around the branch tips
  const oliveLeafInstances = useMemo(() => {
    const centers: Array<[number, number, number]> = [
      [-0.19, 1.48, 0.09],
      [-0.13, 1.28, 0.06],
      [-0.29, 1.42, -0.09],
      [-0.22, 1.26, -0.03],
      [0.2, 1.62, -0.09],
      [0.14, 1.38, -0.06],
      [0.31, 1.52, 0.1],
      [0.24, 1.36, 0.05],
      [0.09, 1.36, 0.19],
      [0.05, 1.15, 0.14],
      [-0.12, 1.34, 0.27],
      [-0.02, 1.72, -0.2],
      [0.04, 1.54, -0.15],
    ];
    const items: Array<{
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
      color: string;
    }> = [];
    const palette = ['#566A4A', '#697F5D', '#7E9371', '#4D5F42'];

    centers.forEach((c, cIdx) => {
      for (let j = 0; j < 7; j++) {
        const angle = (j / 7) * Math.PI * 2 + cIdx * 0.7;
        const radius = 0.025 + ((j * 17 + cIdx) % 5) * 0.015;
        const dy = ((j % 3) - 1) * 0.048;
        items.push({
          pos: [
            c[0] + Math.cos(angle) * radius,
            c[1] + dy,
            c[2] + Math.sin(angle) * radius,
          ],
          rot: [
            0.35 + ((j * 3) % 5) * 0.12 - 0.3,
            angle,
            ((cIdx + j) % 2 === 0 ? 1 : -1) * 0.32,
          ],
          scale: 0.78 + ((cIdx + j * 3) % 5) * 0.11,
          color: palette[(cIdx + j) % palette.length],
        });
      }
    });
    return items;
  }, []);

  useEffect(() => {
    const mesh = leavesMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    oliveLeafInstances.forEach((leaf, idx) => {
      dummy.position.set(...leaf.pos);
      dummy.rotation.set(...leaf.rot);
      dummy.scale.setScalar(leaf.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, color.set(leaf.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [oliveLeafInstances]);

  useEffect(() => {
    return () => {
      vaseGeo.dispose();
      leafBladeGeo.dispose();
      trunkGeometries.forEach((g) => g.dispose());
      twigGeometries.forEach((g) => g.dispose());
      vaseBranchGeos.forEach((g) => g.dispose());
    };
  }, [vaseGeo, leafBladeGeo, trunkGeometries, twigGeometries, vaseBranchGeos]);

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
  const planterColor = finishes['indoor-plant'] === 'warm-oat' ? '#DDD1BF' : '#EFE9DF';

  return (
    <group name="RoomDecor">
      {/* Subtle Floor Shadow Halo beneath Area Rug */}
      <mesh position={[-0.15, 0.001, -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.62, 3.45]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          opacity={0.26}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Large Editable Area Rug beneath Seating & Coffee Table */}
      <mesh
        position={[-0.15, 0.012, -0.05]}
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
        <boxGeometry args={[4.4, 0.02, 3.25]} />
        <meshStandardMaterial
          map={rugTexture}
          bumpMap={rugBump}
          bumpScale={0.01}
          color={rugColor}
          roughness={0.96}
          metalness={0.0}
        />
      </mesh>

      {/* Architectural Brass & Oatmeal Linen Floor Lamp beside Left Sofa Curve */}
      <group name="LivingFloorLamp" position={[-2.05, 0, -1.28]}>
        <mesh position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.52, 0.52]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            opacity={0.36}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.165, 0.036, 28]} />
          <meshStandardMaterial color="#3A342E" roughness={0.58} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 1.48, 16]} />
          <meshStandardMaterial color="#BFA06B" roughness={0.26} metalness={0.86} />
        </mesh>
        <mesh position={[0, 1.54, 0]} castShadow>
          <cylinderGeometry args={[0.175, 0.22, 0.28, 32, 1, true]} />
          <meshStandardMaterial
            map={shadeLinenTex}
            color="#EFE8DA"
            emissive="#FFE1B0"
            emissiveIntensity={0.22}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <sphereGeometry args={[0.04, 14, 14]} />
          <meshStandardMaterial color="#FFF3DC" emissive="#FFE0A6" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Curated Coffee Table Ensemble (Travertine Tray + Ceramic Vase + Branches + Linen Monographs + Candle) */}
      <group
        ref={ceramicRef}
        position={[-0.15 + tableOffset[0], 0.37, 0.65 + tableOffset[1]]}
        {...makeHandlers('ceramic-decor')}
      >
        {/* Honed Roman Travertine Display Tray */}
        <mesh position={[0.04, 0.008, 0.01]} rotation={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[0.64, 0.016, 0.34]} />
          <meshStandardMaterial
            map={travertineTexture}
            roughness={0.68}
            emissive={getEmissive('ceramic-decor')}
            emissiveIntensity={getEmissiveIntensity('ceramic-decor') * 0.5}
          />
        </mesh>

        {/* Hand-Thrown Ceramic Carafe + Dried Olive Twigs */}
        <group position={[0.23, 0.016, -0.04]}>
          <mesh geometry={vaseGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color={ceramicColor}
              roughness={0.76}
              metalness={0.02}
              emissive={getEmissive('ceramic-decor')}
              emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
            />
          </mesh>
          {vaseBranchGeos.map((geo, idx) => (
            <mesh key={idx} geometry={geo}>
              <meshStandardMaterial color="#675340" roughness={0.88} />
            </mesh>
          ))}
        </group>

        {/* Warm Amber Glass & Brass Candle Cup */}
        <group position={[0.08, 0.016, 0.085]}>
          <mesh position={[0, 0.036, 0]}>
            <cylinderGeometry args={[0.036, 0.032, 0.072, 16]} />
            <meshPhysicalMaterial
              color="#A56936"
              roughness={0.14}
              metalness={0.05}
              transparent
              opacity={0.86}
            />
          </mesh>
          <mesh position={[0, 0.052, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 14]} />
            <meshStandardMaterial color="#F2E6D0" roughness={0.7} />
          </mesh>
        </group>

        {/* Stacked Linen-Bound Monographs with Realistic Cream Page Blocks */}
        <group position={[-0.14, 0.016, 0.03]} rotation={[0, 0.22, 0]}>
          {/* Bottom Monograph Cover + Page Block */}
          <mesh position={[0, 0.016, 0]} receiveShadow>
            <boxGeometry args={[0.29, 0.032, 0.21]} />
            <meshStandardMaterial
              color="#DDD3C4"
              roughness={0.86}
              emissive={getEmissive('ceramic-decor')}
              emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
            />
          </mesh>
          <mesh position={[0.006, 0.016, 0.004]}>
            <boxGeometry args={[0.28, 0.025, 0.204]} />
            <meshStandardMaterial color="#F4EFE4" roughness={0.92} />
          </mesh>

          {/* Top Monograph Cover + Page Block */}
          <group position={[0.012, 0.044, -0.01]} rotation={[0, -0.1, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[0.26, 0.024, 0.19]} />
              <meshStandardMaterial
                color="#2E2722"
                roughness={0.78}
                emissive={getEmissive('ceramic-decor')}
                emissiveIntensity={getEmissiveIntensity('ceramic-decor')}
              />
            </mesh>
            <mesh position={[0.005, 0, 0.004]}>
              <boxGeometry args={[0.252, 0.018, 0.184]} />
              <meshStandardMaterial color="#F2ECE0" roughness={0.92} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Indoor Sculptural Olive Tree in Honed Stone Planter */}
      <group ref={plantRef} position={[2.35, 0, -2.05]} {...makeHandlers('indoor-plant')}>
        {/* Planter Ground Contact Shadow */}
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 0.72]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>

        {/* Stoneware Planter Base & Flared Body */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.245, 0.185, 0.44, 30]} />
          <meshStandardMaterial
            color={planterColor}
            bumpMap={plasterBump}
            bumpScale={0.004}
            roughness={0.72}
            emissive={getEmissive('indoor-plant')}
            emissiveIntensity={getEmissiveIntensity('indoor-plant')}
          />
        </mesh>
        {/* Planter Rim Lip */}
        <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.232, 0.016, 12, 30]} />
          <meshStandardMaterial color={planterColor} roughness={0.7} />
        </mesh>
        {/* Dark Soil & Decorative River Pebbles */}
        <mesh position={[0, 0.425, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 24]} />
          <meshStandardMaterial color="#3A2E23" roughness={0.95} />
        </mesh>

        {/* Woody Trunks & Fine Branch Forks */}
        {trunkGeometries.map((geo, idx) => (
          <mesh key={`trunk-${idx}`} geometry={geo} castShadow>
            <meshStandardMaterial color="#5A4737" roughness={0.88} />
          </mesh>
        ))}
        {twigGeometries.map((geo, idx) => (
          <mesh key={`twig-${idx}`} geometry={geo} castShadow>
            <meshStandardMaterial color="#645140" roughness={0.86} />
          </mesh>
        ))}

        {/* Instanced Tapered Botanical Olive Leaves */}
        <instancedMesh
          ref={leavesMeshRef}
          args={[leafBladeGeo, undefined, oliveLeafInstances.length]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            roughness={0.68}
            metalness={0.0}
            side={THREE.DoubleSide}
            emissive={getEmissive('indoor-plant')}
            emissiveIntensity={getEmissiveIntensity('indoor-plant') * 0.45}
          />
        </instancedMesh>
      </group>

      {/* Museum-Framed Wabi-Sabi Bas-Relief Wall Art on Back Wall */}
      <group ref={artRef} position={[-0.2, 2.05, -2.722]} {...makeHandlers('wall-art')}>
        {/* Walnut Outer Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.56, 1.14, 0.05]} />
          <meshStandardMaterial
            map={walnutTexture}
            roughness={0.42}
            emissive={getEmissive('wall-art')}
            emissiveIntensity={getEmissiveIntensity('wall-art')}
          />
        </mesh>
        {/* Recessed Warm Archival Linen Mat Board */}
        <mesh position={[0, 0, 0.021]} receiveShadow>
          <boxGeometry args={[1.48, 1.06, 0.01]} />
          <meshStandardMaterial color="#EDE6DA" roughness={0.9} />
        </mesh>
        {/* Textured Plaster Bas-Relief Artwork */}
        <mesh position={[0, 0, 0.027]} receiveShadow>
          <planeGeometry args={[1.32, 0.92]} />
          <meshStandardMaterial
            map={artTexture}
            bumpMap={plasterBump}
            bumpScale={0.005}
            roughness={0.88}
            emissive={getEmissive('wall-art')}
            emissiveIntensity={getEmissiveIntensity('wall-art')}
          />
        </mesh>
      </group>
    </group>
  );
});
