import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { createBoucleTexture, createWalnutTexture } from '../../three/proceduralTextures';
import type { FurnitureModelProps } from './types';
import { useFurnitureMotion } from './useFurnitureMotion';

function createRoundedRectShape(width: number, depth: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -depth / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function CurvedSofa({
  productId,
  position = [-0.2, 0, -1.1],
  rotation = [0, 0, 0],
  finishId,
  isSelected,
  isHovered,
  onSelect,
  onHoverChange,
}: FurnitureModelProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  useFurnitureMotion(groupRef, finishId, { delay: 0.06, initialRotY: 0.06, baseY: position[1] });
  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const fabricColors = useMemo(() => {
    if (finishId === 'warm-oat') {
      return { base: '#DFD2BF', accent: '#C8B8A2' };
    }
    if (finishId === 'charcoal-linen') {
      return { base: '#43403C', accent: '#312E2A' };
    }
    return { base: '#F4EFE6', accent: '#E2D8C8' };
  }, [finishId]);

  const boucleTexture = useMemo(
    () => createBoucleTexture(fabricColors.base, fabricColors.accent, maxAnisotropy, 5),
    [fabricColors, maxAnisotropy]
  );

  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy),
    [maxAnisotropy]
  );

  useEffect(() => {
    return () => {
      boucleTexture.dispose();
    };
  }, [boucleTexture]);

  useEffect(() => {
    return () => {
      walnutTexture.dispose();
    };
  }, [walnutTexture]);

  // Geometries for thick upholstered cushions, curved frame, and padded armrests
  const { seatGeo, backGeo, armGeo, baseGeo } = useMemo(() => {
    const sGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.84, 0.86, 0.14), {
      depth: 0.17,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    sGeo.rotateX(-Math.PI / 2);

    const bGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.82, 0.22, 0.08), {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.038,
      bevelSize: 0.03,
      bevelSegments: 4,
    });
    bGeo.rotateX(-Math.PI / 2);

    const aGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.24, 0.96, 0.11), {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    aGeo.rotateX(-Math.PI / 2);

    const bsGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.74, 0.96, 0.18), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    bsGeo.rotateX(-Math.PI / 2);

    return { seatGeo: sGeo, backGeo: bGeo, armGeo: aGeo, baseGeo: bsGeo };
  }, []);

  useEffect(() => {
    return () => {
      seatGeo.dispose();
      backGeo.dispose();
      armGeo.dispose();
      baseGeo.dispose();
    };
  }, [seatGeo, backGeo, armGeo, baseGeo]);

  const emissiveHex = isSelected ? '#173A4A' : isHovered ? '#102A36' : '#000000';
  const emissiveIntensity = isSelected ? 0.28 : isHovered ? 0.18 : 0;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(productId);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHoverChange(productId);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'default';
    onHoverChange(null);
  };

  // Three curved seating modules arranged along a subtle sweeping arc
  const seatModules: Array<{ x: number; z: number; rotY: number }> = [
    { x: -0.88, z: 0.06, rotY: 0.14 },
    { x: 0, z: -0.02, rotY: 0 },
    { x: 0.88, z: 0.06, rotY: -0.14 },
  ];

  // Four tapered walnut legs
  const legOffsets: Array<[number, number]> = [
    [-1.18, -0.34],
    [1.18, -0.34],
    [-1.16, 0.42],
    [1.16, 0.42],
  ];

  return (
    <group
      ref={groupRef}
      name="LuneCurvedSofa"
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Four Turned Walnut Legs + Brass Ferrules */}
      {legOffsets.map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.028, 0.018, 0.16, 18]} />
            <meshStandardMaterial map={walnutTexture} roughness={0.42} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.012, 0]}>
            <cylinderGeometry args={[0.019, 0.017, 0.024, 18]} />
            <meshStandardMaterial color="#C6A66D" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Upholstered Base Deck */}
      <mesh geometry={baseGeo} position={[0, 0.15, 0.02]} castShadow receiveShadow>
        <meshStandardMaterial
          map={boucleTexture}
          roughness={0.92}
          metalness={0.0}
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Three Thick Seat Cushions + Three Separate Back Cushions arranged along curved arc */}
      {seatModules.map((mod, idx) => (
        <group key={idx} position={[mod.x, 0, mod.z]} rotation={[0, mod.rotY, 0]}>
          {/* Thick Upholstered Seat Cushion */}
          <mesh geometry={seatGeo} position={[0, 0.28, 0.06]} castShadow receiveShadow>
            <meshStandardMaterial
              map={boucleTexture}
              roughness={0.93}
              metalness={0.0}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>

          {/* Separate Contoured Back Cushion */}
          <mesh
            geometry={backGeo}
            position={[0, 0.42, -0.34]}
            rotation={[-0.14, 0, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={boucleTexture}
              roughness={0.93}
              metalness={0.0}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
        </group>
      ))}

      {/* Left & Right Padded Wrap-Around Armrests */}
      <mesh
        geometry={armGeo}
        position={[-1.32, 0.26, 0.08]}
        rotation={[0, 0.16, 0.06]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={boucleTexture}
          roughness={0.93}
          metalness={0.0}
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh
        geometry={armGeo}
        position={[1.32, 0.26, 0.08]}
        rotation={[0, -0.16, -0.06]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={boucleTexture}
          roughness={0.93}
          metalness={0.0}
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    </group>
  );
}
