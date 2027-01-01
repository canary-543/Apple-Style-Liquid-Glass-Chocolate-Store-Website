import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ChocolateProduct } from '../data/products';
import {
  addStudioLighting,
  createStudioRenderer,
  disposeSceneResources,
} from './glUtils';
import { buildProductChocolateBar } from './chocolateModels';

const thumbCache = new Map<string, string>();
const queuedProducts = new Map<string, ChocolateProduct>();
const waiters = new Map<string, Array<(url: string) => void>>();
let workerActive = false;

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 12));
}

function flushWaiters(productId: string, url: string) {
  const list = waiters.get(productId);
  if (!list) return;
  waiters.delete(productId);
  for (const resolve of list) resolve(url);
}

/**
 * Drains queued thumbnail render requests sequentially through ONE shared
 * WebGLRenderer and RoomEnvironment so every product renders fast and reliably
 * without hitting browser WebGL context limits.
 */
async function processThumbnailQueue(): Promise<void> {
  if (workerActive || typeof document === 'undefined') return;
  workerActive = true;

  const width = 480;
  const height = 600;
  let renderer: THREE.WebGLRenderer | null = null;
  let sharedEnv: THREE.Texture | null = null;

  try {
    renderer = createStudioRenderer({
      width,
      height,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor(0x000000, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    sharedEnv = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 40);
    camera.position.set(0.42, 0.24, 8.8);
    camera.lookAt(0, 0.0, 0);

    while (queuedProducts.size > 0) {
      const nextEntry = queuedProducts.entries().next().value as
        | [string, ChocolateProduct]
        | undefined;
      if (!nextEntry) break;
      const [id, product] = nextEntry;
      queuedProducts.delete(id);

      const cached = thumbCache.get(id);
      if (cached) {
        flushWaiters(id, cached);
        continue;
      }

      const scene = new THREE.Scene();
      scene.environment = sharedEnv;
      scene.environmentIntensity = 0.62;
      addStudioLighting(scene, { shadowBounds: 4 });

      const model = buildProductChocolateBar(product, maxAniso);
      model.rotation.set(0.05, -0.34, 0.06);
      model.scale.setScalar(0.95);
      scene.add(model);

      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      thumbCache.set(id, dataUrl);
      flushWaiters(id, dataUrl);
      disposeSceneResources(scene, { disposeEnvironment: false });
      await yieldFrame();
    }
  } catch (err) {
    console.warn('3D thumbnail batch render skipped:', err);
    for (const id of [...waiters.keys()]) {
      flushWaiters(id, thumbCache.get(id) ?? '');
    }
    queuedProducts.clear();
  } finally {
    sharedEnv?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    workerActive = false;

    // If new requests arrived right as we closed down, restart cleanly
    if (queuedProducts.size > 0) {
      void processThumbnailQueue();
    }
  }
}

export function getChocolateThumbnail(product: ChocolateProduct): Promise<string> {
  if (typeof document === 'undefined') return Promise.resolve('');
  const existing = thumbCache.get(product.id);
  if (existing) return Promise.resolve(existing);

  return new Promise<string>((resolve) => {
    const list = waiters.get(product.id) ?? [];
    list.push(resolve);
    waiters.set(product.id, list);
    if (!queuedProducts.has(product.id)) {
      queuedProducts.set(product.id, product);
    }
    void processThumbnailQueue();
  });
}

export function generateAllProduct3DThumbnails(
  products: ChocolateProduct[]
): Promise<Record<string, string>> {
  if (typeof document === 'undefined') return Promise.resolve({});
  return Promise.all(
    products.map(async (p) => [p.id, await getChocolateThumbnail(p)] as const)
  ).then((entries) => Object.fromEntries(entries));
}

export function getCachedProduct3DThumbnail(productId: string): string | null {
  return thumbCache.get(productId) ?? null;
}
