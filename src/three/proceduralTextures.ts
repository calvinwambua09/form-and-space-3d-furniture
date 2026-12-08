import * as THREE from 'three';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

export function createTravertineTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#E8E0D2';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 0.5 + Math.cos(y * 0.14) * 0.5;
    const alpha = 0.035 + Math.abs(wave) * 0.055;
    ctx.fillStyle = wave > 0 ? `rgba(186, 171, 150, ${alpha})` : `rgba(250, 246, 238, ${alpha})`;
    ctx.fillRect(0, y, 512, 2);
  }

  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const w = 2 + (i % 9);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(135, 121, 104, 0.14)' : 'rgba(255, 252, 246, 0.16)';
    ctx.fillRect(x, y, w, 1.5);
  }

  ctx.strokeStyle = 'rgba(148, 136, 121, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createBoucleTexture(
  baseHex: string,
  accentHex: string,
  maxAnisotropy: number,
  repeat = 6
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2800; i++) {
    const x = (i * 37 + (i % 7) * 11) % 256;
    const y = (i * 61 + (i % 5) * 13) % 256;
    const r = 0.9 + (i % 3) * 0.55;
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
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createWalnutTexture(
  maxAnisotropy: number,
  baseHex = '#4E3829',
  grainRgba = 'rgba(28, 18, 12, '
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const grain = Math.sin(y * 0.08 + Math.sin(y * 0.015) * 3) * 0.5 + 0.5;
    ctx.fillStyle = `${grainRgba}${0.1 + grain * 0.22})`;
    ctx.fillRect(0, y, 512, 1.5);
  }

  for (let i = 0; i < 480; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 512;
    const len = 18 + (i % 38);
    ctx.fillStyle = `${grainRgba}0.24)`;
    ctx.fillRect(x, y, len, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createRugTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#E5DDD0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven weft rows
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(205, 195, 179, 0.35)' : 'rgba(252, 248, 242, 0.28)';
    ctx.fillRect(0, y, 512, 2);
  }

  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = 'rgba(182, 170, 154, 0.16)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Minimalist architectural border inset
  ctx.strokeStyle = 'rgba(148, 134, 117, 0.25)';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, 468, 468);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createWallArtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#F3EDE3';
  ctx.fillRect(0, 0, 512, 512);

  // Minimalist sculptural geometric plaster relief
  ctx.fillStyle = '#E4DBCD';
  ctx.beginPath();
  ctx.arc(256, 290, 148, Math.PI, 0, false);
  ctx.lineTo(404, 430);
  ctx.lineTo(108, 430);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#D5C9B7';
  ctx.beginPath();
  ctx.arc(256, 210, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 446);
  ctx.lineTo(392, 446);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createPlasterTexture(maxAnisotropy: number, repeat = 3): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#FAFAFA';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle hand-troweled mineral plaster tonal modulation (neutral white-gray so any paint color tints cleanly)
  for (let i = 0; i < 420; i++) {
    const x = (i * 89) % 512;
    const y = (i * 149) % 512;
    const w = 24 + (i % 46);
    const h = 14 + (i % 28);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(222, 222, 222, 0.22)' : 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x, y, w, h);
  }

  for (let i = 0; i < 900; i++) {
    const x = (i * 53) % 512;
    const y = (i * 113) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(195, 195, 195, 0.14)' : 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createOakParquetTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#9D7751';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 64;
  for (let row = 0; row < 8; row++) {
    const yStart = row * plankHeight;
    const toneShift = (row % 3) * 7 - 7;
    ctx.fillStyle = `rgb(${156 + toneShift}, ${118 + toneShift}, ${80 + Math.floor(toneShift * 0.7)})`;
    ctx.fillRect(0, yStart, 512, plankHeight);

    for (let y = yStart; y < yStart + plankHeight; y++) {
      const grain = Math.sin(y * 0.16 + row * 1.3) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(62, 38, 18, ${0.06 + grain * 0.13})`;
      ctx.fillRect(0, y, 512, 1);
    }

    ctx.fillStyle = 'rgba(42, 26, 12, 0.28)';
    ctx.fillRect(0, yStart, 512, 2);

    const jointX = ((row * 192 + 64) % 512);
    ctx.fillRect(jointX, yStart, 2, plankHeight);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createBasaltTexture(maxAnisotropy: number, repeat = 5): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#3C3A38';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1200; i++) {
    const x = (i * 67) % 512;
    const y = (i * 127) % 512;
    const r = 1 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 90, 88, 0.2)' : 'rgba(28, 27, 26, 0.24)';
    ctx.fillRect(x, y, r, r);
  }

  ctx.strokeStyle = 'rgba(22, 21, 20, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createAlabasterTexture(maxAnisotropy: number, repeat = 4): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#F2EFEA';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 600; i++) {
    const x = (i * 83) % 512;
    const y = (i * 131) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 212, 202, 0.22)' : 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(x, y, 16, 12);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

