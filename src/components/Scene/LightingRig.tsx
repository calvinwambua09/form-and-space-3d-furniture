import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import {
  LIGHTING_PRESETS,
  ROOM_SCENES,
  type LightingPresetId,
  type RoomId,
} from '../../data/showroomCatalog';

interface LightingRigProps {
  isSoftwareGl: boolean;
  shadowMapSize?: number;
  activeRoom: RoomId;
  lightingPreset: LightingPresetId;
  coveColorOverride?: string;
}

const _sunTargetColor = new THREE.Color();
const _ambientColor = new THREE.Color();
const _hemiSkyColor = new THREE.Color();
const _hemiGroundColor = new THREE.Color();
const _interiorColor = new THREE.Color();
const _coveColor = new THREE.Color();
const _bgColor = new THREE.Color();

function createStudioEquirectTexture(): THREE.DataTexture {
  const width = 128;
  const height = 64;
  const data = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1); // 0 = bottom, 1 = top
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;

      // Ground bounce + architectural sky band + controlled specular daylight lobe
      const skyWeight = Math.max(0, Math.min(1, (v - 0.36) / 0.56));
      const floorBounce = 1 - skyWeight;
      const windowLobe =
        Math.exp(-Math.pow((u - 0.25) * 4.4, 2)) * Math.exp(-Math.pow((v - 0.56) * 3.6, 2));
      const softboxOverhead = Math.exp(-Math.pow((v - 0.9) * 5.2, 2)) * 0.36;

      const r = Math.min(
        242,
        Math.round(118 * floorBounce + 194 * skyWeight + windowLobe * 34 + softboxOverhead * 28)
      );
      const g = Math.min(
        242,
        Math.round(108 * floorBounce + 198 * skyWeight + windowLobe * 32 + softboxOverhead * 26)
      );
      const b = Math.min(
        246,
        Math.round(96 * floorBounce + 206 * skyWeight + windowLobe * 28 + softboxOverhead * 20)
      );

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const LightingRig = memo(function LightingRig({
  isSoftwareGl,
  shadowMapSize = 1024,
  activeRoom,
  lightingPreset,
  coveColorOverride,
}: LightingRigProps) {
  const { gl, scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const interiorRef = useRef<THREE.PointLight | null>(null);
  const coveRef = useRef<THREE.PointLight | null>(null);
  const initializedRef = useRef(false);

  // Fast procedural studio equirectangular PMREM (<2ms, zero extra scene cubemap passes)
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const equirect = createStudioEquirectTexture();
    const envTarget = pmremGenerator.fromEquirectangular(equirect);
    scene.environment = envTarget.texture;
    equirect.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  // Smooth GSAP lighting transitions across Morning Light, Golden Hour, Evening Mood, and Rooms
  useEffect(() => {
    const preset = LIGHTING_PRESETS[lightingPreset];
    const roomCfg = ROOM_SCENES[activeRoom].lighting;

    const ambient = ambientRef.current;
    const sun = sunRef.current;
    const hemi = hemiRef.current;
    const interior = interiorRef.current;
    const cove = coveRef.current;
    if (!ambient || !sun || !hemi || !interior || !cove) return;

    // Subtle room-specific interior fill bias blended with user's lighting mood preset
    const roomInteriorBoost =
      activeRoom === 'bedroom' ? 1.15 : activeRoom === 'dining' ? 1.1 : 1.0;

    _sunTargetColor.set(preset.sunColor);
    _ambientColor.set(preset.ambientColor);
    _hemiSkyColor.set(preset.hemiSky);
    _hemiGroundColor.set(preset.hemiGround);
    _interiorColor.set(preset.interiorColor);
    _coveColor.set(coveColorOverride || preset.coveColor);
    _bgColor.set(preset.backgroundHex);

    const targetInteriorIntensity = preset.interiorIntensity * roomInteriorBoost;
    const targetCoveIntensity =
      lightingPreset === 'evening'
        ? preset.coveIntensity
        : (preset.coveIntensity + roomCfg.coveIntensity) * 0.5;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!initializedRef.current || reducedMotion) {
      initializedRef.current = true;
      ambient.color.copy(_ambientColor);
      ambient.intensity = preset.ambientIntensity;
      sun.position.set(...preset.sunPosition);
      sun.color.copy(_sunTargetColor);
      sun.intensity = preset.sunIntensity;
      hemi.color.copy(_hemiSkyColor);
      hemi.groundColor.copy(_hemiGroundColor);
      hemi.intensity = preset.hemiIntensity;
      interior.color.copy(_interiorColor);
      interior.intensity = targetInteriorIntensity;
      cove.color.copy(_coveColor);
      cove.intensity = targetCoveIntensity;
      scene.environmentIntensity = preset.environmentIntensity;
      gl.toneMappingExposure = preset.exposure;
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_bgColor);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(_bgColor);
      }
      return;
    }

    const tl = gsap.timeline({ defaults: { duration: 1.1, ease: 'power2.inOut' } });

    tl.to(
      ambient.color,
      { r: _ambientColor.r, g: _ambientColor.g, b: _ambientColor.b },
      0
    )
      .to(ambient, { intensity: preset.ambientIntensity }, 0)
      .to(
        sun.position,
        {
          x: preset.sunPosition[0],
          y: preset.sunPosition[1],
          z: preset.sunPosition[2],
        },
        0
      )
      .to(
        sun.color,
        { r: _sunTargetColor.r, g: _sunTargetColor.g, b: _sunTargetColor.b },
        0
      )
      .to(sun, { intensity: preset.sunIntensity }, 0)
      .to(
        hemi.color,
        { r: _hemiSkyColor.r, g: _hemiSkyColor.g, b: _hemiSkyColor.b },
        0
      )
      .to(
        hemi.groundColor,
        { r: _hemiGroundColor.r, g: _hemiGroundColor.g, b: _hemiGroundColor.b },
        0
      )
      .to(hemi, { intensity: preset.hemiIntensity }, 0)
      .to(
        interior.color,
        { r: _interiorColor.r, g: _interiorColor.g, b: _interiorColor.b },
        0
      )
      .to(interior, { intensity: targetInteriorIntensity }, 0)
      .to(
        cove.color,
        { r: _coveColor.r, g: _coveColor.g, b: _coveColor.b },
        0
      )
      .to(cove, { intensity: targetCoveIntensity }, 0)
      .to(scene, { environmentIntensity: preset.environmentIntensity }, 0)
      .to(gl, { toneMappingExposure: preset.exposure }, 0);

    if (scene.background instanceof THREE.Color) {
      tl.to(
        scene.background,
        { r: _bgColor.r, g: _bgColor.g, b: _bgColor.b },
        0
      );
    }
    if (scene.fog instanceof THREE.Fog) {
      tl.to(
        scene.fog.color,
        { r: _bgColor.r, g: _bgColor.g, b: _bgColor.b },
        0
      );
    }

    return () => {
      tl.kill();
    };
  }, [activeRoom, lightingPreset, coveColorOverride, gl, scene]);

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.14} color="#FFF7EC" />
      <hemisphereLight ref={hemiRef} args={['#D6E6F5', '#9E8970', 0.54]} />

      <directionalLight
        ref={sunRef}
        position={[7.8, 3.35, 1.9]}
        intensity={2.05}
        color="#FFF0D8"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-4.8}
        shadow-camera-right={4.8}
        shadow-camera-top={4.8}
        shadow-camera-bottom={-4.8}
        shadow-radius={3}
        shadow-bias={-0.00025}
        shadow-normalBias={0.032}
      />

      {/* Warm interior window-bounce & ceiling fill */}
      <pointLight
        ref={interiorRef}
        position={[-1.1, 2.75, 0.9]}
        intensity={0.85}
        distance={13}
        decay={2}
        color="#FFE8CC"
      />

      <pointLight
        ref={coveRef}
        position={[0, 3.32, -2.2]}
        intensity={0.42}
        distance={10}
        decay={2}
        color="#FFE2B5"
      />

      {/* Subtle architectural sky dome beyond the floor-to-ceiling windows */}
      <mesh scale={34}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          color={
            lightingPreset === 'evening'
              ? '#1B2838'
              : lightingPreset === 'golden'
                ? '#DFBC96'
                : '#CEDDE9'
          }
        />
      </mesh>
    </>
  );
});
