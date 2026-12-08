import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { createWalnutTexture } from '../../three/proceduralTextures';
import type { FurnitureModelProps } from './types';
import { useFurnitureMotion } from './useFurnitureMotion';

function createRoundedStadiumShape(halfW: number, halfD: number, cornerR: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-halfW + cornerR, -halfD);
  shape.lineTo(halfW - cornerR, -halfD);
  shape.quadraticCurveTo(halfW, -halfD, halfW, -halfD + cornerR);
  shape.lineTo(halfW, halfD - cornerR);
  shape.quadraticCurveTo(halfW, halfD, halfW - cornerR, halfD);
  shape.lineTo(-halfW + cornerR, halfD);
  shape.quadraticCurveTo(-halfW, halfD, -halfW, halfD - cornerR);
  shape.lineTo(-halfW, -halfD + cornerR);
  shape.quadraticCurveTo(-halfW, -halfD, -halfW + cornerR, -halfD);
  return shape;
}

export function CoffeeTable({
  productId,
  position = [-0.15, 0, 0.65],
  rotation = [0, 0, 0],
  finishId,
  isSelected,
  isHovered,
  onSelect,
  onHoverChange,
}: FurnitureModelProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  useFurnitureMotion(groupRef, finishId, { delay: 0.14, initialRotY: -0.05, baseY: position[1] });
  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const walnutTone = useMemo(() => {
    if (finishId === 'natural-walnut') {
      return { base: '#7B583D', grain: 'rgba(54, 35, 20, ' };
    }
    return { base: '#4C3628', grain: 'rgba(26, 16, 10, ' };
  }, [finishId]);

  const walnutTexture = useMemo(
    () => createWalnutTexture(maxAnisotropy, walnutTone.base, walnutTone.grain),
    [maxAnisotropy, walnutTone]
  );

  const tabletopGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(createRoundedStadiumShape(0.72, 0.42, 0.28), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 28,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      walnutTexture.dispose();
    };
  }, [walnutTexture]);

  useEffect(() => {
    return () => {
      tabletopGeo.dispose();
    };
  }, [tabletopGeo]);

  const emissiveHex = isSelected ? '#173A4A' : isHovered ? '#102A36' : '#000000';
  const emissiveIntensity = isSelected ? 0.3 : isHovered ? 0.18 : 0;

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

  return (
    <group
      ref={groupRef}
      name="MonolithCoffeeTable"
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Twin Sculptural Cylindrical Walnut Pedestal Legs + Brass Shadow Collars */}
      {[-0.4, 0.4].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 0.145, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.29, 28]} />
            <meshStandardMaterial
              map={walnutTexture}
              roughness={0.4}
              metalness={0.05}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
          <mesh position={[0, 0.295, 0]}>
            <cylinderGeometry args={[0.174, 0.174, 0.018, 28]} />
            <meshStandardMaterial color="#C8A971" roughness={0.24} metalness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Rounded Solid Walnut Tabletop (top surface sits at y = 0.37) */}
      <mesh geometry={tabletopGeo} position={[0, 0.3, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={walnutTexture}
          roughness={0.36}
          metalness={0.04}
          emissive={emissiveHex}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    </group>
  );
}
