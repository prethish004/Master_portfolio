import * as THREE from 'three';

/**
 * Generates a subtle architectural limewash / matte plaster micro-grain bump texture.
 */
export function createPlasterBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic pseudo-noise so renders stay consistent
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < data.length; i += 4) {
    const base = 128 + (rand() - 0.5) * 26;
    data[i] = base;
    data[i + 1] = base;
    data[i + 2] = base;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // Subtle trowel strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 6;
  for (let s = 0; s < 24; s++) {
    ctx.beginPath();
    const x = rand() * size;
    const y = rand() * size;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 25, y - 10, x + 55, y + 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Generates a tactile birch/oak wood grain bump texture for floors, desk, and timber slats.
 */
export function createWoodGrainBumpTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);

  let seed = 4201;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 160; i++) {
    const x = rand() * w;
    const shade = Math.floor(104 + rand() * 48);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.lineWidth = 0.8 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) {
      const wobble = Math.sin(y * 0.02 + i) * 2.2;
      ctx.lineTo(x + wobble, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a soft elliptical contact-shadow / ambient occlusion decal texture.
 */
export function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.06,
    size * 0.5,
    size * 0.5,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(34, 26, 18, 0.36)');
  grad.addColorStop(0.55, 'rgba(34, 26, 18, 0.14)');
  grad.addColorStop(1, 'rgba(34, 26, 18, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft sunlit window light-pool gradient projected on the wooden studio floor.
 */
export function createWindowSunbeamTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(255, 244, 214, 0.32)');
  grad.addColorStop(0.55, 'rgba(255, 244, 214, 0.14)');
  grad.addColorStop(1, 'rgba(255, 244, 214, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 18, w, h - 36);

  // Subtle mullion shadow bars across the floor sunbeam
  ctx.fillStyle = 'rgba(0, 0, 0, 0.0)';
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(0, h * 0.33 - 4, w, 8);
  ctx.fillRect(0, h * 0.66 - 4, w, 8);
  ctx.fillRect(w * 0.44 - 3, 0, 6, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}


/**
 * Generates a rich, photorealistic Deep-Space Observatory / Milky Way Galaxy skybox texture
 * using true obsidian-carbon space, warm bronze-gold stardust, and subtle deep sea-teal cosmic gas
 * (zero purple/violet neon).
 */
export function createDeepSpaceGalaxyTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 1. Pure Venom-Black Deep Space Gradient (Zero brown/sepia, zero purple!)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#010102');
  bg.addColorStop(0.5, '#030406');
  bg.addColorStop(1, '#010102');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  let seed = 88421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 2. Ultra-Subtle Obsidian Cosmic Depth (Keeps background pure Venom Black while adding depth)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const drawCloud = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    angle: number,
    innerColor: string,
    midColor: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    const cx = t * w;
    const cy = h * 0.5 + Math.sin(t * Math.PI * 2) * h * 0.14 + (rand() - 0.5) * 60;
    drawCloud(
      cx,
      cy,
      140 + rand() * 140,
      55 + rand() * 55,
      -0.2 + (rand() - 0.5) * 0.3,
      'rgba(22, 30, 38, 0.08)',
      'rgba(10, 14, 18, 0.03)'
    );
  }
  ctx.restore();

  // 3. Multi-Scale Spectral Starfield (Warm Gold, Pure Starlight Ivory, Ice Cyan, Coral Giants)
  const starColors = [
    '#fff9ee',
    '#ffffff',
    '#ffe4b8',
    '#cdebf7',
    '#f4c298',
    '#e8f1f8',
  ];

  // Dense fine background stardust
  for (let s = 0; s < 1500; s++) {
    const sx = rand() * w;
    // Slightly concentrate stars near the galactic band
    const bandBias = rand() < 0.45
      ? h * 0.48 + Math.sin((sx / w) * Math.PI * 2) * h * 0.16 + (rand() - 0.5) * h * 0.28
      : rand() * h;
    const sy = Math.max(4, Math.min(h - 4, bandBias));
    const r = 0.4 + Math.pow(rand(), 3) * 1.25;
    const alpha = 0.26 + rand() * 0.74;

    ctx.fillStyle = starColors[Math.floor(rand() * starColors.length)];
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hero bright beacon stars with subtle soft optical halo
  ctx.globalAlpha = 1;
  for (let b = 0; b < 36; b++) {
    const bx = rand() * w;
    const by = 24 + rand() * (h - 48);
    const col = starColors[Math.floor(rand() * starColors.length)];
    const haloR = 3 + rand() * 5;
    const hg = ctx.createRadialGradient(bx, by, 0, bx, by, haloR);
    hg.addColorStop(0, col);
    hg.addColorStop(0.28, 'rgba(255, 244, 224, 0.45)');
    hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(bx, by, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates dark architectural slate tile albedo & bump textures for the
 * Orbital Observatory Deck cantilevered perimeter terrace.
 */
export function createSlateDeckTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Base dark slate grout
  ctx.fillStyle = '#0c0f14';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);

  // 4x4 large-format matte charcoal slate slabs
  const cols = 4;
  const rows = 4;
  const tileW = size / cols;
  const tileH = size / rows;
  const grout = 4;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = c * tileW + grout * 0.5;
      const ty = r * tileH + grout * 0.5;
      const tw = tileW - grout;
      const th = tileH - grout;

      const v = Math.floor(26 + rand() * 14);
      const bTint = Math.floor(v + 6 + rand() * 5);
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${bTint})`;
      ctx.fillRect(tx, ty, tw, th);

      const bv = Math.floor(148 + rand() * 26);
      bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bCtx.fillRect(tx, ty, tw, th);

      // Subtle mineral veining & brushed reflection streaks per slab
      for (let s = 0; s < 14; s++) {
        const sx = tx + rand() * tw;
        const sy = ty + rand() * th;
        const sw = 12 + rand() * 44;
        const sh = 1 + rand() * 3;
        ctx.fillStyle =
          rand() > 0.5
            ? `rgba(185, 200, 220, ${(0.02 + rand() * 0.035).toFixed(3)})`
            : `rgba(6, 8, 12, ${(0.08 + rand() * 0.1).toFixed(3)})`;
        ctx.fillRect(sx, sy, Math.min(sw, tx + tw - sx), sh);

        bCtx.fillStyle =
          rand() > 0.5 ? 'rgba(205,205,205,0.12)' : 'rgba(90,90,90,0.14)';
        bCtx.fillRect(sx, sy, Math.min(sw, tx + tw - sx), sh);
      }

      // Subtle top-left bevel highlight on tile edge
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.055)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 3.2);
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 3.2);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates a rich crimson-charcoal-gold woven Persian rug texture for the
 * studio center beneath the holographic architecture table.
 */
export function createPersianRugTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep crimson wool field
  ctx.fillStyle = '#4e1418';
  ctx.fillRect(0, 0, w, h);

  // Outer charcoal & warm gold ornamental borders
  ctx.strokeStyle = '#1d1516';
  ctx.lineWidth = 26;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.strokeStyle = '#b98648';
  ctx.lineWidth = 5;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  ctx.strokeStyle = '#7c2225';
  ctx.lineWidth = 12;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = '#d4a362';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 60, w - 120, h - 120);

  // Repeating geometric border medallions
  ctx.fillStyle = '#c8924f';
  for (let x = 24; x <= w - 24; x += 22) {
    ctx.fillRect(x - 3, 14, 6, 8);
    ctx.fillRect(x - 3, h - 22, 6, 8);
  }
  for (let y = 24; y <= h - 24; y += 22) {
    ctx.fillRect(14, y - 3, 8, 6);
    ctx.fillRect(w - 22, y - 3, 8, 6);
  }

  // Center diamond medallion in navy/gold/crimson
  const cx = w / 2;
  const cy = h / 2;
  const drawDiamond = (rx: number, ry: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  };

  drawDiamond(118, 76, '#1f171b', '#c99352');
  drawDiamond(82, 52, '#691b20', '#d8aa6a');
  drawDiamond(42, 26, '#232028', '#e5be7e');

  // Subtle woven fabric noise
  let seed = 3191;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    const px = rand() * w;
    const py = rand() * h;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(255, 224, 180, 0.05)' : 'rgba(10, 6, 6, 0.08)';
    ctx.fillRect(px, py, 2, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
