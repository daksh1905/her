import * as THREE from 'three';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createGlowSpriteTexture(innerColor = '#ffffff', outerColor = 'rgba(255,150,210,0)') {
  const c = createCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, 'rgba(255,220,245,0.85)');
  g.addColorStop(0.6, 'rgba(255,120,195,0.28)');
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeartSpriteTexture() {
  const c = createCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.save();
  ctx.translate(64, 68);
  ctx.shadowColor = '#ff5ea8';
  ctx.shadowBlur = 18;
  const g = ctx.createLinearGradient(0, -40, 0, 42);
  g.addColorStop(0, '#ffd4e8');
  g.addColorStop(0.5, '#ff5ea8');
  g.addColorStop(1, '#d92678');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(-48, 4, -50, -34, -22, -38);
  ctx.bezierCurveTo(-8, -40, 0, -24, 0, -18);
  ctx.bezierCurveTo(0, -24, 8, -40, 22, -38);
  ctx.bezierCurveTo(50, -34, 48, 4, 0, 34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodPlankTexture(base = '#5a3b2a', stripe = '#3d2518', light = '#7a5239') {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const ph = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * ph;
    ctx.fillStyle = i % 2 === 0 ? base : light;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, y, 512, ph);
    ctx.globalAlpha = 1;

    // wood grain lines
    for (let g = 0; g < 16; g++) {
      ctx.strokeStyle = g % 3 === 0 ? light : stripe;
      ctx.globalAlpha = 0.16 + Math.random() * 0.14;
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      const gy = y + Math.random() * ph;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (Math.random() - 0.5) * 8, 340, gy + (Math.random() - 0.5) * 8, 512, gy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // seam
    ctx.fillStyle = '#24140d';
    ctx.fillRect(0, y, 512, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSandTexture() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d7b59a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.9 + 0.4;
    const bright = Math.random() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,235,220,0.16)' : 'rgba(130,88,75,0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // gentle wind ripples
  for (let i = 0; i < 16; i++) {
    const y = i * 32 + 12;
    ctx.strokeStyle = 'rgba(255,235,220,0.08)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + 10, 340, y - 10, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWelcomeBannerTexture(subtitle = 'Welcome', title = 'My Love & Me') {
  const c = createCanvas(1024, 340);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 340);

  // Dark rich wooden/velvet plaque
  const pad = 22;
  ctx.save();
  ctx.shadowColor = 'rgba(255, 190, 120, 0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(28, 16, 42, 0.94)';
  roundRect(ctx, pad, pad, 1024 - pad * 2, 340 - pad * 2, 36);
  ctx.fill();
  ctx.restore();

  // Golden border
  const borderGrad = ctx.createLinearGradient(0, 0, 1024, 340);
  borderGrad.addColorStop(0, '#ffd89b');
  borderGrad.addColorStop(0.5, '#ff9ecb');
  borderGrad.addColorStop(1, '#ffd89b');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 8;
  roundRect(ctx, pad + 8, pad + 8, 1024 - (pad + 8) * 2, 340 - (pad + 8) * 2, 28);
  ctx.stroke();

  // Subtitle
  ctx.fillStyle = '#ffd59c';
  ctx.textAlign = 'center';
  ctx.font = 'italic 54px "Playfair Display", Georgia, serif';
  ctx.shadowColor = '#ffb347';
  ctx.shadowBlur = 16;
  ctx.fillText(subtitle, 512, 118);

  // Main title
  ctx.fillStyle = '#fff5f9';
  ctx.font = '600 84px "Playfair Display", Georgia, serif';
  ctx.shadowColor = '#ff7eb3';
  ctx.shadowBlur = 22;
  ctx.fillText(title, 512, 224);

  // Tiny hearts ornament
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ff85b3';
  ctx.font = '44px serif';
  ctx.fillText('♥', 112, 185);
  ctx.fillText('♥', 912, 185);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNeonSignTexture(text, color = '#ff85c0', glow = '#ff2a85', width = 1024, height = 256, fontStyle = 'italic 128px "Great Vibes", "Brush Script MT", cursive') {
  const c = createCanvas(width, height);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = fontStyle;

  // Outer glow passes
  ctx.strokeStyle = glow;
  ctx.lineWidth = 10;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 42;
  ctx.strokeText(text, width / 2, height / 2 + 6);

  ctx.shadowBlur = 22;
  ctx.fillStyle = color;
  ctx.fillText(text, width / 2, height / 2 + 6);

  // Bright tube core
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fff4fa';
  ctx.fillText(text, width / 2, height / 2 + 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDomeTexture() {
  const c = createCanvas(1024, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#070618');
  g.addColorStop(0.28, '#140f36');
  g.addColorStop(0.50, '#2a1852');
  g.addColorStop(0.62, '#472162');
  g.addColorStop(0.72, '#1f234c');
  g.addColorStop(1.0, '#081126');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle nebula clouds
  for (let i = 0; i < 6; i++) {
    const nx = Math.random() * 1024;
    const ny = 100 + Math.random() * 180;
    const nr = 110 + Math.random() * 140;
    const ng = ctx.createRadialGradient(nx, ny, 10, nx, ny, nr);
    const col = i % 2 === 0 ? 'rgba(255,105,180,0.08)' : 'rgba(120,140,255,0.09)';
    ng.addColorStop(0, col);
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Stars
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 300;
    const r = Math.random() * 1.6 + 0.3;
    const alpha = 0.35 + Math.random() * 0.65;
    ctx.fillStyle = i % 9 === 0 ? `rgba(255,215,240,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlaceholderPhotoTexture(photoConfig, index) {
  const c = createCanvas(720, 540);
  const ctx = c.getContext('2d');
  const [c1, c2, c3] = photoConfig.palette || ['#ff7eb3', '#7f53ac', '#2b1055'];

  const bg = ctx.createLinearGradient(0, 0, 720, 540);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 540);

  // Soft glowing bokeh circles
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 720;
    const y = Math.random() * 540;
    const r = 24 + Math.random() * 72;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle Polaroid-style inner frame
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 664, 484);

  // Cute silhouette couple / symbol artwork
  ctx.save();
  ctx.translate(360, 215);
  ctx.fillStyle = 'rgba(255,248,252,0.92)';
  ctx.shadowColor = 'rgba(255,255,255,0.65)';
  ctx.shadowBlur = 24;

  const sym = photoConfig.symbol || 'heart';
  if (sym === 'heart') {
    drawHeartPath(ctx, 0, 6, 1.35);
    ctx.fill();
  } else if (sym === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(22, -14, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = '40px serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 44, -22);
    ctx.fillText('✧', -52, 24);
  } else if (sym === 'ring') {
    ctx.strokeStyle = 'rgba(255,245,250,0.95)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(-22, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
  } else if (sym === 'infinity') {
    ctx.font = '126px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('∞', 0, 8);
  } else {
    ctx.font = '92px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym === 'sparkles' ? '✨' : '★', 0, 4);
  }
  ctx.restore();

  // Memory number badge
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`MEMORY 0${index + 1}`, 360, 342);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.font = '600 40px "Playfair Display", Georgia, serif';
  ctx.fillText(photoConfig.title, 360, 398);

  // Subtitle
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,240,248,0.88)';
  ctx.font = 'italic 25px "Playfair Display", Georgia, serif';
  ctx.fillText(photoConfig.subtitle, 360, 442);

  // Tiny hint to replace
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Drop /public/photos/${photoConfig.id}.jpg to replace`, 360, 488);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function loadGalleryPhotoTexture(photoConfig, index, onUpdate) {
  const placeholder = createPlaceholderPhotoTexture(photoConfig, index);
  const fallbackDataUrl = placeholder.image ? placeholder.image.toDataURL('image/png') : '';
  const loader = new THREE.TextureLoader();
  loader.load(
    photoConfig.src,
    (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      // Cover-crop center preserving aspect ratio (4:3 frame)
      const img = loaded.image;
      if (img && img.width && img.height) {
        const frameAspect = 4 / 3;
        const imgAspect = img.width / img.height;
        if (imgAspect > frameAspect) {
          const ratio = frameAspect / imgAspect;
          loaded.repeat.set(ratio, 1);
          loaded.offset.set((1 - ratio) / 2, 0);
        } else {
          const ratio = imgAspect / frameAspect;
          loaded.repeat.set(1, ratio);
          loaded.offset.set(0, (1 - ratio) / 2);
        }
      }
      onUpdate(loaded, photoConfig.src);
    },
    undefined,
    () => {
      // Keep gorgeous placeholder when user hasn't dropped their photo yet
      onUpdate(null, fallbackDataUrl);
    }
  );
  return { texture: placeholder, fallbackDataUrl };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeartPath(ctx, cx, cy, scale = 1) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + 44 * scale);
  ctx.bezierCurveTo(cx - 58 * scale, cy + 4 * scale, cx - 58 * scale, cy - 46 * scale, cx - 26 * scale, cy - 48 * scale);
  ctx.bezierCurveTo(cx - 6 * scale, cy - 48 * scale, cx, cy - 28 * scale, cx, cy - 20 * scale);
  ctx.bezierCurveTo(cx, cy - 28 * scale, cx + 6 * scale, cy - 48 * scale, cx + 26 * scale, cy - 48 * scale);
  ctx.bezierCurveTo(cx + 58 * scale, cy - 46 * scale, cx + 58 * scale, cy + 4 * scale, cx, cy + 44 * scale);
  ctx.closePath();
}

