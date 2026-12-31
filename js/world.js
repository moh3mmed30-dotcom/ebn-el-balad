import * as THREE from 'three';

const box = new THREE.BoxGeometry(1, 1, 1);
const mats = new Map();
export function mat(color) {
  if (!mats.has(color)) mats.set(color, new THREE.MeshLambertMaterial({ color }));
  return mats.get(color);
}
export function block(parent, color, w, h, d, x, y, z) {
  const m = new THREE.Mesh(box, mat(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

export function createWorld(scene) {
  const colliders = [], batch = new Map(), o = new THREE.Object3D();
  // كل لون بيترسم مرة واحدة علشان الأداء
  const add = (c, w, h, d, x, y, z) => {
    o.position.set(x, y, z); o.scale.set(w, h, d); o.updateMatrix();
    if (!batch.has(c)) batch.set(c, []);
    batch.get(c).push(o.matrix.clone());
  };
  const solid = (x, z, w, d) => colliders.push({ x, z, hw: w / 2, hd: d / 2 });
  const sign = (text, x, z, side) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#b3362c'; g.font = 'bold 36px sans-serif';
    g.textAlign = 'center'; g.fillText(text, 128, 45);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    m.position.set(x, 3.2, z); m.rotation.y = side * Math.PI / 2;
    scene.add(m);
  };
  const tree = (x, z) => {
    add(0x7a4a28, 0.4, 2, 0.4, x, 1, z);
    add(0x3f8f4a, 2, 1.4, 2, x, 2.6, z);
    add(0x55a85a, 1.3, 1, 1.3, x, 3.6, z);
    solid(x, z, 0.5, 0.5);
  };
  add(0xd9b77e, 140, 1, 140, 0, -0.5, 0);
  for (let r = -60; r <= 60; r += 30) {
    add(0x55514f, 8, 0.04, 128, r, 0.02, 0);
    add(0x55514f, 128, 0.04, 8, 0, 0.03, r);
    for (let s = -58; s < 60; s += 5) {
      add(0xf5e6b0, 0.2, 0.02, 2, r, 0.06, s);
      add(0xf5e6b0, 2, 0.02, 0.2, s, 0.06, r);
    }
  }
  const paint = [0xe9a15b, 0x5fa8a0, 0xd9695a, 0xf0d27a, 0xc9b59a, 0x8fb4d9, 0xd98ca6];
  const shop = [0xb3362c, 0x146c70, 0x2f4a7a];
  let n = 0;
  for (const cx of [-45, -15, 15, 45]) for (const cz of [-45, -15, 15, 45]) {
    if (cx === 15 && cz === 15) { // الجنينة
      add(0x7fbf5f, 20, 0.1, 20, cx, 0.05, cz);
      for (const a of [-7, 0, 7]) for (const b of [-7, 7]) tree(cx + a, cz + b);
      continue;
    }
    if (cx === -15 && cz === 15) { // المسجد
      add(0xf4ead2, 12, 6, 12, cx, 3, cz); add(0x2e8b6e, 7, 2, 7, cx, 7, cz);
      add(0xf4ead2, 2, 16, 2, cx + 7.5, 8, cz); add(0x2e8b6e, 2.6, 1, 2.6, cx + 7.5, 16, cz);
      add(0x2e8b6e, 0.1, 3, 2, cx + 6, 1.5, cz);
      solid(cx, cz, 12, 12); solid(cx + 7.5, cz, 2, 2);
      continue;
    }
    for (const dx of [-5, 5]) for (const dz of [-5, 5]) {
      n++;
      const x = cx + dx, z = cz + dz, h = 5 + (n * 7) % 8, c = paint[n % 7];
      const face = x + Math.sign(dx) * 3.55; // الواجهة ناحية الشارع
      add(c, 7, h, 7, x, h / 2, z);
      add(0x8a6a50, 7.4, 0.3, 7.4, x, h + 0.15, z);
      add(0x5a3825, 0.1, 2.2, 1.4, face, 1.1, z);
      add(shop[n % 3], 1, 0.2, 5, face, 2.6, z);
      for (let y = 4; y < h; y += 2.2) for (const k of [-1.8, 1.8]) {
        add(0x3b5566, 0.1, 1.1, 1.2, face, y, z + k);
        add(0xf4ead2, 0.6, 0.15, 1.7, face, y - 0.65, z + k);
        add(0x3b5566, 1.2, 1.1, 0.1, x + k, y, z + Math.sign(dz) * 3.55);
      }
      if (n % 3 === 0) add(0xdddddd, 1.2, 0.8, 1.2, x + 2, h + 0.7, z); // تانك مية
      for (const k of [-3.6, 3.6]) add(0xf4ead2, 7.4, 0.6, 0.2, x, h + 0.5, z + k);
      for (let y = 4; y < h; y += 2.2) add(0x333333, 0.08, 0.08, 5.4, x + Math.sign(dx) * 4.1, y - 0.1, z);
      if (n % 2) sign(['بقالة البركة', 'مخبز النور', 'قهوة الحبايب', 'كشري التحرير'][n % 4], face + Math.sign(dx) * 0.55, z, Math.sign(dx));
      solid(x, z, 7, 7);
    }
    tree(cx, cz);
  }
  // عربيات راكنة
  [[-2.8, 18], [2.8, -45], [32.8, 20], [-27.2, -18], [-57.2, 40]].forEach(([x, z], i) => {
    const c = i % 2 ? 0xffffff : 0x2f6fb0;
    add(c, 1.8, 0.8, 3.6, x, 0.8, z); add(0x9fd0e0, 1.6, 0.7, 2, x, 1.5, z);
    for (const a of [-0.9, 0.9]) for (const b of [-1.2, 1.2]) add(0x222222, 0.3, 0.7, 0.7, x + a, 0.35, z + b);
    solid(x, z, 1.8, 3.6);
  });
  const pc = document.createElement('canvas');
  pc.width = pc.height = 128;
  const pg = pc.getContext('2d');
  pg.fillStyle = '#fff'; pg.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    pg.fillStyle = `rgba(80,50,30,${Math.random() * 0.2})`;
    pg.fillRect(Math.random() * 128, Math.random() * 128, 3, 2);
  }
  const plaster = new THREE.CanvasTexture(pc);
  plaster.colorSpace = THREE.SRGBColorSpace;
  for (const [c, list] of batch) {
    const mesh = new THREE.InstancedMesh(box, mat(c), list.length);
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = mesh.receiveShadow = true;
    if (paint.includes(c)) mesh.material.map = plaster;
    scene.add(mesh);
  }
  scene.background = new THREE.Color(0x87cdee);
  scene.fog = new THREE.Fog(0x87cdee, 45, 110);
  scene.add(new THREE.HemisphereLight(0xfff2d5, 0x8a6a50, 1.7));
  const sun = new THREE.DirectionalLight(0xffdfa8, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
  scene.add(sun, sun.target);
  const follow = p => {
    sun.position.set(p.x + 12, 25, p.z + 9);
    sun.target.position.copy(p);
  };
  return { colliders, follow };
}
