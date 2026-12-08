import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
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

export const LightingRig = memo(function LightingRig({
  isSoftwareGl,
  shadowMapSize = 2048,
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

  // Hermetic PMREM Studio Environment Lighting (zero external HDR fetch)
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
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
      <ambientLight ref={ambientRef} intensity={0.3} color="#FFF8EE" />
      <hemisphereLight ref={hemiRef} args={['#E6F0FA', '#B8A68E', 0.72]} />

      <directionalLight
        ref={sunRef}
        position={[7.0, 6.1, 3.8]}
        intensity={1.9}
        color="#FFF4E0"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      <pointLight
        ref={interiorRef}
        position={[-1.4, 2.9, 1.2]}
        intensity={3.4}
        distance={11}
        decay={1.8}
        color="#FFEBD2"
      />

      <pointLight
        ref={coveRef}
        position={[0, 3.35, -2.3]}
        intensity={1.25}
        distance={9}
        decay={1.8}
        color="#7BD0FF"
      />
    </>
  );
});
