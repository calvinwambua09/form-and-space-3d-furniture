import * as THREE from 'three';
import { getDevicePerformanceTier } from '../utils/deviceTier';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function getOrCreateCached(
  key: string,
  maxAnisotropy: number,
  build: (size: number, anisotropy: number) => THREE.CanvasTexture
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const tier = getDevicePerformanceTier();
  const clampedAniso = Math.max(1, Math.min(maxAnisotropy, tier.maxAnisotropyCap));
  const texture = build(tier.textureSize, clampedAniso);
  textureCache.set(key, texture);
  return texture;
}

export function disposeAllCachedTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}

export function createTravertineTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  return getOrCreateCached(`travertine:${repeat}`, maxAnisotropy, (size, aniso) => {
    const [canvas, ctx] = createCanvas(size);
    const scale = size / 512;
    ctx.fillStyle = '#E8E0D2';
    ctx.fillRect(0, 0, size, size);

    const step = Math.max(2, Math.round(2 * scale));
    for (let y = 0; y < size; y += step) {
      const wave = Math.sin((y / scale) * 0.045) * 0.5 + Math.cos((y / scale) * 0.14) * 0.5;
      const alpha = 0.035 + Math.abs(wave) * 0.055;
      ctx.fillStyle = wave > 0 ? `rgba(186, 171, 150, ${alpha})` : `rgba(250, 246, 238, ${alpha})`;
      ctx.fillRect(0, y, size, step);
    }

    const speckCount = Math.round(450 * scale);
    for (let i = 0; i < speckCount; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const w = (2 + (i % 9)) * scale;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(135, 121, 104, 0.14)' : 'rgba(255, 252, 246, 0.16)';
      ctx.fillRect(x, y, w, 1.5);
    }

    ctx.strokeStyle = 'rgba(148, 136, 121, 0.18)';
    ctx.lineWidth = Math.max(1, Math.round(2 * scale));
    ctx.strokeRect(1, 1, size - 2, size - 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createBoucleTexture(
  baseHex: string,
  accentHex: string,
  maxAnisotropy: number,
  repeat = 6
): THREE.CanvasTexture {
  return getOrCreateCached(`boucle:${baseHex}:${accentHex}:${repeat}`, maxAnisotropy, (size, aniso) => {
    const texSize = Math.max(128, Math.round(size * 0.5));
    const scale = texSize / 256;
    const [canvas, ctx] = createCanvas(texSize);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, texSize, texSize);

    const nubCount = Math.round(1800 * scale);
    for (let i = 0; i < nubCount; i++) {
      const x = (i * 37 + (i % 7) * 11) % texSize;
      const y = (i * 61 + (i % 5) * 13) % texSize;
      const r = (0.9 + (i % 3) * 0.55) * scale;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? accentHex : 'rgba(255, 255, 255, 0.24)';
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createWalnutTexture(
  maxAnisotropy: number,
  baseHex = '#4E3829',
  grainRgba = 'rgba(28, 18, 12, '
): THREE.CanvasTexture {
  return getOrCreateCached(`walnut:${baseHex}:${grainRgba}`, maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const sy = y / scale;
      const grain = Math.sin(sy * 0.08 + Math.sin(sy * 0.015) * 3) * 0.5 + 0.5;
      ctx.fillStyle = `${grainRgba}${0.1 + grain * 0.22})`;
      ctx.fillRect(0, y, size, 1.5);
    }

    const poreCount = Math.round(360 * scale);
    for (let i = 0; i < poreCount; i++) {
      const x = (i * 97) % size;
      const y = (i * 53) % size;
      const len = (18 + (i % 38)) * scale;
      ctx.fillStyle = `${grainRgba}0.24)`;
      ctx.fillRect(x, y, len, 1);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createRugTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return getOrCreateCached('rug', maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#E5DDD0';
    ctx.fillRect(0, 0, size, size);

    const rowStep = Math.max(2, Math.round(4 * scale));
    for (let y = 0; y < size; y += rowStep) {
      ctx.fillStyle = y % (rowStep * 2) === 0 ? 'rgba(205, 195, 179, 0.35)' : 'rgba(252, 248, 242, 0.28)';
      ctx.fillRect(0, y, size, Math.max(1, Math.round(2 * scale)));
    }

    const colStep = Math.max(3, Math.round(6 * scale));
    for (let x = 0; x < size; x += colStep) {
      ctx.fillStyle = 'rgba(182, 170, 154, 0.16)';
      ctx.fillRect(x, 0, Math.max(1, Math.round(2 * scale)), size);
    }

    const inset = Math.round(22 * scale);
    ctx.strokeStyle = 'rgba(148, 134, 117, 0.25)';
    ctx.lineWidth = Math.max(4, Math.round(10 * scale));
    ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createWallArtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return getOrCreateCached('wall-art', maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#F3EDE3';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#E4DBCD';
    ctx.beginPath();
    ctx.arc(256 * scale, 290 * scale, 148 * scale, Math.PI, 0, false);
    ctx.lineTo(404 * scale, 430 * scale);
    ctx.lineTo(108 * scale, 430 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#D5C9B7';
    ctx.beginPath();
    ctx.arc(256 * scale, 210 * scale, 68 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.beginPath();
    ctx.moveTo(120 * scale, 446 * scale);
    ctx.lineTo(392 * scale, 446 * scale);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createPlasterTexture(maxAnisotropy: number, repeat = 3): THREE.CanvasTexture {
  return getOrCreateCached(`plaster:${repeat}`, maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#FAFAFA';
    ctx.fillRect(0, 0, size, size);

    const trowelCount = Math.round(320 * scale);
    for (let i = 0; i < trowelCount; i++) {
      const x = (i * 89) % size;
      const y = (i * 149) % size;
      const w = (24 + (i % 46)) * scale;
      const h = (14 + (i % 28)) * scale;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(222, 222, 222, 0.22)' : 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(x, y, w, h);
    }

    const grainCount = Math.round(620 * scale);
    for (let i = 0; i < grainCount; i++) {
      const x = (i * 53) % size;
      const y = (i * 113) % size;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(195, 195, 195, 0.14)' : 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createOakParquetTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  return getOrCreateCached(`oak-parquet:${repeat}`, maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#9D7751';
    ctx.fillRect(0, 0, size, size);

    const plankHeight = Math.round(64 * scale);
    for (let row = 0; row < 8; row++) {
      const yStart = row * plankHeight;
      const toneShift = (row % 3) * 7 - 7;
      ctx.fillStyle = `rgb(${156 + toneShift}, ${118 + toneShift}, ${80 + Math.floor(toneShift * 0.7)})`;
      ctx.fillRect(0, yStart, size, plankHeight);

      for (let y = yStart; y < yStart + plankHeight; y++) {
        const grain = Math.sin((y / scale) * 0.16 + row * 1.3) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(62, 38, 18, ${0.06 + grain * 0.13})`;
        ctx.fillRect(0, y, size, 1);
      }

      ctx.fillStyle = 'rgba(42, 26, 12, 0.28)';
      ctx.fillRect(0, yStart, size, Math.max(1, Math.round(2 * scale)));

      const jointX = (Math.round((row * 192 + 64) * scale)) % size;
      ctx.fillRect(jointX, yStart, Math.max(1, Math.round(2 * scale)), plankHeight);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createBasaltTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  return getOrCreateCached(`basalt:${repeat}`, maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#3C3A38';
    ctx.fillRect(0, 0, size, size);

    const speckCount = Math.round(850 * scale);
    for (let i = 0; i < speckCount; i++) {
      const x = (i * 67) % size;
      const y = (i * 127) % size;
      const r = Math.max(1, (1 + (i % 4)) * scale);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 90, 88, 0.2)' : 'rgba(28, 27, 26, 0.24)';
      ctx.fillRect(x, y, r, r);
    }

    ctx.strokeStyle = 'rgba(22, 21, 20, 0.35)';
    ctx.lineWidth = Math.max(1, Math.round(2 * scale));
    ctx.strokeRect(1, 1, size - 2, size - 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createAlabasterTexture(maxAnisotropy: number, repeat = 4): THREE.CanvasTexture {
  return getOrCreateCached(`alabaster:${repeat}`, maxAnisotropy, (size, aniso) => {
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#F2EFEA';
    ctx.fillRect(0, 0, size, size);

    const blotchCount = Math.round(420 * scale);
    for (let i = 0; i < blotchCount; i++) {
      const x = (i * 83) % size;
      const y = (i * 131) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 212, 202, 0.22)' : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(x, y, 16 * scale, 12 * scale);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}
