import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import gsap from 'gsap';
import type { FinishId } from '../../data/showroomCatalog';

export function useFurnitureMotion(
  groupRef: React.RefObject<THREE.Group | null>,
  finishId: FinishId,
  options?: { delay?: number; initialRotY?: number; baseY?: number }
) {
  const mountedFinishRef = useRef<FinishId | null>(null);
  const delay = options?.delay ?? 0;
  const initialRotY = options?.initialRotY ?? 0.06;
  const baseY = options?.baseY ?? 0;

  // Entrance reveal transition
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      group.scale.set(1, 1, 1);
      group.rotation.y = 0;
      group.position.y = baseY;
      return;
    }

    const tl = gsap.timeline({ delay });
    tl.fromTo(
      group.scale,
      { x: 0.92, y: 0.92, z: 0.92 },
      { x: 1, y: 1, z: 1, duration: 0.95, ease: 'power3.out' },
      0
    )
      .fromTo(
        group.rotation,
        { y: initialRotY },
        { y: 0, duration: 1.05, ease: 'power3.out' },
        0
      )
      .fromTo(
        group.position,
        { y: baseY - 0.05 },
        { y: baseY, duration: 0.9, ease: 'power3.out' },
        0
      );

    return () => {
      tl.kill();
    };
  }, [groupRef, delay, initialRotY, baseY]);

  // Tactile material selection pulse
  useEffect(() => {
    if (mountedFinishRef.current === null) {
      mountedFinishRef.current = finishId;
      return;
    }
    if (mountedFinishRef.current === finishId) return;
    mountedFinishRef.current = finishId;

    const group = groupRef.current;
    if (!group) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const tween = gsap.fromTo(
      group.scale,
      { x: 0.982, y: 0.982, z: 0.982 },
      { x: 1, y: 1, z: 1, duration: 0.45, ease: 'power2.out' }
    );

    return () => {
      tween.kill();
    };
  }, [groupRef, finishId]);
}
