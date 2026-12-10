import * as THREE from 'three';
import type { WallArtStyleId } from '../data/showroomCatalog';
import { getDevicePerformanceTier } from '../utils/deviceTier';

const textureCache = new Map<string, THREE.Texture>();

function createCanvas(width: number, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function fastNoise(x: number, y: number): number {
  const h = Math.imul(x * 374761393 + y * 668265263, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function getOrCreateBaseAndRepeat(
  baseKey: string,
  repeat: number,
  maxAnisotropy: number,
  buildBase: (size: number, anisotropy: number) => THREE.Texture
): THREE.Texture {
  const repeatKey = `${baseKey}@r${repeat}`;
  const cachedRepeat = textureCache.get(repeatKey);
  if (cachedRepeat) return cachedRepeat;

  const tier = getDevicePerformanceTier();
  const clampedAniso = Math.max(1, Math.min(maxAnisotropy, tier.maxAnisotropyCap));

  let baseTex = textureCache.get(baseKey);
  if (!baseTex) {
    baseTex = buildBase(tier.textureSize, clampedAniso);
    textureCache.set(baseKey, baseTex);
  }

  if (baseTex.repeat.x === repeat && baseTex.repeat.y === repeat) {
    return baseTex;
  }

  // Clone shares the underlying GPU texture source without re-running 2D canvas generation
  const cloned = baseTex.clone();
  cloned.repeat.set(repeat, repeat);
  cloned.needsUpdate = true;
  textureCache.set(repeatKey, cloned);
  return cloned;
}

export function disposeAllCachedTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}

export function createTravertineTexture(maxAnisotropy: number, repeat = 5): THREE.Texture {
  return getOrCreateBaseAndRepeat('travertine', repeat, maxAnisotropy, (size, aniso) => {
    const [canvas, ctx] = createCanvas(size);
    const scale = size / 256;
    ctx.fillStyle = '#E6DDD0';
    ctx.fillRect(0, 0, size, size);

    const slabH = size / 2;
    const slabW = size / 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const offsetX = row % 2 === 1 ? slabW * 0.5 : 0;
        const sx = (col * slabW + offsetX) % size;
        const sy = row * slabH;
        const shade = (hash2d(row * 3 + 1, col * 7 + 2) - 0.5) * 12;
        ctx.fillStyle = `rgb(${230 + shade}, ${221 + shade}, ${208 + shade})`;
        ctx.fillRect(sx, sy, slabW, slabH);
        if (sx + slabW > size) {
          ctx.fillRect(sx - size, sy, slabW, slabH);
        }
      }
    }

    const step = Math.max(1, Math.round(2 * scale));
    for (let y = 0; y < size; y += step) {
      const sy = y / scale;
      const wave =
        Math.sin(sy * 0.075 + Math.cos(sy * 0.022) * 1.8) * 0.55 +
        Math.cos(sy * 0.25) * 0.35 +
        Math.sin(sy * 0.58) * 0.1;
      const alpha = 0.025 + Math.abs(wave) * 0.045;
      ctx.fillStyle =
        wave > 0 ? `rgba(176, 160, 138, ${alpha})` : `rgba(252, 248, 241, ${alpha})`;
      ctx.fillRect(0, y, size, step);
    }

    const speckCount = Math.round(240 * scale);
    for (let i = 0; i < speckCount; i++) {
      const x = fastNoise(i, 11) * size;
      const y = fastNoise(i, 29) * size;
      const w = (1.5 + fastNoise(i, 41) * 6) * scale;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(136, 122, 104, 0.14)' : 'rgba(252, 248, 240, 0.15)';
      ctx.fillRect(x, y, w, Math.max(1, scale));
    }

    ctx.fillStyle = 'rgba(138, 126, 110, 0.22)';
    const grout = Math.max(1, Math.round(scale));
    ctx.fillRect(0, 0, size, grout);
    ctx.fillRect(0, slabH, size, grout);
    ctx.fillRect(0, 0, grout, slabH);
    ctx.fillRect(slabW, 0, grout, slabH);
    ctx.fillRect(slabW * 0.5, slabH, grout, slabH);
    ctx.fillRect(slabW * 1.5 >= size ? slabW * 0.5 : slabW * 1.5, slabH, grout, slabH);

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
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`boucle:${baseHex}:${accentHex}`, repeat, maxAnisotropy, (size, aniso) => {
    const texSize = Math.min(256, Math.max(128, Math.round(size * 0.5)));
    const [br, bg, bb] = hexToRgb(baseHex);
    const [ar, ag, ab] = hexToRgb(accentHex);
    const data = new Uint8Array(texSize * texSize * 4);

    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const idx = (y * texSize + x) * 4;
        const weave = (x & 3) === 0 || (y & 3) === 0 ? -6 : 2;
        const n = fastNoise(x, y);
        const tuft = fastNoise(x >> 1, y >> 1);
        let r = br;
        let g = bg;
        let b = bb;
        if (tuft < 0.34) {
          r = Math.round(br * 0.45 + ar * 0.55);
          g = Math.round(bg * 0.45 + ag * 0.55);
          b = Math.round(bb * 0.45 + ab * 0.55);
        } else if (n > 0.78) {
          r = Math.min(248, br + 8);
          g = Math.min(246, bg + 8);
          b = Math.min(242, bb + 7);
        }
        const delta = weave + Math.round((n - 0.5) * 11);
        data[idx] = Math.max(0, Math.min(255, r + delta));
        data[idx + 1] = Math.max(0, Math.min(255, g + delta));
        data[idx + 2] = Math.max(0, Math.min(255, b + delta));
        data[idx + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createLinenTexture(
  baseHex: string,
  maxAnisotropy: number,
  repeat = 4
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`linen:${baseHex}`, repeat, maxAnisotropy, (size, aniso) => {
    const texSize = Math.min(256, Math.max(128, Math.round(size * 0.5)));
    const [br, bg, bb] = hexToRgb(baseHex);
    const data = new Uint8Array(texSize * texSize * 4);

    for (let y = 0; y < texSize; y++) {
      const rowBias = (y % 2 === 0 ? -4 : 3) + (fastNoise(y, 7) - 0.5) * 6;
      for (let x = 0; x < texSize; x++) {
        const idx = (y * texSize + x) * 4;
        const colBias = (x % 2 === 0 ? -4 : 3) + (fastNoise(x, 19) - 0.5) * 6;
        const fine = (fastNoise(x, y) - 0.5) * 4;
        const d = Math.round((rowBias + colBias) * 0.65 + fine);
        data[idx] = Math.max(0, Math.min(255, br + d));
        data[idx + 1] = Math.max(0, Math.min(255, bg + d));
        data[idx + 2] = Math.max(0, Math.min(255, bb + d));
        data[idx + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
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
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`walnut:${baseHex}:${grainRgba}`, 2, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const sy = y / scale;
      const cathedral =
        Math.sin(sy * 0.11 + Math.sin(sy * 0.028) * 3.2) * 0.5 +
        Math.sin(sy * 0.36) * 0.25 +
        0.25;
      const clamped = Math.max(0, Math.min(1, cathedral));
      ctx.fillStyle = `${grainRgba}${0.07 + clamped * 0.2})`;
      ctx.fillRect(0, y, size, 1.5);
    }

    for (let i = 0; i < 12; i++) {
      const y = fastNoise(i, 4) * size;
      const h = (8 + fastNoise(i, 8) * 20) * scale;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 194, 0.035)' : `${grainRgba}0.08)`;
      ctx.fillRect(0, y, size, h);
    }

    const poreCount = Math.round(220 * scale);
    for (let i = 0; i < poreCount; i++) {
      const x = fastNoise(i, 15) * size;
      const y = fastNoise(i, 23) * size;
      const len = (8 + fastNoise(i, 31) * 26) * scale;
      ctx.fillStyle = `${grainRgba}0.22)`;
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

export function createRugTexture(maxAnisotropy: number): THREE.Texture {
  return getOrCreateBaseAndRepeat('rug', 1, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#E5DDD0';
    ctx.fillRect(0, 0, size, size);

    const rowStep = Math.max(1, Math.round(2 * scale));
    for (let y = 0; y < size; y += rowStep) {
      const n = fastNoise(y, 9);
      ctx.fillStyle =
        n > 0.55
          ? 'rgba(196, 184, 166, 0.34)'
          : n > 0.25
            ? 'rgba(250, 245, 237, 0.3)'
            : 'rgba(168, 154, 136, 0.22)';
      ctx.fillRect(0, y, size, Math.max(1, Math.round(scale)));
    }

    const colStep = Math.max(2, Math.round(3 * scale));
    for (let x = 0; x < size; x += colStep) {
      ctx.fillStyle = x % (colStep * 2) === 0 ? 'rgba(176, 163, 145, 0.16)' : 'rgba(255, 250, 244, 0.1)';
      ctx.fillRect(x, 0, Math.max(1, Math.round(scale)), size);
    }

    const inset = Math.round(11 * scale);
    ctx.strokeStyle = 'rgba(148, 134, 117, 0.28)';
    ctx.lineWidth = Math.max(2, Math.round(6 * scale));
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

export function createWallArtTexture(
  maxAnisotropy: number,
  styleId: WallArtStyleId = 'bas-relief'
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`wall-art-${styleId}`, 1, maxAnisotropy, (rawSize, aniso) => {
    const size = Math.min(512, Math.max(320, rawSize));
    const scale = size / 512;
    const [canvas, ctx] = createCanvas(size);

    if (styleId === 'terracotta-sun') {
      const grad = ctx.createLinearGradient(0, 0, 0, size);
      grad.addColorStop(0, '#F5ECE0');
      grad.addColorStop(0.65, '#ECE0CF');
      grad.addColorStop(1, '#DFCBB2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Warm terracotta sun disc
      const sunGrad = ctx.createRadialGradient(
        256 * scale,
        210 * scale,
        14 * scale,
        256 * scale,
        210 * scale,
        135 * scale
      );
      sunGrad.addColorStop(0, '#CF7956');
      sunGrad.addColorStop(0.75, '#BE6847');
      sunGrad.addColorStop(1, 'rgba(190, 104, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(256 * scale, 210 * scale, 132 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Layered ochre dunes & horizon shelf
      ctx.fillStyle = '#D9B17E';
      ctx.beginPath();
      ctx.moveTo(0, 338 * scale);
      ctx.bezierCurveTo(160 * scale, 295 * scale, 350 * scale, 355 * scale, size, 315 * scale);
      ctx.lineTo(size, size);
      ctx.lineTo(0, size);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5E4234';
      ctx.fillRect(72 * scale, 368 * scale, 368 * scale, 5 * scale);
    } else if (styleId === 'nordic-grid') {
      ctx.fillStyle = '#ECEBE4';
      ctx.fillRect(0, 0, size, size);

      // Architectural slate & mist color-field blocks
      ctx.fillStyle = '#4B6375';
      ctx.fillRect(74 * scale, 78 * scale, 178 * scale, 210 * scale);

      ctx.fillStyle = '#8DA3B2';
      ctx.fillRect(268 * scale, 78 * scale, 170 * scale, 128 * scale);

      ctx.fillStyle = '#D4CBB9';
      ctx.fillRect(268 * scale, 222 * scale, 170 * scale, 212 * scale);

      ctx.fillStyle = '#2B353E';
      ctx.beginPath();
      ctx.arc(163 * scale, 366 * scale, 68 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(43, 53, 62, 0.35)';
      ctx.lineWidth = Math.max(1.5, 2 * scale);
      ctx.strokeRect(56 * scale, 56 * scale, 400 * scale, 400 * scale);
    } else if (styleId === 'kintsugi-nocturne') {
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#28221E');
      grad.addColorStop(0.55, '#1E1A17');
      grad.addColorStop(1, '#312923');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Subtle mineral monolith silhouette
      ctx.fillStyle = 'rgba(107, 90, 73, 0.34)';
      ctx.beginPath();
      ctx.arc(256 * scale, 256 * scale, 152 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Gold-leaf kintsugi fracture vein
      ctx.strokeStyle = '#D4AF6A';
      ctx.lineWidth = Math.max(2, 3.6 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(96 * scale, 392 * scale);
      ctx.bezierCurveTo(188 * scale, 310 * scale, 212 * scale, 238 * scale, 268 * scale, 218 * scale);
      ctx.bezierCurveTo(324 * scale, 198 * scale, 364 * scale, 134 * scale, 424 * scale, 108 * scale);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(212, 175, 106, 0.55)';
      ctx.lineWidth = Math.max(1.2, 1.8 * scale);
      ctx.beginPath();
      ctx.moveTo(246 * scale, 226 * scale);
      ctx.bezierCurveTo(286 * scale, 276 * scale, 336 * scale, 326 * scale, 386 * scale, 396 * scale);
      ctx.stroke();
    } else if (styleId === 'botanical-study') {
      ctx.fillStyle = '#F5F0E6';
      ctx.fillRect(0, 0, size, size);

      // Warm sage oval wash
      ctx.fillStyle = 'rgba(169, 181, 158, 0.28)';
      ctx.beginPath();
      ctx.ellipse(256 * scale, 256 * scale, 150 * scale, 190 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Delicate olive stem & leaves
      ctx.strokeStyle = '#4B5B41';
      ctx.lineWidth = Math.max(2, 3 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(184 * scale, 426 * scale);
      ctx.quadraticCurveTo(246 * scale, 265 * scale, 318 * scale, 96 * scale);
      ctx.stroke();

      const leafCoords: Array<[number, number, number]> = [
        [204, 345, -0.7],
        [232, 320, 0.65],
        [232, 265, -0.75],
        [264, 244, 0.6],
        [262, 192, -0.7],
        [292, 170, 0.55],
        [295, 128, -0.65],
      ];
      ctx.fillStyle = '#5F7354';
      leafCoords.forEach(([lx, ly, rot]) => {
        ctx.save();
        ctx.translate(lx * scale, ly * scale);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, -18 * scale, 11 * scale, 28 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (styleId === 'travertine-arch') {
      const grad = ctx.createLinearGradient(0, 0, 0, size);
      grad.addColorStop(0, '#EBE2D4');
      grad.addColorStop(1, '#DFD3C0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Nested architectural portal arches
      ctx.fillStyle = '#C9BBA6';
      ctx.beginPath();
      ctx.moveTo(116 * scale, 438 * scale);
      ctx.lineTo(116 * scale, 224 * scale);
      ctx.arc(256 * scale, 224 * scale, 140 * scale, Math.PI, 0, false);
      ctx.lineTo(396 * scale, 438 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#7A5B43';
      ctx.beginPath();
      ctx.moveTo(176 * scale, 438 * scale);
      ctx.lineTo(176 * scale, 250 * scale);
      ctx.arc(256 * scale, 250 * scale, 80 * scale, Math.PI, 0, false);
      ctx.lineTo(336 * scale, 438 * scale);
      ctx.closePath();
      ctx.fill();
    } else {
      // Default 'bas-relief'
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#F3EDE3');
      grad.addColorStop(0.55, '#ECE3D5');
      grad.addColorStop(1, '#E3D8C6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = '#DFD4C2';
      ctx.beginPath();
      ctx.moveTo(86 * scale, 418 * scale);
      ctx.bezierCurveTo(
        92 * scale,
        210 * scale,
        195 * scale,
        142 * scale,
        276 * scale,
        166 * scale
      );
      ctx.bezierCurveTo(
        348 * scale,
        188 * scale,
        392 * scale,
        278 * scale,
        396 * scale,
        418 * scale
      );
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(163, 144, 121, 0.42)';
      ctx.beginPath();
      ctx.ellipse(314 * scale, 304 * scale, 88 * scale, 114 * scale, -0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(48, 40, 34, 0.82)';
      ctx.lineWidth = Math.max(2, 3.2 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(132 * scale, 356 * scale);
      ctx.bezierCurveTo(
        178 * scale,
        226 * scale,
        258 * scale,
        184 * scale,
        328 * scale,
        216 * scale
      );
      ctx.bezierCurveTo(
        376 * scale,
        238 * scale,
        390 * scale,
        304 * scale,
        364 * scale,
        374 * scale
      );
      ctx.stroke();

      ctx.strokeStyle = 'rgba(84, 70, 56, 0.45)';
      ctx.lineWidth = Math.max(1, 1.4 * scale);
      ctx.beginPath();
      ctx.moveTo(104 * scale, 418 * scale);
      ctx.lineTo(408 * scale, 418 * scale);
      ctx.stroke();
    }

    // Fine mineral canvas / plaster impasto grain across all editions
    for (let i = 0; i < 48; i++) {
      const rx = (64 + fastNoise(i, 12) * 360) * scale;
      const ry = (64 + fastNoise(i, 21) * 360) * scale;
      const rw = (18 + fastNoise(i, 33) * 48) * scale;
      const rh = (3 + fastNoise(i, 44) * 7) * scale;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255, 250, 244, 0.14)' : 'rgba(92, 78, 62, 0.08)';
      ctx.fillRect(rx, ry, rw, rh);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createCeramicPlateTexture(
  variant: 'terracotta' | 'limestone' | 'charcoal',
  maxAnisotropy: number
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`ceramic-plate-${variant}`, 1, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);

    const palettes = {
      terracotta: { base: '#B87255', rim: '#8F5037', ring: 'rgba(246, 232, 216, 0.35)' },
      limestone: { base: '#EAE1D2', rim: '#C8BCA8', ring: 'rgba(96, 82, 66, 0.32)' },
      charcoal: { base: '#3A3633', rim: '#24211F', ring: 'rgba(208, 174, 112, 0.48)' },
    }[variant];

    const rad = ctx.createRadialGradient(size * 0.5, size * 0.5, 6 * scale, size * 0.5, size * 0.5, size * 0.5);
    rad.addColorStop(0, palettes.base);
    rad.addColorStop(0.78, palettes.base);
    rad.addColorStop(1, palettes.rim);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, size, size);

    // Concentric pottery wheel throwing rings
    ctx.strokeStyle = palettes.ring;
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    [0.18, 0.32, 0.44].forEach((r) => {
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, size * r, 0, Math.PI * 2);
      ctx.stroke();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createTapestryTexture(
  baseHex: string,
  maxAnisotropy: number
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`tapestry-${baseHex}`, 1, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Geometric woven relief blocks
    ctx.fillStyle = 'rgba(130, 102, 76, 0.28)';
    ctx.fillRect(28 * scale, 34 * scale, 200 * scale, 72 * scale);

    ctx.fillStyle = 'rgba(54, 43, 35, 0.35)';
    ctx.beginPath();
    ctx.arc(128 * scale, 152 * scale, 58 * scale, Math.PI, 0, false);
    ctx.lineTo(186 * scale, 224 * scale);
    ctx.lineTo(70 * scale, 224 * scale);
    ctx.closePath();
    ctx.fill();

    // Loom warp/weft horizontal ribbing
    const step = Math.max(2, Math.round(3 * scale));
    for (let y = 0; y < size; y += step) {
      ctx.fillStyle = y % (step * 2) === 0 ? 'rgba(255, 250, 242, 0.14)' : 'rgba(42, 34, 28, 0.08)';
      ctx.fillRect(0, y, size, Math.max(1, Math.round(scale)));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createPlasterTexture(maxAnisotropy: number, repeat = 3): THREE.Texture {
  return getOrCreateBaseAndRepeat('plaster', repeat, maxAnisotropy, (size, aniso) => {
    const texSize = Math.min(256, Math.max(128, Math.round(size * 0.5)));
    const data = new Uint8Array(texSize * texSize * 4);
    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const idx = (y * texSize + x) * 4;
        const cloud =
          Math.sin(x * 0.045 + Math.cos(y * 0.035) * 1.6) * 4 +
          Math.cos(y * 0.055 - Math.sin(x * 0.03) * 1.4) * 3.5;
        const sand = (fastNoise(x, y) - 0.5) * 6;
        const v = Math.max(212, Math.min(248, Math.round(240 + cloud + sand)));
        data[idx] = v;
        data[idx + 1] = Math.max(206, v - 2);
        data[idx + 2] = Math.max(200, v - 5);
        data[idx + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createOakParquetTexture(maxAnisotropy: number, repeat = 5): THREE.Texture {
  return getOrCreateBaseAndRepeat('oak-parquet', repeat, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#9D7751';
    ctx.fillRect(0, 0, size, size);

    const plankHeight = Math.round(32 * scale);
    for (let row = 0; row < 8; row++) {
      const yStart = row * plankHeight;
      const toneShift = Math.round((fastNoise(row, 3) - 0.5) * 16);
      ctx.fillStyle = `rgb(${156 + toneShift}, ${118 + toneShift}, ${80 + Math.floor(toneShift * 0.7)})`;
      ctx.fillRect(0, yStart, size, plankHeight);

      for (let y = yStart; y < yStart + plankHeight; y++) {
        const grain = Math.sin((y / scale) * 0.3 + row * 1.3 + Math.sin(y * 0.06) * 1.5) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(62, 38, 18, ${0.05 + grain * 0.13})`;
        ctx.fillRect(0, y, size, 1);
      }

      ctx.fillStyle = 'rgba(42, 26, 12, 0.3)';
      ctx.fillRect(0, yStart, size, Math.max(1, Math.round(scale)));

      const jointX = Math.round(((row * 96 + 32) * scale) % size);
      ctx.fillRect(jointX, yStart, Math.max(1, Math.round(scale)), plankHeight);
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

export function createBasaltTexture(maxAnisotropy: number, repeat = 5): THREE.Texture {
  return getOrCreateBaseAndRepeat('basalt', repeat, maxAnisotropy, (size, aniso) => {
    const scale = size / 256;
    const [canvas, ctx] = createCanvas(size);
    ctx.fillStyle = '#3C3A38';
    ctx.fillRect(0, 0, size, size);

    const speckCount = Math.round(420 * scale);
    for (let i = 0; i < speckCount; i++) {
      const x = fastNoise(i, 5) * size;
      const y = fastNoise(i, 13) * size;
      const r = Math.max(1, (1 + (i % 3)) * scale);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 90, 88, 0.2)' : 'rgba(28, 27, 26, 0.24)';
      ctx.fillRect(x, y, r, r);
    }

    ctx.strokeStyle = 'rgba(22, 21, 20, 0.35)';
    ctx.lineWidth = Math.max(1, Math.round(scale));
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

export function createAlabasterTexture(maxAnisotropy: number, repeat = 4): THREE.Texture {
  return getOrCreateBaseAndRepeat('alabaster', repeat, maxAnisotropy, (size, aniso) => {
    const texSize = Math.min(256, Math.max(128, Math.round(size * 0.5)));
    const data = new Uint8Array(texSize * texSize * 4);
    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const idx = (y * texSize + x) * 4;
        const m = Math.sin(x * 0.065 + y * 0.045) * 4 + (fastNoise(x, y) - 0.5) * 6;
        const v = Math.max(212, Math.min(246, Math.round(234 + m)));
        data[idx] = v;
        data[idx + 1] = v - 2;
        data[idx + 2] = v - 6;
        data[idx + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

/**
 * Fast DataTexture heightmaps for `bumpMap` (linear NoColorSpace).
 * Generates crisp micro-relief and shares across repeat scales.
 */
export function createBumpTexture(
  kind: 'plaster' | 'boucle' | 'wood' | 'stone' | 'rug',
  maxAnisotropy: number,
  repeat = 4
): THREE.Texture {
  return getOrCreateBaseAndRepeat(`bump:${kind}`, repeat, maxAnisotropy, (size, aniso) => {
    const texSize = Math.min(256, Math.max(128, Math.round(size * 0.5)));
    const half = texSize >> 1;
    const data = new Uint8Array(texSize * texSize * 4);

    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const idx = (y * texSize + x) * 4;
        let v = 128;
        if (kind === 'boucle') {
          const loop = fastNoise(x >> 1, y >> 1) * 125 + fastNoise(x, y) * 55;
          v = Math.round(60 + loop * 0.8);
        } else if (kind === 'rug') {
          const rib = (y & 1) === 0 ? 170 : 90;
          v = Math.round(rib + (fastNoise(x >> 1, y) - 0.5) * 45);
        } else if (kind === 'wood') {
          const g = Math.sin(y * 0.22 + Math.sin(y * 0.05) * 2.2) * 0.5 + 0.5;
          v = Math.round(92 + g * 88 + (fastNoise(x >> 2, y) - 0.5) * 18);
        } else if (kind === 'stone') {
          const grout =
            y <= 1 ||
            Math.abs(y - half) <= 1 ||
            (y < half && (x <= 1 || Math.abs(x - half) <= 1)) ||
            (y >= half && (Math.abs(x - (half >> 1)) <= 1 || Math.abs(x - (half + (half >> 1))) <= 1));
          if (grout) {
            v = 40;
          } else {
            const pit = fastNoise(x, y) > 0.94 ? -52 : 0;
            v = Math.max(24, Math.min(236, Math.round(134 + Math.sin(y * 0.14) * 14 + pit)));
          }
        } else {
          v = Math.round(112 + fastNoise(x, y) * 34);
        }
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    return texture;
  });
}

export function createContactShadowTexture(): THREE.Texture {
  const key = 'contact-shadow-radial';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 96;
  const [canvas, ctx] = createCanvas(size);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, size * 0.08, half, half, half);
  grad.addColorStop(0, 'rgba(24, 19, 14, 0.42)');
  grad.addColorStop(0.45, 'rgba(24, 19, 14, 0.22)');
  grad.addColorStop(0.8, 'rgba(24, 19, 14, 0.06)');
  grad.addColorStop(1, 'rgba(24, 19, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  textureCache.set(key, texture);
  return texture;
}
