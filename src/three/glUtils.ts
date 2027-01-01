import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Detects software WebGL renderers (SwiftShader, llvmpipe, WARP) from the GPU
 * renderer string so we tune rendering cost (pixel ratio, shadows, antialias,
 * frame pacing) without changing scene content, models, or lighting ratios.
 */
export const isSoftwareGl: boolean = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

export function createStudioRenderer(options: {
  width: number;
  height: number;
  alpha?: boolean;
  preserveDrawingBuffer?: boolean;
}): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: options.alpha ?? false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.setSize(options.width, options.height, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  intensity = 0.44
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const tex = pmrem.fromScene(room, 0.04).texture;
  scene.environment = tex;
  scene.environmentIntensity = intensity;
  room.dispose();
  pmrem.dispose();
  return tex;
}

export function addStudioLighting(
  scene: THREE.Scene,
  opts?: { shadowBounds?: number; warmDark?: boolean }
) {
  const d = opts?.shadowBounds ?? 6;
  const dark = opts?.warmDark ?? false;

  const hemi = new THREE.HemisphereLight(
    dark ? 0xffdfb0 : 0xfff0d4,
    dark ? 0x26120a : 0x5c3a24,
    dark ? 0.58 : 0.72
  );
  hemi.position.set(0, 12, 0);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffdfb0, dark ? 2.1 : 1.9);
  key.position.set(6.0, 9.5, 5.8);
  key.castShadow = !isSoftwareGl;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 28;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const rim = new THREE.DirectionalLight(dark ? 0xffb857 : 0xffe4b8, dark ? 1.35 : 0.85);
  rim.position.set(-5.8, 4.5, -5.0);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xf6be82, dark ? 0.48 : 0.38);
  fill.position.set(-4.8, -1.0, 4.2);
  scene.add(fill);
}

/**
 * Schedules a callback after software WebGL completes its command fence so
 * main thread & UI rendering never stall under SwiftShader/llvmpipe.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
  pauseMs = 80
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl.fenceSync) {
    registerTimer(window.setTimeout(cb, pauseMs));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 6));
    } else {
      if (sync) gl.deleteSync(sync);
      registerTimer(window.setTimeout(cb, pauseMs));
    }
  };
  registerTimer(window.setTimeout(poll, 6));
}

export function disposeSceneResources(
  scene: THREE.Scene,
  opts?: { disposeEnvironment?: boolean }
) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        materials.add(m);
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && 'isTexture' in val) {
            textures.add(val as THREE.Texture);
          }
        }
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
  if (opts?.disposeEnvironment !== false && scene.environment) {
    scene.environment.dispose();
  }
}

// --- Procedural CanvasTexture Generators (zero external image files) ---

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createCocoaBumpTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 105 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createFoilBumpTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 99;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  // Crinkled foil diamond facets
  for (let i = 0; i < 160; i++) {
    const cx = rand() * 256;
    const cy = rand() * 256;
    const r = 10 + rand() * 28;
    const shade = 70 + Math.floor(rand() * 125);
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.48)`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.6);
    ctx.lineTo(cx + r * 0.7, cy);
    ctx.lineTo(cx + r * 0.1, cy + r * 0.7);
    ctx.lineTo(cx - r * 0.65, cy + r * 0.1);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createBerrySwirlTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f8e9d6';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18; i++) {
    const yBase = (i / 18) * 560 - 24;
    ctx.beginPath();
    ctx.moveTo(-20, yBase);
    for (let x = 0; x <= 532; x += 24) {
      const wave = Math.sin(x * 0.017 + i * 0.8) * 34 + Math.cos(x * 0.032 - i) * 14;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.strokeStyle = i % 3 === 0 ? '#b73241' : i % 3 === 1 ? '#d76374' : '#e89ca4';
    ctx.lineWidth = 10 + (i % 4) * 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createWoodPlinthTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#8d5f39';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const tone = Math.sin(y * 0.055) * 14 + Math.sin(y * 0.21) * 7 + Math.cos(y * 0.02) * 8;
    ctx.fillStyle = `rgb(${Math.round(138 + tone)},${Math.round(92 + tone * 0.72)},${Math.round(56 + tone * 0.5)})`;
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createSleeveLabelTexture(
  title: string,
  subtitle: string,
  accentHex = '#c87a24',
  bgHex = '#f5e6cb',
  maxAniso = 4,
  inkHex = '#26140d',
  subInkHex = '#5d3620',
  canvasWidth = 512,
  canvasHeight = 320
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(canvasWidth, canvasHeight);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const pad = Math.round(Math.min(canvasWidth, canvasHeight) * 0.065);
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const isPortrait = canvasHeight > canvasWidth;

  // Inner embossed gold border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = Math.max(6, Math.round(pad * 0.35));
  ctx.strokeRect(pad, pad, canvasWidth - pad * 2, canvasHeight - pad * 2);

  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = inkHex === '#26140d' ? 'rgba(43, 21, 13, 0.32)' : 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad + 12, pad + 12, canvasWidth - (pad + 12) * 2, canvasHeight - (pad + 12) * 2);
  ctx.setLineDash([]);

  // Title
  ctx.fillStyle = inkHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titleSize = isPortrait ? Math.round(canvasWidth * 0.19) : Math.round(canvasHeight * 0.18);
  ctx.font = `700 ${titleSize}px Georgia, serif`;
  ctx.fillText(title, cx, cy - (isPortrait ? 38 : 28));

  // Rule
  ctx.fillStyle = accentHex;
  const ruleW = Math.round(canvasWidth * 0.44);
  ctx.fillRect(cx - ruleW / 2, cy + (isPortrait ? 12 : 18), ruleW, 5);

  // Subtitle
  ctx.fillStyle = subInkHex;
  const subSize = isPortrait ? Math.round(canvasWidth * 0.072) : Math.round(canvasHeight * 0.075);
  ctx.font = `700 ${subSize}px system-ui, sans-serif`;
  ctx.fillText(subtitle.toUpperCase(), cx, cy + (isPortrait ? 56 : 58));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 118);
  grad.addColorStop(0, 'rgba(28, 14, 8, 0.56)');
  grad.addColorStop(0.55, 'rgba(28, 14, 8, 0.22)');
  grad.addColorStop(1, 'rgba(28, 14, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createSquareStampTexture(
  label: string,
  sub: string,
  bgHex = '#2f160c',
  inkHex = '#f9dc91'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(249, 220, 145, 0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 216, 216);

  ctx.fillStyle = inkHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 48px Georgia, serif';
  ctx.fillText(label, 128, 108);

  ctx.fillStyle = '#f2cc74';
  ctx.font = '700 30px ui-monospace, monospace';
  ctx.fillText(sub, 128, 164);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type WrapperPalette = {
  bg: string;
  bgMid: string;
  bgDark: string;
  stripe: string;
  bannerBg: string;
  bannerInk: string;
  ink: string;
  accent: string;
  accentDeep: string;
  foilColor: string;
  tagline: string;
  shortTitle: string;
  flavorLine: string;
  notes: string;
};

export function getWrapperPalette(productId: string): WrapperPalette {
  switch (productId) {
    case 'kitkat-dark':
      return {
        bg: '#8e1b22',
        bgMid: '#6e141a',
        bgDark: '#470b0f',
        stripe: '#b12831',
        bannerBg: '#faf6ef',
        bannerInk: '#470b0f',
        ink: '#ffffff',
        accent: '#e3c07c',
        accentDeep: '#b38b40',
        foilColor: '#d9a441',
        tagline: 'CRISP WAFER BAR',
        shortTitle: 'KITKAT',
        flavorLine: 'DARK',
        notes: 'Four Fingers · Dark Cocoa',
      };
    case 'dairy-milk-silk':
      return {
        bg: '#4b237a',
        bgMid: '#3a1a60',
        bgDark: '#230e3c',
        stripe: '#62309e',
        bannerBg: '#f6eedc',
        bannerInk: '#2a1247',
        ink: '#ffffff',
        accent: '#e6c97a',
        accentDeep: '#b6943c',
        foilColor: '#dfc06e',
        tagline: 'CREAMY MILK CHOCOLATE',
        shortTitle: 'SILK',
        flavorLine: 'DAIRY MILK',
        notes: 'Smooth & Creamy',
      };
    case 'lindt-excellence-70':
      return {
        bg: '#1c1c1e',
        bgMid: '#151517',
        bgDark: '#0c0c0e',
        stripe: '#2c2c2f',
        bannerBg: '#d8b66c',
        bannerInk: '#141416',
        ink: '#f5f5f7',
        accent: '#d8b66c',
        accentDeep: '#9e7f3a',
        foilColor: '#cfa955',
        tagline: 'DARK COCOA',
        shortTitle: 'LINDT',
        flavorLine: 'EXCELLENCE 70%',
        notes: 'Fine Dark Chocolate',
      };
    case 'ferrero-rocher':
      return {
        bg: '#8a6423',
        bgMid: '#6b4b17',
        bgDark: '#3f2a0a',
        stripe: '#ab7f31',
        bannerBg: '#fff8ea',
        bannerInk: '#3f2a0a',
        ink: '#fffaf0',
        accent: '#f0ce78',
        accentDeep: '#b58a2d',
        foilColor: '#e4be5b',
        tagline: 'HAZELNUT TRUFFLES',
        shortTitle: 'FERRERO',
        flavorLine: 'ROCHER',
        notes: 'Roasted Hazelnut',
      };
    case 'toblerone-swiss':
      return {
        bg: '#d7b46a',
        bgMid: '#c49d4f',
        bgDark: '#8c6927',
        stripe: '#e5c886',
        bannerBg: '#2b1912',
        bannerInk: '#f5e6c8',
        ink: '#24140d',
        accent: '#8a1f24',
        accentDeep: '#5c1215',
        foilColor: '#e2c062',
        tagline: 'SWISS MILK',
        shortTitle: 'TOBLERONE',
        flavorLine: 'HONEY & ALMOND',
        notes: 'Nougat Prism',
      };
    case 'oreo-cookies-cream':
    default:
      return {
        bg: '#1b478e',
        bgMid: '#153870',
        bgDark: '#0b2042',
        stripe: '#265bb0',
        bannerBg: '#f6f7fa',
        bannerInk: '#0f2d5e',
        ink: '#ffffff',
        accent: '#d8e3f4',
        accentDeep: '#95adc9',
        foilColor: '#c8d3e2',
        tagline: 'COOKIES & CREAM',
        shortTitle: 'OREO',
        flavorLine: 'MILK CHOCOLATE',
        notes: 'Cookie Crunch',
      };
  }
}

/**
 * Generates high-resolution, studio-grade retail chocolate wrapper front art
 * with realistic top/bottom crimp bands, crisp metallic foil sheen, geometric
 * cacao-bolt crest, refined stacked typography, and zero sloppy distortion.
 */
export function createFeastablesFrontTexture(
  product: { id: string; cacaoPercent: number; name: string },
  maxAniso = 4
): THREE.CanvasTexture {
  const pal = getWrapperPalette(product.id);
  const W = 768;
  const H = 1280;
  const [canvas, ctx] = makeCanvas(W, H);

  // Deep satin metallic vertical gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, pal.bg);
  grad.addColorStop(0.5, pal.bgMid);
  grad.addColorStop(1, pal.bgDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric chevron energy bands (modern retail pop, clean & restrained)
  ctx.save();
  ctx.fillStyle = pal.stripe;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.lineTo(W, 130);
  ctx.lineTo(W, 250);
  ctx.lineTo(0, 380);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 820);
  ctx.lineTo(W, 690);
  ctx.lineTo(W, 795);
  ctx.lineTo(0, 925);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp subtle foil halftone corner texture
  ctx.save();
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.08;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 10; col++) {
      const r = Math.max(0, 6 - (row + col) * 0.48);
      if (r > 0.6) {
        ctx.beginPath();
        ctx.arc(38 + col * 24, 158 + row * 24, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const r2 = Math.max(0, 6 - (row + col) * 0.48);
      if (r2 > 0.6) {
        ctx.beginPath();
        ctx.arc(W - 38 - col * 24, H - 158 - row * 24, r2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Crisp vertical foil edge seal bevel shadow rails
  const leftEdge = ctx.createLinearGradient(0, 0, 56, 0);
  leftEdge.addColorStop(0, 'rgba(0,0,0,0.45)');
  leftEdge.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  leftEdge.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, 56, H);

  const rightEdge = ctx.createLinearGradient(W, 0, W - 56, 0);
  rightEdge.addColorStop(0, 'rgba(0,0,0,0.45)');
  rightEdge.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  rightEdge.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rightEdge;
  ctx.fillRect(W - 56, 0, 56, H);

  // Inner metallic gold hairline frame
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 134, W - 92, H - 268);
  ctx.globalAlpha = 1;

  // Origin micro-header
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(46, 134, W - 92, 54);
  ctx.fillStyle = pal.accent;
  ctx.font = '700 21px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SINGLE-ORIGIN  ·  STONE GROUND 48 HOURS', W / 2, 161);

  // Clean geometric cacao-bolt emblem above brand wordmark
  ctx.save();
  ctx.translate(W / 2, 294);
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.bgDark;
  ctx.beginPath();
  ctx.arc(0, 0, 53, 0, Math.PI * 2);
  ctx.fill();
  // Crisp lightning bolt mark inside crest
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(8, -36);
  ctx.lineTo(-24, 4);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-10, 36);
  ctx.lineTo(24, -4);
  ctx.lineTo(2, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sharp, balanced, high-impact brand wordmark (zero goofy skew!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.font = '900 124px "DM Sans", system-ui, sans-serif';
  ctx.fillText('CRUMB', W / 2 + 4, 444);
  ctx.fillStyle = pal.ink;
  ctx.fillText('CRUMB', W / 2, 438);

  // Decorative rule flanking "& FOIL"
  ctx.fillStyle = pal.accent;
  ctx.fillRect(104, 528, 128, 6);
  ctx.fillRect(W - 232, 528, 128, 6);

  ctx.fillStyle = pal.accent;
  ctx.font = '800 58px "DM Sans", system-ui, sans-serif';
  ctx.fillText('& FOIL', W / 2, 528);

  // Bold high-contrast flavor panel ribbon
  const bx = 76;
  const by = 604;
  const bw = W - 152;
  const bh = 224;

  // Hard offset shadow for tactile snack-pack pop
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.roundRect(bx + 8, by + 10, bw, bh, 22);
  ctx.fill();

  ctx.fillStyle = pal.bannerBg;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 22);
  ctx.fill();

  ctx.strokeStyle = pal.bannerInk;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(bx + 12, by + 12, bw - 24, bh - 24, 14);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = pal.bannerInk;
  ctx.font = '900 78px "DM Sans", system-ui, sans-serif';
  ctx.fillText(pal.shortTitle, W / 2, by + 84);

  ctx.font = '800 34px "DM Sans", system-ui, sans-serif';
  ctx.fillText(pal.flavorLine, W / 2, by + 150);

  ctx.globalAlpha = 0.72;
  ctx.font = '700 21px "DM Sans", system-ui, sans-serif';
  ctx.fillText(pal.notes.toUpperCase(), W / 2, by + 194);
  ctx.globalAlpha = 1;

  // Lower specifications bar — left: specs, right: embossed circular % CACAO medallion
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.accent;
  ctx.font = '800 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(pal.tagline, 82, 916);

  ctx.fillStyle = pal.ink;
  ctx.font = '800 36px "DM Sans", system-ui, sans-serif';
  ctx.fillText('ZERO PALM OIL', 82, 962);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '600 24px ui-monospace, monospace';
  ctx.fillText('NET WT 85g (3.0 OZ)', 82, 1012);

  // Embossed circular % CACAO seal
  ctx.save();
  ctx.translate(W - 168, 956);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.arc(6, 8, 86, 0, Math.PI * 2);
  ctx.fill();

  const sealGrad = ctx.createRadialGradient(-24, -24, 12, 0, 0, 86);
  sealGrad.addColorStop(0, '#fff0b3');
  sealGrad.addColorStop(0.55, pal.accent);
  sealGrad.addColorStop(1, pal.accentDeep);
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(20,11,6,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#180e08';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 50px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`${product.cacaoPercent}%`, 0, -14);
  ctx.font = '800 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('CACAO', 0, 28);
  ctx.restore();

  // Bottom provenance strip
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(46, 1084, W - 92, 62);
  ctx.fillStyle = pal.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('REAL CACAO BUTTER  ·  HAND-TEMPERED  ·  SMALL BATCH', W / 2, 1115);

  // Authentic top & bottom heat-sealed metallic crimp bands
  const drawCrimpBand = (yStart: number, height: number) => {
    const cg = ctx.createLinearGradient(0, yStart, 0, yStart + height);
    cg.addColorStop(0, 'rgba(0,0,0,0.42)');
    cg.addColorStop(0.5, pal.bgDark);
    cg.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, yStart, W, height);

    for (let x = 0; x < W; x += 18) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, yStart + 6, 5, height - 12);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(x + 9, yStart + 6, 5, height - 12);
    }
    // Crisp seam transition highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, yStart === 0 ? height - 4 : yStart, W, 4);
  };
  drawCrimpBand(0, 108);
  drawCrimpBand(H - 108, 108);

  // Broad diagonal glossy metallic foil light sheen
  const sheen = ctx.createLinearGradient(0, 0, W, H * 0.65);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.36, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.52, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 108, W, H - 216);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * High-resolution authentic back-of-wrapper graphic with center fold seam,
 * crisp Nutrition Facts card, barcode, ingredients, and matching crimp bands.
 */
export function createFeastablesBackTexture(
  product: { id: string; cacaoPercent: number; name: string; origin?: string },
  maxAniso = 4
): THREE.CanvasTexture {
  const pal = getWrapperPalette(product.id);
  const W = 768;
  const H = 1280;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = pal.bgDark;
  ctx.fillRect(0, 0, W, H);

  // Header panel
  ctx.fillStyle = pal.bannerBg;
  ctx.beginPath();
  ctx.roundRect(68, 152, W - 136, 102, 16);
  ctx.fill();
  ctx.fillStyle = pal.bannerInk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 46px "DM Sans", system-ui, sans-serif';
  ctx.fillText('CRUMB & FOIL', W / 2, 203);

  // Nutrition Facts box
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(64, 300, 300, 444, 12);
  ctx.fill();
  ctx.strokeStyle = '#140b06';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#140b06';
  ctx.textAlign = 'left';
  ctx.font = '900 32px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Nutrition Facts', 86, 338);
  ctx.fillRect(86, 360, 256, 8);
  ctx.font = '600 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText('2 servings per bar', 86, 392);
  ctx.fillText('Serving size 42g', 86, 422);
  ctx.fillRect(86, 440, 256, 5);
  ctx.font = '900 40px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Calories 230', 86, 488);
  ctx.fillRect(86, 514, 256, 4);
  ctx.font = '700 21px "DM Sans", system-ui, sans-serif';
  const rows = [
    'Total Fat 17g',
    'Sat. Fat 10g',
    'Sodium 15mg',
    'Total Carb 19g',
    'Total Sugars 8g',
    'Protein 4g',
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 86, 548 + idx * 31);
  });

  // Right column story & real ingredients
  ctx.fillStyle = pal.accent;
  ctx.font = '900 32px "DM Sans", system-ui, sans-serif';
  ctx.fillText('ONLY REAL', 406, 332);
  ctx.fillText('INGREDIENTS', 406, 370);

  ctx.fillStyle = '#f8f0e2';
  ctx.font = '500 24px "DM Sans", system-ui, sans-serif';
  const lines = [
    `${product.cacaoPercent}% Single-Origin`,
    product.origin || 'Piura Valley, Peru',
    'Stone-ground 48 hrs',
    'for a crisp loud snap',
    'and silky cocoa melt.',
    '',
    'ZERO PALM OIL.',
    'ZERO ARTIFICIAL',
    'EMULSIFIERS.',
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 406, 434 + idx * 34);
  });

  // Bottom left batch info
  ctx.fillStyle = pal.ink;
  ctx.font = '800 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText(product.name.toUpperCase(), 64, 866);
  ctx.fillStyle = pal.accent;
  ctx.font = '700 22px ui-monospace, monospace';
  ctx.fillText('BATCH #CF-2026-09', 64, 908);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Store cool & dry: 16–20°C', 64, 956);
  ctx.fillText('Recycle outer foil pouch', 64, 988);
  ctx.fillText('Crafted in small batches', 64, 1020);

  // Crisp white Barcode panel
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(404, 834, 298, 198, 12);
  ctx.fill();
  ctx.fillStyle = '#111111';
  let bx = 426;
  for (let i = 0; i < 38; i++) {
    const bw = (i * 7 + 3) % 4 === 0 ? 7 : i % 3 === 0 ? 4 : 2;
    ctx.fillRect(bx, 858, bw, 128);
    bx += bw + ((i * 5) % 3 === 0 ? 5 : 3);
    if (bx > 678) break;
  }
  ctx.font = '700 22px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('8 50042 08578 6', 553, 1008);

  // Subtle folded seam shadow down exact middle
  const seam = ctx.createLinearGradient(W / 2 - 28, 0, W / 2 + 28, 0);
  seam.addColorStop(0, 'rgba(0,0,0,0)');
  seam.addColorStop(0.5, 'rgba(0,0,0,0.42)');
  seam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seam;
  ctx.fillRect(W / 2 - 28, 108, 56, H - 216);

  // Matching top & bottom crimp bands
  const drawCrimp = (yStart: number, height: number) => {
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.fillRect(0, yStart, W, height);
    for (let x = 0; x < W; x += 18) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x, yStart + 6, 5, height - 12);
    }
  };
  drawCrimp(0, 108);
  drawCrimp(H - 108, 108);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Embossed diamond + C&F crest normal/bump & albedo stamp engraved on every chocolate piece.
 */
export function createBrandedChocolateStampTexture(
  productId: string,
  maxAniso = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const baseColor =
    productId === 'lindt-excellence-70'
      ? '#1d100a'
      : productId === 'kitkat-dark'
      ? '#2d160c'
      : productId === 'dairy-milk-silk'
      ? '#4d2815'
      : productId === 'toblerone-swiss'
      ? '#5b3119'
      : productId === 'oreo-cookies-cream'
      ? '#3d2214'
      : '#3b1f12';

  const grooveColor = 'rgba(14, 6, 3, 0.48)';
  const highlightColor = 'rgba(204, 148, 92, 0.2)';

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Recessed chamfer frame
  ctx.strokeStyle = grooveColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 208, 208);

  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(31, 31, 194, 194);

  // Subtle diagonal hairline recess
  ctx.save();
  ctx.strokeStyle = grooveColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(46, 210);
  ctx.lineTo(210, 46);
  ctx.stroke();
  ctx.restore();

  // Inner diamond emblem
  ctx.save();
  ctx.translate(128, 128);
  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(68, 0);
  ctx.lineTo(0, 68);
  ctx.lineTo(-68, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = grooveColor;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Embossed serif monogram C&F
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 42px Georgia, serif';
  ctx.fillStyle = highlightColor;
  ctx.fillText('C&F', -2, -2);
  ctx.fillStyle = grooveColor;
  ctx.fillText('C&F', 1.5, 2);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Embossed micro-diamond golden foil inner packet texture (KitKat / boutique bar aesthetic).
 */
export function createGoldFoilWrapTexture(
  foilHex = '#e6b24c',
  maxAniso = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#f9e29c');
  grad.addColorStop(0.35, foilHex);
  grad.addColorStop(0.7, '#c78c28');
  grad.addColorStop(1, '#f3d17d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine diamond embossing lattice
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.24)';
  ctx.lineWidth = 1.5;
  for (let i = -512; i < 1024; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 512, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + 512, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  // Subtle repeated embossed brand watermark inside foil
  ctx.save();
  ctx.fillStyle = 'rgba(110, 66, 12, 0.14)';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillText('C&F', 88 + col * 168 + (row % 2 ? 42 : 0), 48 + row * 84);
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Minimalist satin luxury carton front artwork — ultra-clean, generous negative space.
 */
export function createCartonFrontTexture(
  product: { id: string; cacaoPercent: number; name: string; origin?: string },
  maxAniso = 4
): THREE.CanvasTexture {
  const pal = getWrapperPalette(product.id);
  const W = 768;
  const H = 1480;
  const [canvas, ctx] = makeCanvas(W, H);

  // Smooth satin vertical tone
  const bg = ctx.createLinearGradient(0, 0, W * 0.25, H);
  bg.addColorStop(0, pal.bg);
  bg.addColorStop(0.55, pal.bgMid);
  bg.addColorStop(1, pal.bgDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Very subtle architectural sheen across upper-left corner
  const sheen = ctx.createLinearGradient(0, 0, W, H * 0.72);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.015)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Single fine metallic hairline border with generous margin
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 62, W - 112, H - 124);
  ctx.globalAlpha = 1;

  // Minimal geometric diamond cacao mark (top center)
  ctx.save();
  ctx.translate(W / 2, 340);
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(64, 0);
  ctx.lineTo(0, 64);
  ctx.lineTo(-64, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(38, 0);
  ctx.lineTo(0, 38);
  ctx.lineTo(-38, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp single centered title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.ink;
  ctx.font = '600 84px "Playfair Display", Georgia, serif';
  ctx.fillText(pal.shortTitle, W / 2, 650);

  // Whisper-thin gold divider
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(W / 2 - 44, 728, 88, 2.5);
  ctx.globalAlpha = 1;

  // Quiet flavor subtitle
  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(pal.flavorLine, W / 2, 792);
  ctx.globalAlpha = 1;

  // Single clean cacao percentage focal numeral near bottom
  ctx.fillStyle = pal.accent;
  ctx.font = '500 66px "Playfair Display", Georgia, serif';
  ctx.fillText(`${product.cacaoPercent}%`, W / 2, 1140);

  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.56;
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CACAO', W / 2, 1200);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Matching minimalist carton back face — quiet monogram & clean weight note.
 */
export function createCartonBackTexture(
  product: { id: string; cacaoPercent: number; name: string; origin?: string },
  maxAniso = 4
): THREE.CanvasTexture {
  const pal = getWrapperPalette(product.id);
  const W = 768;
  const H = 1480;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = pal.bgDark;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 62, W - 112, H - 124);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.ink;
  ctx.font = '600 48px "Playfair Display", Georgia, serif';
  ctx.fillText(product.name, W / 2, 640);

  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.6;
  ctx.fillRect(W / 2 - 36, 704, 72, 2);
  ctx.globalAlpha = 1;

  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.66;
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(product.origin || 'Curated Selection', W / 2, 762);
  ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(`${product.cacaoPercent}% CACAO · 100G`, W / 2, 822);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Clean minimalist carton spine texture with fine center rule.
 */
export function createCartonSideTexture(
  product: { id: string; cacaoPercent: number; name: string },
  maxAniso = 4
): THREE.CanvasTexture {
  const pal = getWrapperPalette(product.id);
  const W = 192;
  const H = 1480;
  const [canvas, ctx] = makeCanvas(W, H);
  ctx.fillStyle = pal.bgMid;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.36;
  ctx.fillRect(W / 2 - 1, 90, 2, H - 180);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = pal.bgMid;
  ctx.fillRect(-240, -32, 480, 64);
  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.78;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 32px "Playfair Display", Georgia, serif';
  ctx.fillText(`${pal.shortTitle}  ·  ${product.cacaoPercent}%`, 0, 1);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}
