import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { HERO_INTRO_START_CAMERA } from '../../data/showroomCatalog';

export interface CameraGoal {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface CameraRigProps {
  cameraGoal: CameraGoal;
  isSoftwareGl: boolean;
  interactiveEnabled: boolean;
  scrollProgressRef: React.RefObject<number>;
  scrollSyncEnabled: boolean;
  cursorSwayEnabled: boolean;
  vrMode?: boolean;
  gyroEnabled?: boolean;
}

const _offsetVec = new THREE.Vector3();
const _spherical = new THREE.Spherical();

export function CameraRig({
  cameraGoal,
  isSoftwareGl,
  interactiveEnabled,
  scrollProgressRef,
  scrollSyncEnabled,
  cursorSwayEnabled,
  vrMode = false,
  gyroEnabled = false,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const introPlayedRef = useRef(false);
  const userInteractedRef = useRef(false);
  const pointerNormRef = useRef({ x: 0, y: 0 });
  const gyroDeltaRef = useRef<{ yaw: number; pitch: number; active: boolean }>({
    yaw: 0,
    pitch: 0,
    active: false,
  });
  const baseGyroRef = useRef<{ alpha: number; beta: number; theta: number; phi: number } | null>(
    null
  );

  // Track pointer position for subtle cursor-responsive camera sway in Hero view
  useEffect(() => {
    if (!cursorSwayEnabled || typeof window === 'undefined') {
      pointerNormRef.current = { x: 0, y: 0 };
      return;
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) return;

    const onMove = (e: PointerEvent) => {
      pointerNormRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNormRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [cursorSwayEnabled]);

  // Mobile VR gyroscope look-around listener when VR Mode + Gyro Look are active
  useEffect(() => {
    if (!vrMode || !gyroEnabled || typeof window === 'undefined') {
      baseGyroRef.current = null;
      gyroDeltaRef.current = { yaw: 0, pitch: 0, active: false };
      return;
    }

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null) return;
      const controls = controlsRef.current;
      if (!baseGyroRef.current && controls) {
        _offsetVec.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offsetVec);
        baseGyroRef.current = {
          alpha: e.alpha,
          beta: e.beta,
          theta: _spherical.theta,
          phi: _spherical.phi,
        };
      }
      if (!baseGyroRef.current) return;

      let dAlpha = e.alpha - baseGyroRef.current.alpha;
      if (dAlpha > 180) dAlpha -= 360;
      if (dAlpha < -180) dAlpha += 360;
      const dBeta = e.beta - baseGyroRef.current.beta;

      gyroDeltaRef.current = {
        yaw: THREE.MathUtils.degToRad(dAlpha),
        pitch: THREE.MathUtils.degToRad(dBeta),
        active: true,
      };
    };

    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      baseGyroRef.current = null;
      gyroDeltaRef.current = { yaw: 0, pitch: 0, active: false };
    };
  }, [vrMode, gyroEnabled, camera]);

  // Animation 1: Cinematic Intro camera glide moving gently into the room on mount
  useEffect(() => {
    if (introPlayedRef.current) return;
    introPlayedRef.current = true;

    const controls = controlsRef.current;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      camera.position.set(...cameraGoal.position);
      if (controls) {
        controls.target.set(...cameraGoal.target);
        controls.update();
      }
      return;
    }

    camera.position.set(...HERO_INTRO_START_CAMERA.position);
    if (controls) {
      controls.target.set(...HERO_INTRO_START_CAMERA.target);
      controls.update();
    }

    const tl = gsap.timeline({
      defaults: { duration: 2.1, ease: 'power3.out' },
    });

    tl.to(
      camera.position,
      {
        x: cameraGoal.position[0],
        y: cameraGoal.position[1],
        z: cameraGoal.position[2],
      },
      0
    );

    if (controls) {
      tl.to(
        controls.target,
        {
          x: cameraGoal.target[0],
          y: cameraGoal.target[1],
          z: cameraGoal.target[2],
          onUpdate: () => controls.update(),
        },
        0
      );
    }

    activeTweenRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [camera, cameraGoal]);

  // Smooth GSAP camera transition when goal changes (Room transitions, Showroom enter, Product focus)
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || cameraGoal.nonce === 0) return;

    userInteractedRef.current = false;
    activeTweenRef.current?.kill();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      camera.position.set(...cameraGoal.position);
      controls.target.set(...cameraGoal.target);
      controls.update();
      return;
    }

    const tl = gsap.timeline({
      defaults: { duration: 1.15, ease: 'power3.inOut' },
    });

    tl.to(
      camera.position,
      {
        x: cameraGoal.position[0],
        y: cameraGoal.position[1],
        z: cameraGoal.position[2],
      },
      0
    ).to(
      controls.target,
      {
        x: cameraGoal.target[0],
        y: cameraGoal.target[1],
        z: cameraGoal.target[2],
        onUpdate: () => controls.update(),
      },
      0
    );

    activeTweenRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [camera, cameraGoal]);

  // Synchronize Scroll Storytelling progress + subtle cursor sway + wall collision clamping
  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const isTweening = Boolean(activeTweenRef.current && activeTweenRef.current.isActive());

    if (!isTweening && !userInteractedRef.current && scrollSyncEnabled) {
      const p = scrollProgressRef.current ?? 0;
      const swayX = cursorSwayEnabled ? pointerNormRef.current.x * 0.16 : 0;
      const swayY = cursorSwayEnabled ? -pointerNormRef.current.y * 0.08 : 0;

      // Scrub along a graceful architectural arc as user scrolls through chapters
      const desiredX = THREE.MathUtils.lerp(cameraGoal.position[0], 1.25, p) + swayX;
      const desiredY = THREE.MathUtils.lerp(cameraGoal.position[1], 1.62, p) + swayY;
      const desiredZ = THREE.MathUtils.lerp(cameraGoal.position[2], 3.1, p);

      const desiredTargetX = THREE.MathUtils.lerp(cameraGoal.target[0], 0.35, p);
      const desiredTargetY = THREE.MathUtils.lerp(cameraGoal.target[1], 0.72, p);
      const desiredTargetZ = THREE.MathUtils.lerp(cameraGoal.target[2], -0.8, p);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 5.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 5.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 5.5, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetX, 5.5, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetY, 5.5, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetZ, 5.5, delta);
      controls.update();
    }

    // Mobile VR gyroscope tracking relative to current orbit sphere
    if (vrMode && gyroEnabled && gyroDeltaRef.current.active && baseGyroRef.current && !isTweening) {
      _offsetVec.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offsetVec);
      const targetTheta = THREE.MathUtils.clamp(
        baseGyroRef.current.theta + gyroDeltaRef.current.yaw,
        -0.38,
        Math.PI * 0.54
      );
      const targetPhi = THREE.MathUtils.clamp(
        baseGyroRef.current.phi - gyroDeltaRef.current.pitch * 0.65,
        0.28,
        Math.PI / 2 - 0.05
      );
      _spherical.theta = THREE.MathUtils.damp(_spherical.theta, targetTheta, 8, delta);
      _spherical.phi = THREE.MathUtils.damp(_spherical.phi, targetPhi, 8, delta);
      _offsetVec.setFromSpherical(_spherical);
      camera.position.copy(controls.target).add(_offsetVec);
      controls.update();
    }

    // Clamp camera inside room bounds so user never enters behind the walls or below the floor
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.15, 5.4);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.55, 3.45);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.35, 6.2);

    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -2.6, 2.6);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.25, 2.5);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -2.6, 2.2);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={interactiveEnabled}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.055}
      enablePan={false}
      minDistance={1.9}
      maxDistance={7.6}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minAzimuthAngle={-0.38}
      maxAzimuthAngle={Math.PI * 0.54}
      onStart={() => {
        userInteractedRef.current = true;
        activeTweenRef.current?.kill();
      }}
    />
  );
}
