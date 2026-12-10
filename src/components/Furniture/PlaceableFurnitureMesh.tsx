import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { createBoucleTexture, createWalnutTexture } from '../../three/proceduralTextures';
import {
  PLACEABLE_FURNITURE_CATALOG,
  type PlacedFurnitureItem,
} from '../../data/showroomCatalog';
import { useFurnitureMotion } from './useFurnitureMotion';
import { WallArtifactMesh } from './WallArtifactMesh';

interface PlaceableFurnitureMeshProps {
  item: PlacedFurnitureItem;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (instanceId: string) => void;
  onHoverChange: (instanceId: string | null) => void;
}

export const PlaceableFurnitureMesh = memo(function PlaceableFurnitureMesh({
  item,
  isSelected,
  isHovered,
  onSelect,
  onHoverChange,
}: PlaceableFurnitureMeshProps) {
  const spec = PLACEABLE_FURNITURE_CATALOG.find((s) => s.key === item.catalogKey);
  const isWall = spec?.placement === 'wall';

  const innerRef = useRef<THREE.Group | null>(null);
  useFurnitureMotion(innerRef, item.finishId, {
    delay: 0.02,
    initialRotY: isWall ? 0 : 0.08,
    baseY: 0,
  });

  const { gl } = useThree();
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const fabricColors = useMemo(() => {
    if (item.finishId === 'warm-oat') return { base: '#D8CCBA', accent: '#BFAEA0' };
    if (item.finishId === 'charcoal-linen') return { base: '#403C38', accent: '#2E2B27' };
    return { base: '#E6DDD0', accent: '#CFC2AE' };
  }, [item.finishId]);

  const walnutTone = useMemo(() => {
    if (item.finishId === 'natural-walnut') {
      return { base: '#7B583D', grain: 'rgba(54, 35, 20, ' };
    }
    return { base: '#4C3628', grain: 'rgba(26, 16, 10, ' };
  }, [item.finishId]);

  const boucleTex = useMemo(
    () => createBoucleTexture(fabricColors.base, fabricColors.accent, maxAnisotropy, 4),
    [fabricColors, maxAnisotropy]
  );

  const walnutTex = useMemo(
    () => createWalnutTexture(maxAnisotropy, walnutTone.base, walnutTone.grain),
    [maxAnisotropy, walnutTone]
  );

  // Curved barrel backrest for Lounge Armchair
  const chairBackGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.4, Math.PI * 0.06, Math.PI * 0.94, false);
    shape.absarc(0, 0, 0.29, Math.PI * 0.94, Math.PI * 0.06, true);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 24,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      chairBackGeo.dispose();
    };
  }, [chairBackGeo]);

  const emissive = isSelected ? '#173A4A' : isHovered ? '#102A36' : '#000000';
  const emissiveIntensity = isSelected ? 0.3 : isHovered ? 0.16 : 0;

  const handlers = {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (e.delta > 5) return;
      e.stopPropagation();
      onSelect(item.instanceId);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverChange(item.instanceId);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'default';
      onHoverChange(null);
    },
  };

  // Wall-mounted coordinates: flush cleanly in front of Back Wall (z = -2.73) or Left Wall (x = -3.532 / -3.47 over slats)
  let posX = item.x;
  let posY = 0;
  let posZ = item.z;
  let rotY = item.rotY;

  if (isWall) {
    posY = item.y ?? 2.02;
    if (item.wallSide === 'left') {
      const overSlats = item.z >= -2.02 && item.z <= 0.62;
      posX = overSlats ? -3.47 : -3.532;
      posZ = item.z;
      rotY = Math.PI / 2;
    } else {
      posX = item.x;
      posZ = -2.73;
      rotY = 0;
    }
  }

  return (
    <group position={[posX, posY, posZ]} rotation={[0, rotY, 0]} {...handlers}>
      <group ref={innerRef}>
        {isWall && (
          <WallArtifactMesh
            item={item}
            walnutTex={walnutTex}
            boucleTex={boucleTex}
            maxAnisotropy={maxAnisotropy}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        )}

        {item.catalogKey === 'lounge-chair' && (
          <group name="PlaceableLoungeChair">
            {/* Four Turned Walnut Legs */}
            {[
              [-0.27, 0.14, 0.24],
              [0.27, 0.14, 0.24],
              [-0.27, 0.14, -0.24],
              [0.27, 0.14, -0.24],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos as [number, number, number]} castShadow receiveShadow>
                <cylinderGeometry args={[0.026, 0.018, 0.28, 16]} />
                <meshStandardMaterial
                  map={walnutTex}
                  roughness={0.42}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
            ))}

            {/* Seat Cushion */}
            <mesh position={[0, 0.32, 0.02]} castShadow receiveShadow>
              <cylinderGeometry args={[0.37, 0.36, 0.14, 28]} />
              <meshStandardMaterial
                map={boucleTex}
                roughness={0.94}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>

            {/* Curved Wrap-Around Backrest */}
            <mesh geometry={chairBackGeo} position={[0, 0.32, -0.02]} castShadow receiveShadow>
              <meshStandardMaterial
                map={boucleTex}
                roughness={0.94}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        )}

        {item.catalogKey === 'side-table' && (
          <group name="PlaceableSideTable">
            <mesh position={[0, 0.23, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.17, 0.21, 0.46, 28]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.44}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
            <mesh position={[0, 0.465, 0]}>
              <cylinderGeometry args={[0.175, 0.175, 0.014, 28]} />
              <meshStandardMaterial color="#B9975B" roughness={0.28} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0.488, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.23, 0.22, 0.032, 32]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.36}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        )}

        {item.catalogKey === 'floor-lamp' && (
          <group name="PlaceableFloorLamp">
            {/* Heavy Stone/Walnut Plinth Base */}
            <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.2, 0.22, 0.05, 28]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.45}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
            {/* Slender Brass Column */}
            <mesh position={[0, 0.78, 0]} castShadow>
              <cylinderGeometry args={[0.016, 0.018, 1.5, 16]} />
              <meshStandardMaterial
                color="#B89659"
                roughness={0.26}
                metalness={0.82}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
            {/* Warm Opal Linen Shade */}
            <mesh position={[0, 1.56, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.22, 0.34, 28]} />
              <meshStandardMaterial
                color="#EFE8DA"
                emissive="#FFDAA6"
                emissiveIntensity={0.42}
                roughness={0.68}
              />
            </mesh>
            <pointLight position={[0, 1.5, 0]} intensity={0.75} distance={4.5} decay={2} color="#FFE0B5" />
          </group>
        )}

        {item.catalogKey === 'credenza' && (
          <group name="PlaceableCredenza">
            {/* Recessed Walnut Legs */}
            {[
              [-0.76, 0.1, 0.16],
              [0.76, 0.1, 0.16],
              [-0.76, 0.1, -0.16],
              [0.76, 0.1, -0.16],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos as [number, number, number]} castShadow receiveShadow>
                <cylinderGeometry args={[0.022, 0.018, 0.2, 14]} />
                <meshStandardMaterial color="#231D18" roughness={0.55} />
              </mesh>
            ))}

            {/* Main Walnut Cabinet Body */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.76, 0.48, 0.44]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.42}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>

            {/* Architectural Fluted Front Door Reveals */}
            {[-0.58, -0.2, 0.2, 0.58].map((rx, idx) => (
              <mesh key={idx} position={[rx, 0.44, 0.224]} castShadow>
                <boxGeometry args={[0.34, 0.42, 0.012]} />
                <meshStandardMaterial
                  map={walnutTex}
                  roughness={0.38}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
            ))}

            {/* Thin Brass Top Inlay */}
            <mesh position={[0, 0.685, 0]}>
              <boxGeometry args={[1.72, 0.01, 0.4]} />
              <meshStandardMaterial color="#B89659" roughness={0.3} metalness={0.78} />
            </mesh>
          </group>
        )}

        {item.catalogKey === 'ottoman' && (
          <group name="PlaceableOttoman">
            {/* Recessed Walnut Base Ring */}
            <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.33, 0.34, 0.08, 32]} />
              <meshStandardMaterial
                map={walnutTex}
                roughness={0.44}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
            {/* Upholstered Rounded Pouf Cushion */}
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.37, 0.38, 0.28, 32]} />
              <meshStandardMaterial
                map={boucleTex}
                roughness={0.94}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
});
