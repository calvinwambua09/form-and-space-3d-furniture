import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import {
  createBoucleTexture,
  createBumpTexture,
  createContactShadowTexture,
  createLinenTexture,
  createWalnutTexture,
} from '../../three/proceduralTextures';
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

export const CurvedSofa = memo(function CurvedSofa({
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
      return { base: '#D8CCBA', accent: '#BFAEA0' };
    }
    if (finishId === 'charcoal-linen') {
      return { base: '#403C38', accent: '#2E2B27' };
    }
    return { base: '#E6DDD0', accent: '#CFC2AE' };
  }, [finishId]);

  const boucleTexture = useMemo(
    () => createBoucleTexture(fabricColors.base, fabricColors.accent, maxAnisotropy, 5),
    [fabricColors, maxAnisotropy]
  );
  const boucleBump = useMemo(() => createBumpTexture('boucle', maxAnisotropy, 5), [maxAnisotropy]);
  const woodBump = useMemo(() => createBumpTexture('wood', maxAnisotropy, 2), [maxAnisotropy]);
  const throwLinenTex = useMemo(
    () => createLinenTexture('#DDD1C0', maxAnisotropy, 4),
    [maxAnisotropy]
  );
  const clayPillowTex = useMemo(
    () => createLinenTexture('#C3AD95', maxAnisotropy, 4),
    [maxAnisotropy]
  );
  const umberPillowTex = useMemo(
    () => createLinenTexture('#645142', maxAnisotropy, 4),
    [maxAnisotropy]
  );
  const contactShadowTex = useMemo(() => createContactShadowTexture(), []);

  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy),
    [maxAnisotropy]
  );

  // Geometries for thick upholstered cushions, curved frame, armrests, throw pillows & folded blanket
  const { seatGeo, backGeo, armGeo, baseGeo, squarePillowGeo, lumbarPillowGeo, throwBlanketGeo } =
    useMemo(() => {
      const sGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.84, 0.86, 0.14), {
        depth: 0.17,
        bevelEnabled: true,
        bevelThickness: 0.042,
        bevelSize: 0.036,
        bevelSegments: 4,
        curveSegments: 14,
      });
      sGeo.rotateX(-Math.PI / 2);

      const bGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.82, 0.22, 0.08), {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.032,
        bevelSegments: 4,
        curveSegments: 14,
      });
      bGeo.rotateX(-Math.PI / 2);

      const aGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.24, 0.96, 0.11), {
        depth: 0.44,
        bevelEnabled: true,
        bevelThickness: 0.046,
        bevelSize: 0.04,
        bevelSegments: 4,
        curveSegments: 14,
      });
      aGeo.rotateX(-Math.PI / 2);

      const bsGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.74, 0.96, 0.18), {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 3,
        curveSegments: 12,
      });
      bsGeo.rotateX(-Math.PI / 2);

      const sqPillow = new THREE.ExtrudeGeometry(createRoundedRectShape(0.38, 0.11, 0.045), {
        depth: 0.36,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 3,
        curveSegments: 10,
      });
      sqPillow.rotateX(-Math.PI / 2);
      sqPillow.center();

      const lmPillow = new THREE.ExtrudeGeometry(createRoundedRectShape(0.46, 0.095, 0.04), {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 3,
        curveSegments: 10,
      });
      lmPillow.rotateX(-Math.PI / 2);
      lmPillow.center();

      // Softly draped throw fold geometry
      const throwShape = new THREE.Shape();
      throwShape.moveTo(-0.22, -0.02);
      throwShape.quadraticCurveTo(0.0, 0.03, 0.22, -0.01);
      throwShape.quadraticCurveTo(0.31, -0.04, 0.34, -0.26);
      throwShape.lineTo(0.29, -0.26);
      throwShape.quadraticCurveTo(0.26, -0.07, 0.19, -0.04);
      throwShape.quadraticCurveTo(0.0, 0.0, -0.22, -0.05);
      throwShape.closePath();
      const tbGeo = new THREE.ExtrudeGeometry(throwShape, {
        depth: 0.56,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 3,
        curveSegments: 10,
      });
      tbGeo.center();

      return {
        seatGeo: sGeo,
        backGeo: bGeo,
        armGeo: aGeo,
        baseGeo: bsGeo,
        squarePillowGeo: sqPillow,
        lumbarPillowGeo: lmPillow,
        throwBlanketGeo: tbGeo,
      };
    }, []);

  useEffect(() => {
    return () => {
      seatGeo.dispose();
      backGeo.dispose();
      armGeo.dispose();
      baseGeo.dispose();
      squarePillowGeo.dispose();
      lumbarPillowGeo.dispose();
      throwBlanketGeo.dispose();
    };
  }, [seatGeo, backGeo, armGeo, baseGeo, squarePillowGeo, lumbarPillowGeo, throwBlanketGeo]);

  const emissiveHex = isSelected ? '#173A4A' : isHovered ? '#102A36' : '#000000';
  const emissiveIntensity = isSelected ? 0.28 : isHovered ? 0.18 : 0;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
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
      {/* Soft Ground Contact Shadow beneath Sofa Footprint */}
      <mesh position={[0, 0.024, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.15, 1.38]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          opacity={0.38}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Four Turned Walnut Legs + Brass Ferrules */}
      {legOffsets.map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.028, 0.018, 0.14, 18]} />
            <meshStandardMaterial
              map={walnutTexture}
              bumpMap={woodBump}
              bumpScale={0.004}
              roughness={0.42}
              metalness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.032, 0]}>
            <cylinderGeometry args={[0.019, 0.017, 0.02, 18]} />
            <meshStandardMaterial color="#C6A66D" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Upholstered Base Deck */}
      <mesh geometry={baseGeo} position={[0, 0.15, 0.02]} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={boucleTexture}
          bumpMap={boucleBump}
          bumpScale={0.008}
          roughness={0.93}
          metalness={0.0}
          sheen={0.35}
          sheenRoughness={0.85}
          sheenColor="#F6F0E6"
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Three Thick Seat Cushions + Three Separate Back Cushions arranged along curved arc */}
      {seatModules.map((mod, idx) => (
        <group key={idx} position={[mod.x, 0, mod.z]} rotation={[0, mod.rotY, 0]}>
          {/* Thick Upholstered Seat Cushion */}
          <mesh geometry={seatGeo} position={[0, 0.28, 0.06]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={boucleTexture}
              bumpMap={boucleBump}
              bumpScale={0.009}
              roughness={0.94}
              metalness={0.0}
              sheen={0.38}
              sheenRoughness={0.84}
              sheenColor="#F6F0E6"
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
            <meshPhysicalMaterial
              map={boucleTexture}
              bumpMap={boucleBump}
              bumpScale={0.009}
              roughness={0.94}
              metalness={0.0}
              sheen={0.38}
              sheenRoughness={0.84}
              sheenColor="#F6F0E6"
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
        <meshPhysicalMaterial
          map={boucleTexture}
          bumpMap={boucleBump}
          bumpScale={0.009}
          roughness={0.94}
          metalness={0.0}
          sheen={0.38}
          sheenRoughness={0.84}
          sheenColor="#F6F0E6"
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
        <meshPhysicalMaterial
          map={boucleTexture}
          bumpMap={boucleBump}
          bumpScale={0.009}
          roughness={0.94}
          metalness={0.0}
          sheen={0.38}
          sheenRoughness={0.84}
          sheenColor="#F6F0E6"
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Tailored Accent Throw Pillows for Lived-In Residential Depth */}
      <group name="SofaThrowPillows">
        {/* Left Corner Layered Pillows */}
        <mesh
          geometry={squarePillowGeo}
          position={[-0.96, 0.65, -0.11]}
          rotation={[-0.24, 0.42, -0.08]}
          receiveShadow
        >
          <meshStandardMaterial
            map={clayPillowTex}
            bumpMap={boucleBump}
            bumpScale={0.005}
            roughness={0.92}
            emissive={emissiveHex}
            emissiveIntensity={emissiveIntensity * 0.6}
          />
        </mesh>
        <mesh
          geometry={lumbarPillowGeo}
          position={[-0.84, 0.59, 0.04]}
          rotation={[-0.32, 0.52, -0.06]}
          receiveShadow
        >
          <meshStandardMaterial
            map={throwLinenTex}
            bumpMap={boucleBump}
            bumpScale={0.005}
            roughness={0.9}
            emissive={emissiveHex}
            emissiveIntensity={emissiveIntensity * 0.6}
          />
        </mesh>

        {/* Right Corner Layered Pillows */}
        <mesh
          geometry={squarePillowGeo}
          position={[0.96, 0.65, -0.11]}
          rotation={[-0.22, -0.44, 0.09]}
          receiveShadow
        >
          <meshStandardMaterial
            map={umberPillowTex}
            bumpMap={boucleBump}
            bumpScale={0.005}
            roughness={0.92}
            emissive={emissiveHex}
            emissiveIntensity={emissiveIntensity * 0.6}
          />
        </mesh>
        <mesh
          geometry={lumbarPillowGeo}
          position={[0.82, 0.59, 0.04]}
          rotation={[-0.3, -0.48, 0.07]}
          receiveShadow
        >
          <meshStandardMaterial
            map={clayPillowTex}
            bumpMap={boucleBump}
            bumpScale={0.005}
            roughness={0.9}
            emissive={emissiveHex}
            emissiveIntensity={emissiveIntensity * 0.6}
          />
        </mesh>
      </group>

      {/* Soft Cashmere Knit Throw Draped over Right Seat & Armrest */}
      <mesh
        geometry={throwBlanketGeo}
        position={[1.18, 0.63, 0.16]}
        rotation={[0.04, -0.22, -0.12]}
        receiveShadow
      >
        <meshStandardMaterial
          map={throwLinenTex}
          bumpMap={boucleBump}
          bumpScale={0.007}
          color="#DCD0BF"
          roughness={0.95}
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity * 0.5}
        />
      </mesh>
    </group>
  );
});
