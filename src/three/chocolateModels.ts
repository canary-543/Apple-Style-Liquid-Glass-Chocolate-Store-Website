import * as THREE from 'three';
import type { ChocolateProduct } from '../data/products';
import {
  createBerrySwirlTexture,
  createBrandedChocolateStampTexture,
  createCartonBackTexture,
  createCartonFrontTexture,
  createCartonSideTexture,
  createCocoaBumpTexture,
  createContactShadowTexture,
  createFoilBumpTexture,
  createGoldFoilWrapTexture,
  createSleeveLabelTexture,
  createSquareStampTexture,
  createWoodPlinthTexture,
  getWrapperPalette,
} from './glUtils';

export type BarStyleId =
  | 'midnight-truffle'
  | 'caramel-drift'
  | 'pistachio-praline'
  | 'berry-velvet'
  | 'hazelnut-crisp'
  | 'espresso-bark';

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function makeBeveledSquare(
  w: number,
  h: number,
  depth: number,
  bevel: number,
  material: THREE.Material
): THREE.Mesh {
  const shape = roundedRectShape(w, h, 0.08);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeCrinkledFoilSheet(
  w: number,
  h: number,
  colorHex: string,
  foilBump: THREE.CanvasTexture,
  curlSide: 'left' | 'right' | 'bottom' | 'none' = 'left'
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(w, h, 16, 20);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const crinkle =
      Math.sin(x * 10.5 + y * 5.8) * 0.018 +
      Math.cos(x * 5.6 - y * 9.2) * 0.016;
    let curl = 0;
    if (curlSide === 'left') {
      const t = Math.max(0, (-x - w * 0.1) / (w * 0.4));
      curl = t * t * 0.18;
    } else if (curlSide === 'right') {
      const t = Math.max(0, (x - w * 0.1) / (w * 0.4));
      curl = t * t * 0.18;
    } else if (curlSide === 'bottom') {
      const t = Math.max(0, (y - h * 0.15) / (h * 0.35));
      curl = t * t * 0.15;
    }
    pos.setZ(i, crinkle + curl);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.9,
    roughness: 0.28,
    bumpMap: foilBump,
    bumpScale: 0.04,
    side: THREE.DoubleSide,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeSleeveBox(
  w: number,
  h: number,
  d: number,
  tex: THREE.CanvasTexture,
  sideColorHex: string
): THREE.Mesh {
  const sideMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(sideColorHex),
    roughness: 0.88,
    metalness: 0.02,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.82,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
    sideMat,
    sideMat,
    sideMat,
    sideMat,
    frontMat,
    sideMat,
  ]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeHazelnutGroup(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const shellGeo = new THREE.SphereGeometry(0.18, 16, 14);
  shellGeo.scale(1, 0.92, 0.92);
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x8b481b,
    roughness: 0.42,
    metalness: 0.04,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.castShadow = true;
  g.add(shell);

  const capGeo = new THREE.SphereGeometry(0.145, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.46);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xd3af79,
    roughness: 0.88,
    metalness: 0,
  });
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = -0.04;
  cap.rotation.x = Math.PI;
  g.add(cap);

  const tipGeo = new THREE.ConeGeometry(0.05, 0.08, 10);
  const tip = new THREE.Mesh(tipGeo, shellMat);
  tip.position.y = 0.17;
  g.add(tip);

  g.scale.setScalar(scale);
  return g;
}

function makeCoffeeBeanGroup(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bodyGeo = new THREE.SphereGeometry(0.12, 14, 12);
  bodyGeo.scale(1.15, 0.62, 0.82);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x2e170e,
    roughness: 0.4,
    metalness: 0.06,
  });
  const bean = new THREE.Mesh(bodyGeo, mat);
  bean.castShadow = true;
  g.add(bean);

  const seamGeo = new THREE.TorusGeometry(0.085, 0.014, 6, 14, Math.PI * 0.85);
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x100704, roughness: 0.92 });
  const seam = new THREE.Mesh(seamGeo, seamMat);
  seam.position.y = 0.064;
  seam.rotation.x = Math.PI / 2;
  seam.rotation.z = Math.PI * 0.08;
  g.add(seam);

  g.scale.setScalar(scale);
  return g;
}

function makeRaspberryGroup(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: 0xa41c30,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  const drupeGeo = new THREE.SphereGeometry(0.058, 10, 8);
  const rings = [
    { y: -0.07, r: 0.095, n: 6 },
    { y: 0.01, r: 0.105, n: 7 },
    { y: 0.09, r: 0.078, n: 5 },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + ring.y * 5;
      const d = new THREE.Mesh(drupeGeo, berryMat);
      d.position.set(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
      d.castShadow = true;
      g.add(d);
    }
  }
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6636, roughness: 0.8 });
  const leafGeo = new THREE.ConeGeometry(0.045, 0.12, 5);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const leaf = new THREE.Mesh(leafGeo, stemMat);
    leaf.position.set(Math.cos(a) * 0.06, 0.15, Math.sin(a) * 0.06);
    leaf.rotation.z = -Math.cos(a) * 1.1;
    leaf.rotation.x = Math.sin(a) * 1.1;
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeCaramelRibbon(
  points: THREE.Vector3[],
  radius = 0.075,
  capEnds = false,
  colorHex = 0xc26a12
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 40, radius, 14, false);
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    emissive: 0x331602,
    emissiveIntensity: 0.2,
  });
  const tube = new THREE.Mesh(geo, mat);
  tube.castShadow = true;
  tube.receiveShadow = true;
  g.add(tube);

  if (capEnds) {
    const capGeo = new THREE.SphereGeometry(radius, 12, 10);
    const startCap = new THREE.Mesh(capGeo, mat);
    startCap.position.copy(points[0]);
    const endCap = new THREE.Mesh(capGeo, mat);
    endCap.position.copy(points[points.length - 1]);
    g.add(startCap, endCap);
  }
  return g;
}

function makeSaltCrystal(scale = 1): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(0.055 * scale, 0);
  geo.scale(1.2, 0.65, 1.1);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xfffdf8,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.85,
  });
  return new THREE.Mesh(geo, mat);
}

function makePistachioKernel(scale = 1): THREE.Mesh {
  const geo = new THREE.SphereGeometry(0.095 * scale, 12, 10);
  geo.scale(1.32, 0.72, 0.8);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x62963d,
    roughness: 0.54,
    metalness: 0.02,
  });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

function makeChocolateColor(id: BarStyleId): number {
  switch (id) {
    case 'midnight-truffle':
      return 0x2c140b;
    case 'caramel-drift':
      return 0x562b16;
    case 'pistachio-praline':
      return 0x361b10;
    case 'berry-velvet':
      return 0xffffff;
    case 'hazelnut-crisp':
      return 0x4f2713;
    case 'espresso-bark':
      return 0x200e08;
  }
}

export type FeastablesBarRig = {
  root: THREE.Group;
  barBody: THREE.Group;
  pouchGroup: THREE.Group;
  innerFoil: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  crimpMat: THREE.MeshPhysicalMaterial;
  chocoMat: THREE.MeshPhysicalMaterial;
  innerFoilMat: THREE.MeshPhysicalMaterial;
  applyProduct: (product: ChocolateProduct, maxAniso?: number) => void;
  setUnwrap: (amount: number) => void;
  disposeTextures: () => void;
};

/**
 * Generates one smooth half-shell (front or back) of a sculpted pillowed
 * retail chocolate flow-wrap pouch whose edges pinch cleanly to z = 0 with
 * ribbed heat-sealed top & bottom crimp bands and subtle serrated outer teeth.
 * Crimp band height matches the 108/1280 painted texture band exactly.
 */
function makePillowedShell(
  width: number,
  height: number,
  thickness: number,
  crimpHeight: number,
  isBack: boolean,
  material: THREE.Material
): THREE.Mesh {
  const segX = 36;
  const segY = 56;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  const hw = width * 0.5;
  const hh = height * 0.5;
  const bodyHalfH = hh - crimpHeight;
  const teeth = 18;
  const toothSpan = width / teeth;

  // Always sculpt outward along +Z; rotateY(Math.PI) below flips the back shell
  // (bulge, normals, and UVs) cleanly to -Z instead of double-negating it back to +Z.
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const nx = x / hw; // -1 .. +1
    const absY = Math.abs(y);
    const distFromEdgeX = 1 - Math.abs(nx);

    if (absY <= bodyHalfH) {
      // Smooth full pillowed profile holding chocolate snugly inside
      const sidePinch = Math.pow(Math.max(0, Math.cos(nx * Math.PI * 0.5)), 0.34);
      const tEdgeY = Math.min(1, (bodyHalfH - absY) / 0.28);
      const smoothY = tEdgeY * tEdgeY * (3 - 2 * tEdgeY);
      const endPinch = 0.08 + 0.92 * smoothY;
      // Gentle organic sheen wave across foil tension
      const microCrease =
        (Math.sin(x * 7.2 + y * 3.1) * 0.008 + Math.cos(x * 11.4 - y * 4.5) * 0.005) *
        (1 - distFromEdgeX * 0.65);

      pos.setZ(i, thickness * sidePinch * endPinch + microCrease);
    } else {
      // Flat heat-sealed ribbed crimp band with crisp vertical grooves
      const bandT = (absY - bodyHalfH) / Math.max(0.001, crimpHeight); // 0 .. 1
      const rib = Math.sin((x / width) * Math.PI * 2 * 22) * 0.011;
      const baseSeal = 0.012 + (1 - bandT) * 0.014;
      pos.setZ(i, baseSeal + rib);

      // Subtle crisp serrated zig-zag outer edge on the very tip row
      if (bandT > 0.88) {
        const phase = ((x + hw) / toothSpan) % 1;
        const tri = phase < 0.5 ? phase * 2 : (1 - phase) * 2; // 0..1..0
        const toothOffset = (1 - tri) * 0.042;
        y += y > 0 ? -toothOffset : toothOffset;
        pos.setY(i, y);
      }
    }
  }

  if (isBack) {
    // Flip outward +Z shell, normals, and UVs cleanly to -Z so back text reads left-to-right
    geo.rotateY(Math.PI);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Sleek contoured center back fin seal that hugs the back shell curve.
 */
function makeBackFinSeal(
  bodyHeight: number,
  thickness: number,
  material: THREE.Material
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(0.24, bodyHeight - 0.06, 2, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const hh = (bodyHeight - 0.06) * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -0.12 .. +0.12
    const y = pos.getY(i);
    const tEdgeY = Math.min(1, (hh - Math.abs(y)) / 0.24);
    const smoothY = tEdgeY * tEdgeY * (3 - 2 * tEdgeY);
    const baseZ = -(thickness * (0.1 + 0.9 * smoothY) + 0.004);
    // Flap hugs smoothly then lifts subtly along one edge like real flow-wrap
    const flapLift = ((x + 0.12) / 0.24) * 0.02;
    pos.setZ(i, baseZ - flapLift);
  }
  // Keep fin strictly on the BACK (-Z) face — do NOT rotateY(Math.PI)!
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  return mesh;
}

/**
 * Builds a luxury KitKat-style 3-stage boxed chocolate bar:
 * - Stage 0 (0.00 -> 0.30): Rigid embossed paper carton with hinged top tuck-flap lid opening (0° -> 118°).
 * - Stage 1 (0.30 -> 0.62): Sealed embossed golden foil packet slides smoothly UP clear of the box.
 * - Stage 2 (0.62 -> 1.00): ONLY once clear of the box, left & right golden foil wings unfold outward
 *   (±112°) plus top foil lip folds back to unveil thick deep-beveled 3x5 branded chocolate pieces
 *   carrying the recessed C&F diamond monogram crest on every square.
 */
export function buildFeastablesWrappedBar(
  initialProduct: ChocolateProduct,
  maxAniso = 4,
  opts?: { initialUnwrap?: number; withGarnish?: boolean }
): FeastablesBarRig {
  const root = new THREE.Group();
  const cocoaBump = createCocoaBumpTexture(maxAniso);
  const foilBump = createFoilBumpTexture(maxAniso);
  const initPal = getWrapperPalette(initialProduct.id);

  let curFrontTex = createCartonFrontTexture(initialProduct, maxAniso);
  let curBackTex = createCartonBackTexture(initialProduct, maxAniso);
  let curSideTex = createCartonSideTexture(initialProduct, maxAniso);
  let curFoilTex = createGoldFoilWrapTexture(initPal.foilColor, maxAniso);
  let curStampTex = createBrandedChocolateStampTexture(initialProduct.id, maxAniso);

  const isInitBerry = initialProduct.id === 'berry-velvet';
  const chocoMat = new THREE.MeshPhysicalMaterial({
    color: makeChocolateColor(initialProduct.id as BarStyleId),
    ...(isInitBerry ? { map: createBerrySwirlTexture(maxAniso) } : {}),
    roughness: 0.38,
    metalness: 0.02,
    envMapIntensity: 0.36,
    bumpMap: cocoaBump,
    bumpScale: 0.012,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
  });

  const stampMat = new THREE.MeshPhysicalMaterial({
    map: curStampTex,
    roughness: 0.42,
    metalness: 0.04,
    bumpMap: curStampTex,
    bumpScale: 0.024,
    clearcoat: 0.2,
    clearcoatRoughness: 0.38,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const frontMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: curFrontTex,
    roughness: 0.42,
    metalness: 0.14,
    clearcoat: 0.38,
    clearcoatRoughness: 0.28,
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: curBackTex,
    roughness: 0.46,
    metalness: 0.12,
    clearcoat: 0.26,
    clearcoatRoughness: 0.35,
  });

  const sideMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: curSideTex,
    roughness: 0.46,
    metalness: 0.16,
    clearcoat: 0.28,
  });

  const crimpMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initPal.bgDark),
    roughness: 0.56,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const lidGoldInnerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initPal.accent),
    metalness: 0.65,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });

  const innerFoilMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: curFoilTex,
    metalness: 0.88,
    roughness: 0.24,
    bumpMap: foilBump,
    bumpScale: 0.036,
    side: THREE.DoubleSide,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
  });

  // Tall luxury carton dimensions (approx 1 : 1.93 vertical proportion)
  const boxW = 2.08;
  const boxH = 3.92;
  const boxD = 0.72;
  const wallT = 0.044;
  const halfW = boxW / 2;
  const halfH = boxH / 2;
  const halfD = boxD / 2;

  // 1) Rigid outer embossed paper carton (hollow open-top box + hinged tuck-flap lid)
  const pouchGroup = new THREE.Group();

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), [
    crimpMat,
    crimpMat,
    crimpMat,
    crimpMat,
    frontMat,
    crimpMat,
  ]);
  frontWall.position.z = halfD - wallT / 2;
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), [
    crimpMat,
    crimpMat,
    crimpMat,
    crimpMat,
    crimpMat,
    backMat,
  ]);
  backWall.position.z = -halfD + wallT / 2;
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD - wallT * 2), sideMat);
  leftWall.position.x = -halfW + wallT / 2;
  leftWall.castShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD - wallT * 2), sideMat);
  rightWall.position.x = halfW - wallT / 2;
  rightWall.castShadow = true;

  const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, wallT, boxD), crimpMat);
  bottomWall.position.y = -halfH + wallT / 2;

  // Crisp gold chamfer lip accent around top box rim
  const rimTrim = new THREE.Mesh(
    new THREE.BoxGeometry(boxW + 0.02, 0.036, boxD + 0.02),
    lidGoldInnerMat
  );
  rimTrim.position.y = halfH - 0.015;

  // Hinged top tuck-flap lid pivoted cleanly at top-back edge
  const lidHinge = new THREE.Group();
  lidHinge.position.set(0, halfH, -halfD + wallT * 0.5);

  const lidTop = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.01, wallT, boxD - wallT), [
    crimpMat,
    crimpMat,
    lidGoldInnerMat,
    crimpMat,
    crimpMat,
    crimpMat,
  ]);
  lidTop.position.set(0, wallT / 2, boxD / 2 - wallT * 0.5);
  lidTop.castShadow = true;
  lidHinge.add(lidTop);

  // Small front tuck tongue hanging down slightly from the lid front edge
  const tuckTongue = new THREE.Mesh(
    new THREE.BoxGeometry(boxW - 0.16, 0.24, wallT * 0.72),
    crimpMat
  );
  tuckTongue.position.set(0, -0.1, boxD - wallT * 1.1);
  lidHinge.add(tuckTongue);

  pouchGroup.add(frontWall, backWall, leftWall, rightWall, bottomWall, rimTrim, lidHinge);
  root.add(pouchGroup);

  // 2) Inner assembly (slides UP out of the carton in Stage 1):
  //    Contains the branded chocolate slab + hinged golden foil packet
  const foilPacket = new THREE.Group();

  // Branded 3x5 thick beveled chocolate slab with embossed C&F crest on every square
  const barBody = new THREE.Group();
  const barW = 1.78;
  const barH = 3.22;
  const slabGeo = new THREE.ExtrudeGeometry(roundedRectShape(barW, barH, 0.09), {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.036,
    bevelSegments: 3,
    curveSegments: 8,
  });
  slabGeo.center();
  const slab = new THREE.Mesh(slabGeo, chocoMat);
  slab.castShadow = true;
  slab.receiveShadow = true;
  barBody.add(slab);

  // 3 cols x 5 rows of chunky embossed branded chocolate pieces
  const stampGeo = new THREE.PlaneGeometry(0.45, 0.5);
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 5; r++) {
      const sq = makeBeveledSquare(0.49, 0.54, 0.11, 0.032, chocoMat);
      const px = -0.55 + c * 0.55;
      const py = -1.24 + r * 0.62;
      sq.position.set(px, py, 0.13);
      barBody.add(sq);

      // Embossed C&F crest recessed decal stamped onto every single piece
      const stamp = new THREE.Mesh(stampGeo, stampMat);
      stamp.position.set(px, py, 0.22);
      barBody.add(stamp);
    }
  }
  foilPacket.add(barBody);

  // Inner golden foil wrapper pocket (back sheet + bottom fold + left/right unfolding wings + top flap)
  // Seated well inside outer carton inner cavity (-0.316 .. +0.316) so zero gold pokes through box walls
  const innerFoil = new THREE.Group();
  const foilW = barW + 0.1; // 1.88 (leaves ~0.06 clearance inside ±0.996 side walls)
  const foilH = barH + 0.24; // 3.46 (leaves generous clearance inside ±1.916 top/bottom)

  const foilBack = makeCrinkledFoilSheet(foilW, foilH, initPal.foilColor, foilBump, 'none');
  foilBack.material = innerFoilMat;
  foilBack.scale.z = 0.18;
  foilBack.position.set(0, 0, -0.175);
  innerFoil.add(foilBack);

  // Bottom crimped golden foil skirt cradling base of bar
  const foilBase = makeCrinkledFoilSheet(foilW, 0.84, initPal.foilColor, foilBump, 'none');
  foilBase.material = innerFoilMat;
  foilBase.scale.z = 0.18;
  foilBase.position.set(0, -foilH / 2 + 0.42, 0.235);
  innerFoil.add(foilBase);

  // Left & Right golden foil hinged wings that seal tightly over the front and ONLY unfold in Stage 2
  const wingW = foilW * 0.51;
  const wingH = foilH - 0.14;

  const leftWingHinge = new THREE.Group();
  leftWingHinge.position.set(-foilW / 2, 0, 0.24);
  const leftWing = makeCrinkledFoilSheet(wingW, wingH, initPal.foilColor, foilBump, 'left');
  leftWing.material = innerFoilMat;
  leftWing.scale.z = 0.14;
  leftWing.position.set(wingW / 2, 0, 0);
  leftWingHinge.add(leftWing);
  innerFoil.add(leftWingHinge);

  const rightWingHinge = new THREE.Group();
  rightWingHinge.position.set(foilW / 2, 0, 0.24);
  const rightWing = makeCrinkledFoilSheet(wingW, wingH, initPal.foilColor, foilBump, 'right');
  rightWing.material = innerFoilMat;
  rightWing.scale.z = 0.14;
  rightWing.position.set(-wingW / 2, 0, 0.008);
  rightWingHinge.add(rightWing);
  innerFoil.add(rightWingHinge);

  // Top golden foil lip that flips upward/back as wings open
  const topFlapHinge = new THREE.Group();
  topFlapHinge.position.set(0, foilH / 2 - 0.08, -0.17);
  const topFlap = makeCrinkledFoilSheet(foilW, 0.42, initPal.foilColor, foilBump, 'bottom');
  topFlap.material = innerFoilMat;
  topFlap.scale.z = 0.16;
  topFlap.position.set(0, 0.18, 0.21);
  topFlapHinge.add(topFlap);
  innerFoil.add(topFlapHinge);

  // Thin crisp foil side edges closing the packet cleanly inside the carton
  const foilEdgeGeo = new THREE.BoxGeometry(0.028, foilH, 0.415);
  const fEdgeL = new THREE.Mesh(foilEdgeGeo, innerFoilMat);
  fEdgeL.position.set(-foilW / 2, 0, 0.032);
  const fEdgeR = new THREE.Mesh(foilEdgeGeo, innerFoilMat);
  fEdgeR.position.set(foilW / 2, 0, 0.032);
  innerFoil.add(fEdgeL, fEdgeR);

  foilPacket.add(innerFoil);
  root.add(foilPacket);

  // Subtle grounded ingredient garnish for product studio views
  if (opts?.withGarnish) {
    const id = initialProduct.id as BarStyleId;
    if (id === 'midnight-truffle') {
      const nibMat = new THREE.MeshStandardMaterial({ color: 0x26110a, roughness: 0.56 });
      const nibGeo = new THREE.DodecahedronGeometry(0.088, 0);
      for (let i = 0; i < 4; i++) {
        const nib = new THREE.Mesh(nibGeo, nibMat);
        nib.position.set(-1.32 + (i % 2) * 0.24, -1.78 - Math.floor(i / 2) * 0.18, 0.34);
        nib.scale.set(1.18, 0.6, 0.85);
        nib.rotation.set(i * 0.7, i * 1.1, 0.3);
        root.add(nib);
      }
    } else if (id === 'caramel-drift') {
      root.add(
        makeCaramelRibbon(
          [
            new THREE.Vector3(-1.38, -1.52, 0.22),
            new THREE.Vector3(-1.22, -1.82, 0.4),
            new THREE.Vector3(-0.88, -1.94, 0.44),
          ],
          0.072,
          true,
          0xc86b12
        )
      );
    } else if (id === 'pistachio-praline') {
      for (let i = 0; i < 3; i++) {
        const p = makePistachioKernel(1.28);
        p.position.set(-1.32 + i * 0.24, -1.88 + (i % 2) * 0.16, 0.38);
        p.rotation.set(i * 0.4, i * 0.9, 0.3);
        root.add(p);
      }
    } else if (id === 'berry-velvet') {
      const b1 = makeRaspberryGroup(1.3);
      b1.position.set(-1.3, -1.72, 0.4);
      root.add(b1);
    } else if (id === 'hazelnut-crisp') {
      const h1 = makeHazelnutGroup(1.32);
      h1.position.set(-1.3, -1.74, 0.4);
      root.add(h1);
    } else if (id === 'espresso-bark') {
      for (let i = 0; i < 3; i++) {
        const bean = makeCoffeeBeanGroup(1.28);
        bean.position.set(-1.28 + i * 0.28, -1.84, 0.4);
        bean.rotation.set(0.3, i * 1.2, 0.2);
        root.add(bean);
      }
    }
  }

  const smooth = (v: number) => {
    const c = Math.max(0, Math.min(1, v));
    return c * c * (3 - 2 * c);
  };

  /**
   * Strict 3-Stage KitKat Reveal:
   * - 0.00 -> 0.30 : Box lid flips open (gold foil stays tucked inside)
   * - 0.30 -> 0.62 : Sealed gold foil glides smoothly UP clear of the outer box
   * - 0.62 -> 1.00 : Foil wings unfold outward left/right to expose branded C&F chocolate
   */
  const setUnwrap = (amount: number) => {
    const t = Math.max(0, Math.min(1, amount));

    const stageLid = smooth(t / 0.3);
    const stageSlide = smooth((t - 0.3) / 0.32);
    const stageWings = smooth((t - 0.62) / 0.38);

    // Lid flips open smoothly backward over top crease (0 -> 122°)
    lidHinge.rotation.x = -stageLid * 2.13;

    // Outer carton stays strictly aligned on Z during slide-out so ZERO foil clips front wall
    pouchGroup.position.y = -stageSlide * 1.92 - stageWings * 0.42;
    pouchGroup.position.z = -stageWings * 0.28;
    pouchGroup.rotation.x = stageWings * 0.04;

    // Sealed golden foil packet stays centered inside cavity when closed, then glides strictly UP
    foilPacket.visible = t > 0.03;
    foilPacket.position.y = stageSlide * 0.92 + stageWings * 0.26;
    foilPacket.position.z = 0;

    // ONLY AFTER foil is out of the box (stageWings > 0) do left/right foil wings unfold outward
    leftWingHinge.rotation.y = -stageWings * 2.08; // swings outward left & back
    rightWingHinge.rotation.y = stageWings * 2.08; // swings outward right & back
    topFlapHinge.rotation.x = -stageWings * 1.95; // folds top golden lip backward

    // Gently pull exposed embossed chocolate slab forward once wings open
    barBody.position.z = stageWings * 0.06;
  };

  setUnwrap(opts?.initialUnwrap ?? 0);

  const applyProduct = (product: ChocolateProduct, aniso = maxAniso) => {
    const pal = getWrapperPalette(product.id);
    const nextFront = createCartonFrontTexture(product, aniso);
    const nextBack = createCartonBackTexture(product, aniso);
    const nextSide = createCartonSideTexture(product, aniso);
    const nextFoil = createGoldFoilWrapTexture(pal.foilColor, aniso);
    const nextStamp = createBrandedChocolateStampTexture(product.id, aniso);

    frontMat.map = nextFront;
    frontMat.needsUpdate = true;
    backMat.map = nextBack;
    backMat.needsUpdate = true;
    sideMat.map = nextSide;
    sideMat.needsUpdate = true;
    innerFoilMat.map = nextFoil;
    innerFoilMat.needsUpdate = true;
    stampMat.map = nextStamp;
    stampMat.bumpMap = nextStamp;
    stampMat.needsUpdate = true;

    curFrontTex.dispose();
    curBackTex.dispose();
    curSideTex.dispose();
    curFoilTex.dispose();
    curStampTex.dispose();

    curFrontTex = nextFront;
    curBackTex = nextBack;
    curSideTex = nextSide;
    curFoilTex = nextFoil;
    curStampTex = nextStamp;

    crimpMat.color.set(pal.bgDark);
    lidGoldInnerMat.color.set(pal.accent);

    const isBerry = product.id === 'berry-velvet';
    chocoMat.color.setHex(makeChocolateColor(product.id as BarStyleId));
    if (isBerry) {
      chocoMat.map = createBerrySwirlTexture(aniso);
    } else if (chocoMat.map) {
      chocoMat.map.dispose();
      chocoMat.map = null;
    }
    chocoMat.needsUpdate = true;
  };

  const disposeTextures = () => {
    curFrontTex.dispose();
    curBackTex.dispose();
    curSideTex.dispose();
    curFoilTex.dispose();
    curStampTex.dispose();
    cocoaBump.dispose();
    foilBump.dispose();
    if (chocoMat.map) chocoMat.map.dispose();
  };

  return {
    root,
    barBody,
    pouchGroup,
    innerFoil,
    frontMat,
    backMat,
    crimpMat,
    chocoMat,
    innerFoilMat,
    applyProduct,
    setUnwrap,
    disposeTextures,
  };
}

/**
 * Builds a rich, sculpted retail pillowed wrapped 3D chocolate bar for
 * Shop thumbnails and quick-view turntable inspection.
 */
export function buildProductChocolateBar(
  product: ChocolateProduct,
  maxAniso = 4
): THREE.Group {
  const rig = buildFeastablesWrappedBar(product, maxAniso, {
    initialUnwrap: 0,
    withGarnish: true,
  });
  rig.root.rotation.set(-0.08, -0.24, 0.08);
  rig.root.scale.setScalar(0.86);
  return rig.root;
}

/** @deprecated Legacy slab-only builder retained solely if referenced. */
export function buildLegacyProductChocolateBar(
  product: ChocolateProduct,
  maxAniso = 4
): THREE.Group {
  const id = product.id as BarStyleId;
  const root = new THREE.Group();
  const cocoaBump = createCocoaBumpTexture(maxAniso);
  const foilBump = createFoilBumpTexture(maxAniso);

  const isBerry = id === 'berry-velvet';
  const chocoMat = new THREE.MeshPhysicalMaterial({
    color: makeChocolateColor(id),
    ...(isBerry ? { map: createBerrySwirlTexture(maxAniso) } : {}),
    roughness: isBerry ? 0.34 : id === 'espresso-bark' ? 0.42 : 0.34,
    metalness: 0.02,
    bumpMap: cocoaBump,
    bumpScale: 0.015,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
  });

  const barGroup = new THREE.Group();

  // Base sculpted chocolate slab & 4x2 beveled squares for standard bars
  const buildFullSlab = () => {
    const slabShape = roundedRectShape(2.75, 1.85, 0.12);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 10,
    });
    slabGeo.center();
    const slab = new THREE.Mesh(slabGeo, chocoMat);
    slab.castShadow = true;
    slab.receiveShadow = true;
    barGroup.add(slab);

    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        const sq = makeBeveledSquare(0.55, 0.72, 0.12, 0.04, chocoMat);
        sq.position.set(-0.96 + c * 0.64, -0.44 + r * 0.88, 0.15);
        barGroup.add(sq);
      }
    }
  };

  if (id === 'midnight-truffle') {
    buildFullSlab();

    // Crinkled golden foil cleanly peeking out from under the sleeve on the left
    const foil = makeCrinkledFoilSheet(0.68, 2.04, '#dfa039', foilBump, 'left');
    foil.position.set(0.32, 0, 0.31);
    barGroup.add(foil);

    // High-contrast dark-cocoa embossed sleeve positioned strictly in FRONT of foil & bar
    const sleeveTex = createSleeveLabelTexture(
      '78%',
      'Midnight',
      '#e7ae46',
      '#28130b',
      maxAniso,
      '#fff5de',
      '#e8b962',
      320,
      560
    );
    const wrapSleeve = makeSleeveBox(1.16, 2.08, 0.68, sleeveTex, '#221009');
    wrapSleeve.position.set(0.95, 0, 0.08); // Front face at z = 0.42 > foil z=0.31
    barGroup.add(wrapSleeve);

    // Scattered 3D cacao nibs
    const nibMat = new THREE.MeshStandardMaterial({ color: 0x26110a, roughness: 0.62 });
    const nibGeo = new THREE.DodecahedronGeometry(0.085, 0);
    for (let i = 0; i < 8; i++) {
      const nib = new THREE.Mesh(nibGeo, nibMat);
      nib.position.set(-1.32 + (i % 4) * 0.44, -1.16 - Math.floor(i / 4) * 0.2, 0.12);
      nib.scale.set(1.2, 0.55, 0.85);
      nib.rotation.set(i * 0.6, i * 1.1, i * 0.3);
      nib.castShadow = true;
      barGroup.add(nib);
    }
  } else if (id === 'caramel-drift') {
    // Two snapped milk chocolate halves WITH crisp 2x2 beveled squares on each half
    const buildHalf = (xCenter: number, rotZ: number) => {
      const half = new THREE.Group();
      const slab = makeBeveledSquare(1.22, 1.82, 0.24, 0.05, chocoMat);
      half.add(slab);
      for (let c = 0; c < 2; c++) {
        for (let r = 0; r < 2; r++) {
          const sq = makeBeveledSquare(0.49, 0.72, 0.11, 0.036, chocoMat);
          sq.position.set(-0.29 + c * 0.58, -0.44 + r * 0.88, 0.15);
          half.add(sq);
        }
      }
      half.position.set(xCenter, 0, 0);
      half.rotation.z = rotZ;
      return half;
    };

    barGroup.add(buildHalf(-0.96, 0.08));
    barGroup.add(buildHalf(0.96, -0.08));

    // Rich glossy molten amber caramel ribbons stretching smoothly across the break
    barGroup.add(
      makeCaramelRibbon(
        [
          new THREE.Vector3(-0.38, 0.46, 0.06),
          new THREE.Vector3(-0.08, 0.38, 0.14),
          new THREE.Vector3(0.08, 0.34, 0.13),
          new THREE.Vector3(0.38, 0.42, 0.06),
        ],
        0.095,
        true,
        0xbe630d
      )
    );
    barGroup.add(
      makeCaramelRibbon(
        [
          new THREE.Vector3(-0.38, 0.02, 0.05),
          new THREE.Vector3(0.0, -0.05, 0.15),
          new THREE.Vector3(0.38, 0.03, 0.05),
        ],
        0.11,
        true,
        0xcf7216
      )
    );
    barGroup.add(
      makeCaramelRibbon(
        [
          new THREE.Vector3(-0.36, -0.46, 0.05),
          new THREE.Vector3(0.02, -0.36, 0.12),
          new THREE.Vector3(0.36, -0.44, 0.05),
        ],
        0.082,
        true,
        0xb35b0b
      )
    );

    // Crinkled golden foil cleanly wrapped behind the outer edge of the left half
    const foil = makeCrinkledFoilSheet(0.68, 2.02, '#e39e38', foilBump, 'left');
    foil.position.set(-1.38, 0.04, 0.29);
    foil.rotation.z = 0.08;
    barGroup.add(foil);

    // Sparkling flaky sea salt crystals resting on top of the right & left squares
    const saltSpots: [number, number, number][] = [
      [0.68, 0.56, 0.28],
      [1.12, 0.22, 0.28],
      [0.78, -0.46, 0.28],
      [-0.64, 0.34, 0.28],
      [-0.86, -0.5, 0.28],
      [0.12, 0.14, 0.21],
    ];
    saltSpots.forEach(([x, y, z], i) => {
      const salt = makeSaltCrystal(0.95 + (i % 3) * 0.18);
      salt.position.set(x, y, z);
      salt.rotation.set(i * 0.4, i * 0.8, 0.2);
      barGroup.add(salt);
    });
  } else if (id === 'pistachio-praline') {
    buildFullSlab();

    // Rich roasted emerald pistachio kernels tucked naturally along left half
    for (let i = 0; i < 12; i++) {
      const nut = makePistachioKernel(0.92 + (i % 3) * 0.16);
      nut.position.set(
        -1.26 + (i % 3) * 0.34,
        -0.66 + Math.floor(i / 3) * 0.44,
        0.26
      );
      nut.rotation.set(i * 0.5, i * 0.8, i * 0.3);
      barGroup.add(nut);
    }

    // Crisp kraft parchment wrap around right half with bold dark espresso ink
    const parchmentTex = createSleeveLabelTexture(
      'VEGAN',
      'Pistachio',
      '#356241',
      '#efe1c4',
      maxAniso,
      '#24130b',
      '#356241',
      360,
      540
    );
    const parchment = makeSleeveBox(1.36, 2.08, 0.68, parchmentTex, '#dfd0b2');
    parchment.position.set(0.78, 0, 0.08); // Front face at z = 0.42
    barGroup.add(parchment);

    // Kitchen twine ribbon & bow cleanly sitting in front of sleeve face (z = 0.44)
    const twineMat = new THREE.MeshStandardMaterial({ color: 0x8f6b41, roughness: 0.9 });
    const twine = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.13, 0.72), twineMat);
    twine.position.set(0.78, 0, 0.08);
    barGroup.add(twine);
    const bowGeo = new THREE.TorusGeometry(0.15, 0.026, 8, 18);
    const bowL = new THREE.Mesh(bowGeo, twineMat);
    bowL.position.set(0.62, 0.02, 0.44);
    bowL.rotation.set(0.2, 0.3, 0.4);
    const bowR = new THREE.Mesh(bowGeo, twineMat);
    bowR.position.set(0.94, 0.02, 0.44);
    bowR.rotation.set(-0.2, -0.3, -0.4);
    barGroup.add(bowL, bowR);
  } else if (id === 'berry-velvet') {
    buildFullSlab();

    // Rose-gold crinkled foil cleanly framing the left edge (never intersecting sleeve/bar top)
    const foil = makeCrinkledFoilSheet(0.72, 2.02, '#d8927c', foilBump, 'left');
    foil.position.set(-1.12, 0, 0.31);
    barGroup.add(foil);

    const b1 = makeRaspberryGroup(1.25);
    b1.position.set(1.06, 1.06, 0.24);
    const b2 = makeRaspberryGroup(1.12);
    b2.position.set(-0.18, -1.1, 0.24);
    const b3 = makeRaspberryGroup(0.98);
    b3.position.set(1.38, -0.5, 0.22);
    barGroup.add(b1, b2, b3);
  } else if (id === 'hazelnut-crisp') {
    buildFullSlab();

    const foil = makeCrinkledFoilSheet(0.76, 2.02, '#dfa039', foilBump, 'right');
    foil.position.set(1.12, 0, 0.31);
    barGroup.add(foil);

    const h1 = makeHazelnutGroup(1.18);
    h1.position.set(-0.92, -1.12, 0.25);
    const h2 = makeHazelnutGroup(1.0);
    h2.position.set(-0.42, 0.45, 0.33);
    const h3 = makeHazelnutGroup(0.92);
    h3.position.set(-1.08, 0.14, 0.33);
    const h4 = makeHazelnutGroup(1.08);
    h4.position.set(1.16, -1.04, 0.22);
    barGroup.add(h1, h2, h3, h4);
  } else if (id === 'espresso-bark') {
    buildFullSlab();

    const foil = makeCrinkledFoilSheet(0.76, 2.0, '#c29044', foilBump, 'right');
    foil.position.set(1.12, 0, 0.31);
    barGroup.add(foil);

    const positions: [number, number, number, number][] = [
      [-0.86, 0.42, 0.34, 0.4],
      [-0.36, -0.34, 0.35, -0.7],
      [-1.08, -0.5, 0.33, 1.2],
      [-0.48, 1.0, 0.14, 0.2],
      [0.14, -1.1, 0.14, -1.1],
      [-1.12, -1.1, 0.14, 0.8],
      [-0.08, 0.44, 0.33, 2.1],
    ];
    for (const [x, y, z, rot] of positions) {
      const bean = makeCoffeeBeanGroup(1.22);
      bean.position.set(x, y, z);
      bean.rotation.set(0.18, rot, 0.1);
      barGroup.add(bean);
    }
  }

  barGroup.rotation.set(-0.32, -0.2, 0.1);
  root.add(barGroup);
  return root;
}

/**
 * Full interactive 3D hero composition: rich walnut plinth, brass inlay rim,
 * cleanly layered unwrapped dark chocolate bar with 24k foil peeking cleanly
 * above the embossed Crumb & Foil sleeve, organic caramel swirls framing behind
 * the bar (never blocking the label!), and grounded hazelnuts & coffee beans.
 */
export function buildHeroStudioScene(maxAniso = 4): {
  group: THREE.Group;
  orbitGroup: THREE.Group;
  barGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const cocoaBump = createCocoaBumpTexture(maxAniso);
  const foilBump = createFoilBumpTexture(maxAniso);

  // Rich walnut wooden tasting plinth
  const plinthGeo = new THREE.CylinderGeometry(3.35, 3.6, 0.42, 48);
  const plinthMat = new THREE.MeshStandardMaterial({
    map: createWoodPlinthTexture(maxAniso),
    roughness: 0.72,
    metalness: 0.04,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -1.78;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Brushed brass inlay rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.37, 0.045, 10, 64),
    new THREE.MeshStandardMaterial({ color: 0xd09234, metalness: 0.88, roughness: 0.28 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -1.58;
  group.add(rim);

  // Grounded soft contact shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 36),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.55;
  group.add(shadowDisc);

  // Hero tilted unwrapped dark chocolate bar with STRICT Z-layering (zero clipping!)
  const barGroup = new THREE.Group();
  const darkMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c140b,
    roughness: 0.34,
    metalness: 0.03,
    bumpMap: cocoaBump,
    bumpScale: 0.015,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
  });

  const slabGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.15, 3.1, 0.14), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 3,
  });
  slabGeo.center();
  const slab = new THREE.Mesh(slabGeo, darkMat);
  slab.castShadow = true;
  slab.receiveShadow = true;
  barGroup.add(slab);

  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 4; r++) {
      const sq = makeBeveledSquare(0.56, 0.62, 0.13, 0.042, darkMat);
      sq.position.set(-0.66 + c * 0.66, -1.02 + r * 0.68, 0.17);
      barGroup.add(sq);
    }
  }

  // Layer 2: Crinkled golden foil back + left/right wings + top lip peeking neatly above sleeve
  const foilBack = makeCrinkledFoilSheet(2.38, 2.0, '#d8962e', foilBump, 'none');
  foilBack.position.set(0, -0.78, -0.22);
  barGroup.add(foilBack);

  const foilPeek = makeCrinkledFoilSheet(2.36, 0.68, '#eab349', foilBump, 'bottom');
  foilPeek.position.set(0, -0.02, 0.34); // Peeks neatly above the sleeve (top edge y=-0.31)
  barGroup.add(foilPeek);

  const foilLeftWing = makeCrinkledFoilSheet(0.76, 1.55, '#d69530', foilBump, 'left');
  foilLeftWing.position.set(-1.38, -0.42, 0.22);
  foilLeftWing.rotation.set(0.12, -0.62, 0.26);
  barGroup.add(foilLeftWing);

  const foilRightWing = makeCrinkledFoilSheet(0.76, 1.55, '#eab44c', foilBump, 'right');
  foilRightWing.position.set(1.38, -0.42, 0.22);
  foilRightWing.rotation.set(0.12, 0.62, -0.26);
  barGroup.add(foilRightWing);

  // Layer 3: Crisp embossed paper wrap sleeve strictly IN FRONT of chocolate & foil (z face = +0.44)
  const heroSleeveTex = createSleeveLabelTexture(
    'Crumb & Foil',
    '78% Dark · Small Batch',
    '#c87a24',
    '#f5e5c5',
    maxAniso,
    '#24130b',
    '#6a3d22'
  );
  const sleeve = makeSleeveBox(2.38, 1.34, 0.78, heroSleeveTex, '#e3d0ad');
  sleeve.position.set(0, -0.96, 0.05); // Front face at z = 0.44 > foilPeek z=0.34
  barGroup.add(sleeve);

  barGroup.position.set(0.28, 0.28, 0);
  barGroup.rotation.set(-0.14, -0.28, -0.1);
  group.add(barGroup);

  // Organic molten caramel ribbons framing BEHIND and AROUND the plinth (never blocking bar face!)
  const orbitGroup = new THREE.Group();
  orbitGroup.add(
    makeCaramelRibbon(
      [
        new THREE.Vector3(-2.35, -1.42, 0.35),
        new THREE.Vector3(-1.95, -0.35, -0.65),
        new THREE.Vector3(-0.9, 1.05, -0.95),
        new THREE.Vector3(0.95, 1.25, -0.78),
        new THREE.Vector3(2.15, 0.15, -0.25),
        new THREE.Vector3(2.45, -1.35, 0.45),
      ],
      0.088,
      true,
      0xbc6410
    )
  );

  orbitGroup.add(
    makeCaramelRibbon(
      [
        new THREE.Vector3(1.55, -1.48, 1.15),
        new THREE.Vector3(2.1, -1.44, 0.35),
        new THREE.Vector3(2.35, -0.95, -0.45),
      ],
      0.068,
      true,
      0xcf7719
    )
  );

  // Grounded roasted hazelnuts resting naturally on the walnut plinth
  const nutSpots: [number, number, number, number][] = [
    [-1.92, -1.37, 0.92, 1.3],
    [-1.42, -1.41, 1.5, 1.02],
    [1.82, -1.37, 1.08, 1.24],
    [2.16, -1.39, 0.25, 0.98],
  ];
  for (const [x, y, z, s] of nutSpots) {
    const n = makeHazelnutGroup(s);
    n.position.set(x, y, z);
    n.rotation.set(0.25, z * 1.4, x * 0.2);
    orbitGroup.add(n);
  }

  // Scattered espresso coffee beans resting around the plinth
  const beanSpots: [number, number, number, number][] = [
    [-2.18, -1.49, 0.15, 0.6],
    [-1.02, -1.49, 1.95, 1.4],
    [1.22, -1.49, 1.85, -0.8],
    [2.28, -1.49, -0.35, 2.1],
    [-1.65, -1.49, -0.85, 0.9],
  ];
  for (const [x, y, z, rot] of beanSpots) {
    const bean = makeCoffeeBeanGroup(1.2);
    bean.position.set(x, y, z);
    bean.rotation.set(0.05, rot, 0.04);
    orbitGroup.add(bean);
  }

  group.add(orbitGroup);
  return { group, orbitGroup, barGroup };
}

/**
 * Builds the GSAP ScrollTrigger interactive 3D chocolate unwrapping assembly
 * with rich velvety dark cocoa contrast and crisp embossed gold squares.
 */
export function buildUnwrapAssembly(
  squareLabels: { title: string; cacao: string }[],
  maxAniso = 4
): {
  root: THREE.Group;
  barBody: THREE.Group;
  sleeve: THREE.Mesh;
  leftFoil: THREE.Group;
  rightFoil: THREE.Group;
  squares: THREE.Mesh[];
} {
  const root = new THREE.Group();
  const cocoaBump = createCocoaBumpTexture(maxAniso);
  const foilBump = createFoilBumpTexture(maxAniso);

  const barBody = new THREE.Group();
  const darkMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b130a,
    roughness: 0.42,
    metalness: 0.02,
    bumpMap: cocoaBump,
    bumpScale: 0.015,
    clearcoat: 0.22,
    clearcoatRoughness: 0.45,
  });

  const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.45, 3.35, 0.14), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, darkMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  barBody.add(baseMesh);

  // 6 clickable embossed squares with crisp high-contrast gold stamp decals
  const squares: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 2;
    const row = 2 - Math.floor(i / 2);
    const meta = squareLabels[i] ?? { title: 'Note', cacao: '78%' };
    const topTex = createSquareStampTexture(
      meta.title.split(' ')[0],
      meta.cacao,
      '#30160c',
      '#f9dc91'
    );
    const sq = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.92, 0.16), darkMat);
    const stampMat = new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.62,
      metalness: 0.08,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const stampPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.82), stampMat);
    stampPlane.position.z = 0.088;
    sq.add(stampPlane);
    sq.position.set(-0.56 + col * 1.12, -1.04 + row * 1.04, 0.2);
    sq.userData = { squareIndex: i, baseZ: 0.2, stampMat };
    sq.castShadow = true;
    barBody.add(sq);
    squares.push(sq);
  }

  root.add(barBody);

  // Foil liner back
  const backFoil = makeCrinkledFoilSheet(2.65, 3.45, '#b67822', foilBump, 'none');
  backFoil.position.set(0, -0.05, -0.22);
  root.add(backFoil);

  // Hinged left & right antique golden foil flaps
  const leftFoil = new THREE.Group();
  leftFoil.position.set(-1.32, -0.35, 0.29);
  const leftSheet = makeCrinkledFoilSheet(1.42, 2.7, '#e2a33d', foilBump, 'left');
  leftSheet.position.set(0.7, 0.15, 0);
  leftFoil.add(leftSheet);
  root.add(leftFoil);

  const rightFoil = new THREE.Group();
  rightFoil.position.set(1.32, -0.35, 0.29);
  const rightSheet = makeCrinkledFoilSheet(1.42, 2.7, '#d69530', foilBump, 'right');
  rightSheet.position.set(-0.7, 0.15, 0);
  rightFoil.add(rightSheet);
  root.add(rightFoil);

  // Sliding outer kraft sleeve strictly in FRONT of foil wings
  const sleeveTex = createSleeveLabelTexture(
    'Crumb & Foil',
    'Small-Batch · 78% Dark',
    '#c87a24',
    '#f3e2c2',
    maxAniso,
    '#24130b',
    '#6a3d22'
  );
  const sleeve = makeSleeveBox(2.72, 1.9, 0.78, sleeveTex, '#e3cfa9');
  sleeve.position.set(0, -0.78, 0.08);
  root.add(sleeve);

  return { root, barBody, sleeve, leftFoil, rightFoil, squares };
}

/**
 * Builds a rich storybook 3D Cocoa Valley floating island diorama with cocoa
 * rock base, terraced emerald hills, deep-amber molten caramel river & wooden
 * bridge, lush cacao trees with ribbed pods, copper caramel kettle on stones,
 * double-wheel granite melanger, and toasted hazelnut/pistachio cluster.
 */
export function buildCocoaValleyDiorama(): {
  group: THREE.Group;
  steamMeshes: THREE.Mesh[];
  wheelMesh: THREE.Mesh;
  markerAnchors: { id: string; position: THREE.Vector3 }[];
} {
  const group = new THREE.Group();

  // Rich warm-cocoa earth floating island base
  const islandTop = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.15, 0.72, 36),
    new THREE.MeshStandardMaterial({ color: 0x9b7042, roughness: 0.9 })
  );
  islandTop.position.y = -0.36;
  islandTop.receiveShadow = true;
  group.add(islandTop);

  // Meadow turf lip atop the island
  const turfTop = new THREE.Mesh(
    new THREE.CylinderGeometry(5.42, 5.55, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: 0x6f8c46, roughness: 0.88 })
  );
  turfTop.position.y = 0.02;
  turfTop.receiveShadow = true;
  group.add(turfTop);

  const islandBottom = new THREE.Mesh(
    new THREE.ConeGeometry(5.15, 2.6, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b2615, roughness: 0.94, flatShading: true })
  );
  islandBottom.rotation.x = Math.PI;
  islandBottom.position.y = -1.96;
  group.add(islandBottom);

  // Secondary rocky cliff strata ring & sculpted underside rock shards
  const strataRing = new THREE.Mesh(
    new THREE.CylinderGeometry(5.32, 4.45, 0.56, 18),
    new THREE.MeshStandardMaterial({ color: 0x6f4629, roughness: 0.92, flatShading: true })
  );
  strataRing.position.y = -0.96;
  group.add(strataRing);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.92, flatShading: true });
  const shardPositions: [number, number, number, number][] = [
    [-4.2, -1.65, 2.2, 0.55],
    [4.1, -1.85, 1.9, 0.48],
    [-2.4, -2.55, -2.8, 0.62],
    [2.6, -2.25, -2.9, 0.45],
  ];
  for (const [x, y, z, s] of shardPositions) {
    const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    shard.position.set(x, y, z);
    shard.scale.set(1.1, 1.45, 0.9);
    shard.rotation.set(x * 0.3, z * 0.4, 0.2);
    group.add(shard);
  }

  // Terraced mossy-emerald & warm ochre hills
  const hills: [number, number, number, number, number, number][] = [
    [-2.5, 0.08, -1.65, 2.35, 0.78, 0x52753b],
    [2.55, 0.12, -1.8, 2.15, 0.72, 0x668440],
    [0.15, 0.18, -2.55, 2.6, 0.96, 0x4a6b35],
    [-3.15, 0.06, 1.35, 1.55, 0.5, 0x9d7441],
  ];
  for (const [x, y, z, r, h, col] of hills) {
    const hill = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.76, r, h, 24),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.86 })
    );
    hill.position.set(x, y + h * 0.45, z);
    hill.receiveShadow = true;
    hill.castShadow = true;
    group.add(hill);
  }

  // Stone-and-timber Cacao Roastery & Drying Pavilion on the back ridge
  const roastery = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xead8be, roughness: 0.88 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x5a341c, roughness: 0.84 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xa64928, roughness: 0.72, flatShading: true });
  const doorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd185,
    emissive: 0xd98426,
    emissiveIntensity: 0.85,
    roughness: 0.4,
  });

  const baseWall = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.92, 1.24), plasterMat);
  baseWall.position.y = 0.46;
  baseWall.castShadow = true;
  baseWall.receiveShadow = true;
  roastery.add(baseWall);

  // Dark stone foundation plinth anchoring the pavilion to the hillside
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.14, 1.38),
    new THREE.MeshStandardMaterial({ color: 0x625042, roughness: 0.92 })
  );
  plinth.position.y = 0.07;
  roastery.add(plinth);

  // Architectural dark timber corner posts & eave fascia beams
  for (const cx of [-0.88, 0.88]) {
    for (const cz of [-0.61, 0.61]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 0.08), timberMat);
      post.position.set(cx, 0.48, cz);
      roastery.add(post);
    }
  }
  const beamFront = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.08), timberMat);
  beamFront.position.set(0, 0.9, 0.61);
  const beamMid = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.06), timberMat);
  beamMid.position.set(0, 0.16, 0.62);
  roastery.add(beamFront, beamMid);

  // Timber-framed warm lit doorway
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.05), timberMat);
  doorFrame.position.set(0, 0.34, 0.62);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.07), doorGlowMat);
  door.position.set(0, 0.31, 0.635);
  roastery.add(doorFrame, door);

  // Timber-framed glowing side windows with cross muntins
  for (const wx of [-0.54, 0.54]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.05), timberMat);
    frame.position.set(wx, 0.54, 0.62);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.07), doorGlowMat);
    win.position.set(wx, 0.54, 0.635);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.08), timberMat);
    crossV.position.set(wx, 0.54, 0.64);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), timberMat);
    crossH.position.set(wx, 0.54, 0.64);
    roastery.add(frame, win, crossV, crossH);
  }

  // Terracotta pitched roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.78, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.12, 1, 0.88);
  roof.position.y = 1.28;
  roof.castShadow = true;
  roastery.add(roof);

  // Chimney stack with terracotta cap
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.26), timberMat);
  chimney.position.set(0.56, 1.4, -0.2);
  chimney.castShadow = true;
  const chCap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.34), roofMat);
  chCap.position.set(0.56, 1.72, -0.2);
  roastery.add(chimney, chCap);

  // Drying rack deck beside pavilion with toasted cacao beans
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.52), timberMat);
  rack.position.set(-1.35, 0.28, 0.16);
  roastery.add(rack);
  for (let i = 0; i < 6; i++) {
    const bean = makeCoffeeBeanGroup(0.65);
    bean.position.set(-1.62 + (i % 3) * 0.26, 0.33, 0.04 + Math.floor(i / 3) * 0.22);
    bean.rotation.y = i * 0.8;
    roastery.add(bean);
  }
  for (const rx of [-1.72, -0.98]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 6), timberMat);
    leg.position.set(rx, 0.14, 0.16);
    roastery.add(leg);
  }

  roastery.position.set(0.18, 1.02, -2.42);
  roastery.rotation.y = -0.18;
  group.add(roastery);

  // Deep glossy amber molten caramel river + cascading waterfall over front cliff rim
  const river = makeCaramelRibbon(
    [
      new THREE.Vector3(-4.5, 0.12, -0.35),
      new THREE.Vector3(-1.9, 0.12, 0.85),
      new THREE.Vector3(0.35, 0.12, 1.45),
      new THREE.Vector3(2.35, 0.12, 1.15),
      new THREE.Vector3(3.18, 0.11, 3.85),
    ],
    0.4,
    true,
    0xc46b10
  );
  river.scale.y = 0.26;
  group.add(river);

  // Molten caramel waterfall pouring down front cliff edge
  const waterfall = makeCaramelRibbon(
    [
      new THREE.Vector3(3.18, 0.08, 3.85),
      new THREE.Vector3(3.38, -0.22, 4.42),
      new THREE.Vector3(3.52, -1.25, 4.55),
      new THREE.Vector3(3.55, -2.25, 4.48),
    ],
    0.26,
    true,
    0xd37918
  );
  group.add(waterfall);

  // Arched wooden footbridge spanning the caramel river
  const bridgeGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d3f22, roughness: 0.85 });
  for (let i = -3; i <= 3; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.82), woodMat);
    plank.position.set(i * 0.2, 0.28 + Math.cos(i * 0.42) * 0.12, 0);
    plank.castShadow = true;
    bridgeGroup.add(plank);
  }
  const railGeo = new THREE.BoxGeometry(1.45, 0.05, 0.05);
  const railL = new THREE.Mesh(railGeo, woodMat);
  railL.position.set(0, 0.56, -0.36);
  const railR = new THREE.Mesh(railGeo, woodMat);
  railR.position.set(0, 0.56, 0.36);
  const postGeo = new THREE.BoxGeometry(0.06, 0.34, 0.06);
  for (const px of [-0.6, 0, 0.6]) {
    for (const pz of [-0.36, 0.36]) {
      const post = new THREE.Mesh(postGeo, woodMat);
      post.position.set(px, 0.41, pz);
      post.castShadow = true;
      bridgeGroup.add(post);
    }
  }
  bridgeGroup.add(railL, railR);
  bridgeGroup.position.set(0.92, 0.04, 1.24);
  bridgeGroup.rotation.y = 0.28;
  group.add(bridgeGroup);

  // Lush multi-cluster Cacao Trees with ribbed amber/burgundy cacao pods
  const treeSpots: [number, number, number, number][] = [
    [-2.75, 0.68, -1.55, 1.18],
    [-1.48, 0.62, -2.18, 0.98],
    [-3.38, 0.14, -0.45, 0.9],
  ];
  for (const [x, y, z, s] of treeSpots) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.24, 1.62, 10),
      new THREE.MeshStandardMaterial({ color: 0x4b2a17, roughness: 0.92 })
    );
    trunk.position.y = 0.81;
    trunk.castShadow = true;
    tree.add(trunk);

    const cColors = [0x2c5c2c, 0x3b7236, 0x4f8842];
    const cOffsets: [number, number, number, number][] = [
      [0, 1.92, 0, 0.8],
      [0.5, 1.6, 0.26, 0.56],
      [-0.45, 1.56, -0.22, 0.52],
    ];
    cOffsets.forEach(([ox, oy, oz, rad], idx) => {
      const c = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rad, 1),
        new THREE.MeshStandardMaterial({ color: cColors[idx], roughness: 0.82 })
      );
      c.position.set(ox, oy, oz);
      c.scale.set(1.14, 0.86, 1.06);
      c.castShadow = true;
      tree.add(c);
    });

    const podColors = [0xd47d1e, 0x842623, 0xe0a22e];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const pod = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 10, 10),
        new THREE.MeshStandardMaterial({ color: podColors[i], roughness: 0.44 })
      );
      pod.scale.set(0.75, 1.48, 0.75);
      pod.position.set(Math.cos(a) * 0.28, 0.9 + i * 0.14, Math.sin(a) * 0.28);
      pod.castShadow = true;
      tree.add(pod);
    }

    tree.position.set(x, y, z);
    tree.scale.setScalar(s);
    group.add(tree);
  }

  // Copper Caramel Kettle seated on hearth stones with brass spigot & molten vortex
  const kettleGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4b4440, roughness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdca443, metalness: 0.92, roughness: 0.22 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat);
    stone.position.set(Math.cos(a) * 0.56, 0.14, Math.sin(a) * 0.56);
    stone.scale.set(1.1, 0.65, 1.0);
    kettleGroup.add(stone);
  }

  const kettle = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 24, 18, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.64),
    new THREE.MeshPhysicalMaterial({
      color: 0xc26525,
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.45,
    })
  );
  kettle.position.y = 0.58;
  kettle.castShadow = true;
  kettleGroup.add(kettle);

  const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.048, 10, 32), brassMat);
  rimTorus.rotation.x = Math.PI / 2;
  rimTorus.position.y = 0.88;
  kettleGroup.add(rimTorus);

  // Brass pouring spigot
  const spigot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 10), brassMat);
  spigot.rotation.z = Math.PI / 2;
  spigot.position.set(0.74, 0.54, 0);
  kettleGroup.add(spigot);

  const moltenFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0xcf7214,
      roughness: 0.1,
      clearcoat: 0.96,
      emissive: 0x3b1a02,
      emissiveIntensity: 0.34,
    })
  );
  moltenFill.rotation.x = -Math.PI / 2;
  moltenFill.position.y = 0.86;
  kettleGroup.add(moltenFill);

  const paddle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 1.38, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.86 })
  );
  paddle.position.set(0.24, 1.16, 0);
  paddle.rotation.z = -0.35;
  kettleGroup.add(paddle);
  kettleGroup.position.set(-0.92, 0.08, 1.85);
  group.add(kettleGroup);

  // Gentle rising warm steam puffs directly over kettle
  const steamMeshes: THREE.Mesh[] = [];
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xfff3de,
    transparent: true,
    opacity: 0.45,
    roughness: 0.95,
  });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14 + i * 0.04, 10, 10), steamMat);
    puff.position.set(-0.92 + (i - 1) * 0.14, 1.44 + i * 0.32, 1.85);
    steamMeshes.push(puff);
    group.add(puff);
  }

  // Oversized toasted hazelnuts & emerald pistachios
  const nutCluster = new THREE.Group();
  const h1 = makeHazelnutGroup(2.15);
  h1.position.set(0, 0.36, 0);
  const h2 = makeHazelnutGroup(1.7);
  h2.position.set(0.66, 0.28, 0.26);
  h2.rotation.z = 0.5;
  const p1 = makePistachioKernel(2.6);
  p1.position.set(-0.56, 0.22, 0.44);
  const p2 = makePistachioKernel(2.2);
  p2.position.set(0.18, 0.18, 0.68);
  p2.rotation.y = 0.8;
  nutCluster.add(h1, h2, p1, p2);
  nutCluster.position.set(2.35, 0.48, -1.65);
  group.add(nutCluster);

  // Brass-collared Granite Stone Melanger Grinder with double roller wheels
  const millGroup = new THREE.Group();
  const millDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.9, 0.66, 28),
    new THREE.MeshStandardMaterial({ color: 0x4b4440, roughness: 0.82 })
  );
  millDrum.position.y = 0.33;
  millDrum.castShadow = true;
  millGroup.add(millDrum);

  const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.045, 10, 32), brassMat);
  brassCollar.rotation.x = Math.PI / 2;
  brassCollar.position.y = 0.36;
  millGroup.add(brassCollar);

  const millRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.075, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0x675f59, roughness: 0.72 })
  );
  millRim.rotation.x = Math.PI / 2;
  millRim.position.y = 0.66;
  millGroup.add(millRim);

  const cocoaPool = new THREE.Mesh(
    new THREE.CircleGeometry(0.76, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x2b1209, roughness: 0.14, clearcoat: 0.92 })
  );
  cocoaPool.rotation.x = -Math.PI / 2;
  cocoaPool.position.y = 0.67;
  millGroup.add(cocoaPool);

  const wheelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20),
    new THREE.MeshStandardMaterial({ color: 0x7e766f, roughness: 0.68 })
  );
  wheelMesh.rotation.z = Math.PI / 2;
  wheelMesh.position.set(0.36, 0.88, 0);
  wheelMesh.castShadow = true;

  const wheelL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20),
    new THREE.MeshStandardMaterial({ color: 0x7e766f, roughness: 0.68 })
  );
  wheelL.rotation.z = Math.PI / 2;
  wheelL.position.set(-0.36, 0.88, 0);
  wheelL.castShadow = true;

  const axle = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.85 })
  );
  axle.position.set(0, 0.88, 0);
  const centerPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.56, 12),
    brassMat
  );
  centerPost.position.set(0, 0.92, 0);
  millGroup.add(wheelMesh, wheelL, axle, centerPost);

  millGroup.position.set(2.85, 0.08, 1.35);
  group.add(millGroup);

  // Scattered cocoa beans on western ochre terrace
  for (let i = 0; i < 4; i++) {
    const bean = makeCoffeeBeanGroup(2.1);
    bean.position.set(-3.45 + i * 0.38, 0.58, 1.1 + (i % 2) * 0.35);
    bean.rotation.set(0.1, i * 0.9, 0);
    group.add(bean);
  }

  // Elevated pin anchors so landmark cards pop cleanly above landmarks
  const markerAnchors = [
    { id: 'cacao-pods', position: new THREE.Vector3(-2.6, 2.95, -1.55) },
    { id: 'caramel-river', position: new THREE.Vector3(-0.92, 2.05, 1.85) },
    { id: 'hazelnuts', position: new THREE.Vector3(2.35, 1.85, -1.65) },
    { id: 'stone-mill', position: new THREE.Vector3(2.85, 1.95, 1.35) },
  ];

  return { group, steamMeshes, wheelMesh, markerAnchors };
}
