import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createBumpTexture,
  createCeramicPlateTexture,
  createTapestryTexture,
  createTravertineTexture,
  createWallArtTexture,
} from '../../three/proceduralTextures';
import type { PlacedFurnitureItem } from '../../data/showroomCatalog';

interface WallArtifactMeshProps {
  item: PlacedFurnitureItem;
  walnutTex: THREE.Texture;
  boucleTex: THREE.Texture;
  maxAnisotropy: number;
  emissive: string;
  emissiveIntensity: number;
}

export const WallArtifactMesh = memo(function WallArtifactMesh({
  item,
  walnutTex,
  boucleTex,
  maxAnisotropy,
  emissive,
  emissiveIntensity,
}: WallArtifactMeshProps) {
  const frameColor = item.finishId === 'charcoal-linen' ? '#2A2624' : '#FFFFFF';
  const useWalnutMap = item.finishId !== 'charcoal-linen';

  const plasterBump = useMemo(() => createBumpTexture('plaster', maxAnisotropy, 2), [maxAnisotropy]);
  const travertineTex = useMemo(() => createTravertineTexture(maxAnisotropy, 1), [maxAnisotropy]);

  const artStyle =
    item.artStyleId ??
    (item.catalogKey === 'wall-triptych' ? 'travertine-arch' : 'terracotta-sun');

  const artTex = useMemo(
    () => createWallArtTexture(maxAnisotropy, artStyle),
    [maxAnisotropy, artStyle]
  );

  const plateTerracotta = useMemo(
    () => createCeramicPlateTexture('terracotta', maxAnisotropy),
    [maxAnisotropy]
  );
  const plateLimestone = useMemo(
    () => createCeramicPlateTexture('limestone', maxAnisotropy),
    [maxAnisotropy]
  );
  const plateCharcoal = useMemo(
    () => createCeramicPlateTexture('charcoal', maxAnisotropy),
    [maxAnisotropy]
  );

  const tapestryHex =
    item.finishId === 'charcoal-linen'
      ? '#4A4642'
      : item.finishId === 'warm-oat'
        ? '#DED1BE'
        : '#F2ECE1';

  const tapestryTex = useMemo(
    () => createTapestryTexture(tapestryHex, maxAnisotropy),
    [tapestryHex, maxAnisotropy]
  );

  // Lathed shallow concave ceramic bowl profile for Tivoli Wall Plates
  const plateGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.09, 0.004),
      new THREE.Vector2(0.16, 0.016),
      new THREE.Vector2(0.21, 0.038),
      new THREE.Vector2(0.22, 0.044),
      new THREE.Vector2(0.205, 0.046),
      new THREE.Vector2(0.15, 0.022),
      new THREE.Vector2(0.08, 0.009),
      new THREE.Vector2(0, 0.006),
    ];
    const geo = new THREE.LatheGeometry(pts, 28);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  // Arched mirror frame & glass extruded shapes
  const { mirrorFrameGeo, mirrorGlassGeo } = useMemo(() => {
    const outer = new THREE.Shape();
    const w = 0.41;
    const hBottom = -0.72;
    const archCenterY = 0.31;
    outer.moveTo(-w, hBottom);
    outer.lineTo(w, hBottom);
    outer.lineTo(w, archCenterY);
    outer.absarc(0, archCenterY, w, 0, Math.PI, false);
    outer.closePath();

    const hole = new THREE.Path();
    const iw = 0.36;
    const ihBottom = -0.67;
    hole.moveTo(-iw, ihBottom);
    hole.lineTo(iw, ihBottom);
    hole.lineTo(iw, archCenterY);
    hole.absarc(0, archCenterY, iw, 0, Math.PI, false);
    hole.closePath();
    outer.holes.push(hole);

    const frame = new THREE.ExtrudeGeometry(outer, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 24,
    });

    const glassShape = new THREE.Shape();
    glassShape.moveTo(-iw, ihBottom);
    glassShape.lineTo(iw, ihBottom);
    glassShape.lineTo(iw, archCenterY);
    glassShape.absarc(0, archCenterY, iw, 0, Math.PI, false);
    glassShape.closePath();

    const glass = new THREE.ShapeGeometry(glassShape, 24);
    return { mirrorFrameGeo: frame, mirrorGlassGeo: glass };
  }, []);

  // Instanced radiating brass rays for Solis Wall Sculpture
  const spokeGeo = useMemo(() => new THREE.CylinderGeometry(0.006, 0.009, 0.34, 8), []);
  const spokesRef = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    const mesh = spokesRef.current;
    if (!mesh || item.catalogKey !== 'brass-sunburst') return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const dist = i % 2 === 0 ? 0.28 : 0.25;
      const scaleLen = i % 2 === 0 ? 1.0 : 0.72;
      dummy.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 0.026);
      dummy.rotation.set(0, 0, angle - Math.PI / 2);
      dummy.scale.set(1, scaleLen, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [item.catalogKey]);

  useEffect(() => {
    return () => {
      plateGeo.dispose();
      mirrorFrameGeo.dispose();
      mirrorGlassGeo.dispose();
      spokeGeo.dispose();
    };
  }, [plateGeo, mirrorFrameGeo, mirrorGlassGeo, spokeGeo]);

  if (item.catalogKey === 'wall-triptych') {
    const panelX = [-0.54, 0, 0.54];
    return (
      <group name="PlaceableWallTriptych">
        {panelX.map((px, idx) => (
          <group key={idx} position={[px, 0, 0.024]}>
            {/* Outer Timber Frame */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.48, 0.82, 0.044]} />
              <meshStandardMaterial
                map={useWalnutMap ? walnutTex : null}
                color={frameColor}
                roughness={0.44}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
            {/* Warm Linen Mat Reveal */}
            <mesh position={[0, 0, 0.018]} receiveShadow>
              <boxGeometry args={[0.43, 0.77, 0.012]} />
              <meshStandardMaterial color="#EEE7DA" roughness={0.9} />
            </mesh>
            {/* Recessed Relief Artwork */}
            <mesh position={[0, 0, 0.025]} receiveShadow>
              <planeGeometry args={[0.37, 0.69]} />
              <meshStandardMaterial
                map={artTex}
                bumpMap={plasterBump}
                bumpScale={0.006}
                roughness={0.86}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity * 0.75}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (item.catalogKey === 'brass-sunburst') {
    return (
      <group name="PlaceableBrassSunburst">
        {/* Matte Shadow Backing Disc */}
        <mesh position={[0, 0, 0.012]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.024, 28]} />
          <meshStandardMaterial color="#26211E" roughness={0.65} />
        </mesh>
        {/* Inner & Outer Brushed Brass Rings */}
        <mesh position={[0, 0, 0.034]}>
          <torusGeometry args={[0.44, 0.012, 12, 48]} />
          <meshStandardMaterial
            color="#C9A86A"
            roughness={0.26}
            metalness={0.9}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <torusGeometry args={[0.25, 0.009, 10, 40]} />
          <meshStandardMaterial
            color="#D4B577"
            roughness={0.22}
            metalness={0.92}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        {/* Instanced Radiating Brass Rays */}
        <instancedMesh ref={spokesRef} args={[spokeGeo, undefined, 16]} castShadow>
          <meshStandardMaterial
            color="#C4A05E"
            roughness={0.24}
            metalness={0.9}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </instancedMesh>
        {/* Honed Travertine / Timber Center Cabochon */}
        <mesh position={[0, 0, 0.036]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.135, 0.145, 0.03, 28]} />
          <meshStandardMaterial
            map={item.finishId === 'cream-boucle' ? travertineTex : walnutTex}
            roughness={item.finishId === 'cream-boucle' ? 0.62 : 0.4}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      </group>
    );
  }

  if (item.catalogKey === 'ceramic-wall-plates') {
    const plates: Array<{
      pos: [number, number, number];
      scale: number;
      tex: THREE.Texture;
    }> = [
      { pos: [-0.3, 0.08, 0.02], scale: 1.12, tex: plateLimestone },
      { pos: [0.16, 0.18, 0.02], scale: 0.88, tex: plateTerracotta },
      { pos: [0.22, -0.18, 0.02], scale: 0.96, tex: plateCharcoal },
    ];
    return (
      <group name="PlaceableCeramicWallPlates">
        {plates.map((plate, idx) => (
          <group key={idx} position={plate.pos} scale={plate.scale}>
            {/* Concealed Brass Wall Standoff */}
            <mesh position={[0, 0, -0.008]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
              <meshStandardMaterial color="#B5945A" roughness={0.3} metalness={0.82} />
            </mesh>
            {/* Hand-Lathed Concave Stoneware Wall Plate */}
            <mesh geometry={plateGeo} castShadow receiveShadow>
              <meshStandardMaterial
                map={plate.tex}
                roughness={0.62}
                metalness={0.04}
                side={THREE.DoubleSide}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (item.catalogKey === 'woven-tapestry') {
    return (
      <group name="PlaceableWovenTapestry">
        {/* Turned Walnut Hanging Rod */}
        <mesh position={[0, 0.62, 0.024]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.98, 16]} />
          <meshStandardMaterial map={walnutTex} roughness={0.42} />
        </mesh>
        {/* Brushed Brass Rod Finials */}
        {[-0.5, 0.5].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0.62, 0.024]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#C3A163" roughness={0.25} metalness={0.88} />
          </mesh>
        ))}
        {/* Main Loomed Architectural Tapestry Cloth */}
        <mesh position={[0, 0.02, 0.022]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 1.14, 0.018]} />
          <meshStandardMaterial
            map={tapestryTex}
            bumpMap={plasterBump}
            bumpScale={0.007}
            roughness={0.95}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        {/* Raised Sculptural Bouclé Relief Panel */}
        <mesh position={[0, 0.14, 0.036]} receiveShadow>
          <boxGeometry args={[0.52, 0.46, 0.014]} />
          <meshStandardMaterial
            map={boucleTex}
            roughness={0.96}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        {/* Hand-Knotted Fringe Hem Bar */}
        <mesh position={[0, -0.59, 0.02]}>
          <boxGeometry args={[0.8, 0.09, 0.008]} />
          <meshStandardMaterial color="#DDD2C2" roughness={0.95} />
        </mesh>
      </group>
    );
  }

  if (item.catalogKey === 'arched-mirror') {
    return (
      <group name="PlaceableArchedMirror">
        {/* Sculpted Arched Outer Frame */}
        <mesh geometry={mirrorFrameGeo} position={[0, 0, 0.005]} castShadow receiveShadow>
          <meshStandardMaterial
            map={useWalnutMap ? walnutTex : null}
            color={frameColor}
            roughness={0.38}
            metalness={0.12}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        {/* Reflective Smoked Architectural Mirror Glass */}
        <mesh geometry={mirrorGlassGeo} position={[0, 0, 0.036]}>
          <meshPhysicalMaterial
            color="#C9D0D4"
            metalness={0.94}
            roughness={0.06}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity * 0.4}
          />
        </mesh>
        {/* Honed Travertine Micro-Ledge at Base of Mirror */}
        <mesh position={[0, -0.73, 0.065]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.032, 0.11]} />
          <meshStandardMaterial map={travertineTex} roughness={0.62} />
        </mesh>
        {/* Miniature Ceramic Vessel on Ledge */}
        <mesh position={[0.21, -0.665, 0.075]} castShadow>
          <cylinderGeometry args={[0.03, 0.038, 0.098, 16]} />
          <meshStandardMaterial color="#EAE1D3" roughness={0.74} />
        </mesh>
      </group>
    );
  }

  // Default: 'monolith-canvas'
  return (
    <group name="PlaceableMonolithCanvas">
      {/* Deep Shadow-Gap Timber Floater Frame */}
      <mesh position={[0, 0, 0.025]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 1.38, 0.05]} />
        <meshStandardMaterial
          map={useWalnutMap ? walnutTex : null}
          color={frameColor}
          roughness={0.42}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Recessed Dark Shadow Reveal */}
      <mesh position={[0, 0, 0.044]}>
        <boxGeometry args={[1.1, 1.32, 0.012]} />
        <meshStandardMaterial color="#1D1916" roughness={0.9} />
      </mesh>
      {/* Stretched Gallery Canvas */}
      <mesh position={[0, 0, 0.054]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 1.26, 0.018]} />
        <meshStandardMaterial
          map={artTex}
          bumpMap={plasterBump}
          bumpScale={0.005}
          roughness={0.86}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity * 0.75}
        />
      </mesh>
    </group>
  );
});
