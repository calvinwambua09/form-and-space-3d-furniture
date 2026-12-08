import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface StereoscopicRendererProps {
  /** Interpupillary distance in millimeters (default 64mm) */
  ipdMm: number;
}

/**
 * Dual-eye stereoscopic side-by-side renderer for mobile VR headsets (Google Cardboard / viewer).
 * Mounted only while VR Mode is active; uses R3F render priority 1 to take over drawing cleanly
 * on top of the exact same live 3D showroom scene state.
 */
export function StereoscopicRenderer({ ipdMm }: StereoscopicRendererProps) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const get = useThree((s) => s.get);
  const stereoCamera = useMemo(() => new THREE.StereoCamera(), []);

  useEffect(() => {
    stereoCamera.aspect = 0.5;
  }, [stereoCamera]);

  useEffect(() => {
    stereoCamera.eyeSep = ipdMm / 1000;
  }, [stereoCamera, ipdMm]);

  // Ensure WebGL scissor & viewport cleanly restore to full mono frame on exit
  useEffect(() => {
    return () => {
      const { size } = get();
      gl.setScissorTest(false);
      gl.setViewport(0, 0, size.width, size.height);
    };
  }, [gl, get]);

  useFrame(({ gl: renderer, scene, camera: activeCam, size: viewSize }) => {
    const halfWidth = Math.floor(viewSize.width / 2);
    const rightWidth = viewSize.width - halfWidth;
    const height = viewSize.height;

    if (activeCam instanceof THREE.PerspectiveCamera) {
      if (activeCam.parent === null) {
        activeCam.updateMatrixWorld();
      }
      stereoCamera.aspect = 0.5;
      stereoCamera.eyeSep = ipdMm / 1000;
      stereoCamera.update(activeCam);
    }

    renderer.setScissorTest(true);

    // Left eye viewport
    renderer.setScissor(0, 0, halfWidth, height);
    renderer.setViewport(0, 0, halfWidth, height);
    renderer.render(scene, stereoCamera.cameraL);

    // Right eye viewport
    renderer.setScissor(halfWidth, 0, rightWidth, height);
    renderer.setViewport(halfWidth, 0, rightWidth, height);
    renderer.render(scene, stereoCamera.cameraR);

    renderer.setScissorTest(false);
  }, 1);

  // Keep camera FOV comfortable for dual-lens viewing while mounted
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const prevFov = camera.fov;
    camera.fov = 58;
    camera.updateProjectionMatrix();
    return () => {
      camera.fov = prevFov;
      camera.updateProjectionMatrix();
    };
  }, [camera]);

  return null;
}
