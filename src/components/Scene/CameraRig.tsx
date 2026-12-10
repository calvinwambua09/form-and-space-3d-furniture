import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
const _goalPosVec = new THREE.Vector3();
const _goalTargetVec = new THREE.Vector3();

function computeResponsiveFraming(
  basePos: [number, number, number],
  baseTarget: [number, number, number],
  aspect: number
): {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  maxDistance: number;
  rotateSpeed: number;
} {
  // Desktop / wide screens (>= 1.25 aspect) retain exact editorial framing
  if (aspect >= 1.25) {
    return {
      position: basePos,
      target: baseTarget,
      fov: 44,
      maxDistance: 7.6,
      rotateSpeed: 1,
    };
  }

  // Smoothly widen vertical FOV and pull back subtly on portrait/tablet ratios so furniture never crops horizontally
  const fov = Math.min(64, 44 + (1.25 - aspect) * 24);
  const pullback = aspect < 0.9 ? 1 + Math.min(0.28, (0.9 - aspect) * 0.52) : 1;

  _goalTargetVec.set(baseTarget[0], baseTarget[1], baseTarget[2]);
  _goalPosVec
    .set(basePos[0], basePos[1], basePos[2])
    .sub(_goalTargetVec)
    .multiplyScalar(pullback)
    .add(_goalTargetVec);

  return {
    position: [
      THREE.MathUtils.clamp(_goalPosVec.x, -3.05, 5.2),
      THREE.MathUtils.clamp(_goalPosVec.y, 0.6, 3.35),
      THREE.MathUtils.clamp(_goalPosVec.z, -2.25, 6.0),
    ],
    target: baseTarget,
    fov,
    maxDistance: aspect < 0.9 ? 8.8 : 7.8,
    rotateSpeed: aspect < 0.85 ? 0.85 : 1,
  };
}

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
  const controlsRef = useRef<OrbitControls | null>(null);
  const { camera, gl, size } = useThree();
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

  const aspect = size.width / Math.max(1, size.height);
  const framing = computeResponsiveFraming(cameraGoal.position, cameraGoal.target, aspect);

  // Native Three.js OrbitControls lifecycle (avoids bundling @react-three/drei + three-stdlib)
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.dampingFactor = 0.055;
    controls.zoomSpeed = 0.85;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.minDistance = 1.9;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minAzimuthAngle = -0.38;
    controls.maxAzimuthAngle = Math.PI * 0.54;

    const handleStart = () => {
      userInteractedRef.current = true;
      activeTweenRef.current?.kill();
    };
    controls.addEventListener('start', handleStart);
    controlsRef.current = controls;

    return () => {
      controls.removeEventListener('start', handleStart);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl]);

  // Keep OrbitControls responsive & interaction flags synchronized
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.enabled = interactiveEnabled;
    controls.enableZoom = interactiveEnabled;
    controls.enableDamping = !isSoftwareGl;
    controls.rotateSpeed = framing.rotateSpeed;
    controls.maxDistance = framing.maxDistance;
  }, [interactiveEnabled, isSoftwareGl, framing.rotateSpeed, framing.maxDistance]);

  // Dynamically adapt PerspectiveCamera FOV & aspect ratio on viewport resize or device rotation
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (!persp || typeof persp.updateProjectionMatrix !== 'function') return;

    let changed = false;
    if (Math.abs(persp.aspect - aspect) > 0.001) {
      persp.aspect = aspect;
      changed = true;
    }
    if (!vrMode && Math.abs(persp.fov - framing.fov) > 0.05) {
      persp.fov = framing.fov;
      changed = true;
    }
    if (changed) {
      persp.updateProjectionMatrix();
    }
  }, [camera, aspect, framing.fov, vrMode]);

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
      camera.position.set(...framing.position);
      if (controls) {
        controls.target.set(...framing.target);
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
      defaults: { duration: 1.8, ease: 'power3.out' },
    });

    tl.to(
      camera.position,
      {
        x: framing.position[0],
        y: framing.position[1],
        z: framing.position[2],
      },
      0
    );

    if (controls) {
      tl.to(
        controls.target,
        {
          x: framing.target[0],
          y: framing.target[1],
          z: framing.target[2],
          onUpdate: () => controls.update(),
        },
        0
      );
    }

    activeTweenRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [camera, framing.position, framing.target]);

  // Smooth GSAP camera transition when goal changes or aspect ratio shifts markedly
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || cameraGoal.nonce === 0) return;

    userInteractedRef.current = false;
    activeTweenRef.current?.kill();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      camera.position.set(...framing.position);
      controls.target.set(...framing.target);
      controls.update();
      return;
    }

    const tl = gsap.timeline({
      defaults: { duration: 1.15, ease: 'power3.inOut' },
    });

    tl.to(
      camera.position,
      {
        x: framing.position[0],
        y: framing.position[1],
        z: framing.position[2],
      },
      0
    ).to(
      controls.target,
      {
        x: framing.target[0],
        y: framing.target[1],
        z: framing.target[2],
        onUpdate: () => controls.update(),
      },
      0
    );

    activeTweenRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [
    camera,
    cameraGoal.nonce,
    framing.position[0],
    framing.position[1],
    framing.position[2],
    framing.target[0],
    framing.target[1],
    framing.target[2],
  ]);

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
      const desiredX = THREE.MathUtils.lerp(framing.position[0], 1.25, p) + swayX;
      const desiredY = THREE.MathUtils.lerp(framing.position[1], 1.62, p) + swayY;
      const desiredZ = THREE.MathUtils.lerp(framing.position[2], 3.1, p);

      const desiredTargetX = THREE.MathUtils.lerp(framing.target[0], 0.35, p);
      const desiredTargetY = THREE.MathUtils.lerp(framing.target[1], 0.72, p);
      const desiredTargetZ = THREE.MathUtils.lerp(framing.target[2], -0.8, p);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 5.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 5.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 5.5, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetX, 5.5, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetY, 5.5, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetZ, 5.5, delta);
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
    }

    controls.update();

    // Clamp camera inside room bounds so user never enters behind the walls or below the floor
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.15, 5.4);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.55, 3.45);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.35, 6.2);

    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -2.6, 2.6);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.25, 2.5);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -2.6, 2.2);
  });

  return null;
}
