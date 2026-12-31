import * as THREE from 'three';

export const LIMIT = 28;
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
  parent.add(m);
  return m;
}

export function createWorld(scene) {
  const colliders = [];
  scene.background = new THREE.Color(0x8fd0e8);
  scene.fog = new THREE.Fog(0x8fd0e8, 35, 75);
  scene.add(new THREE.HemisphereLight(0xfff2d5, 0x8a6a50, 2));
  const sun = new THREE.DirectionalLight(0xffdfa8, 1.5);
  sun.position.set(10, 20, 8);
  scene.add(sun);

  block(scene, 0xd9b77e, 60, 1, 60, 0, -0.5, 0);   // الأرض
  block(scene, 0x66605c, 8, 0.04, 60, 0, 0.02, 0); // الشارع

  const colors = [0xe9a15b, 0x5fa8a0, 0xd9695a, 0xf0d27a];
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1;
    const x = side * 9, z = -18 + (i % 4) * 12, h = 5 + (i * 3) % 5;
    block(scene, colors[i % 4], 6, h, 8, x, h / 2, z);
    block(scene, 0x5a3825, 0.1, 2.2, 1.4, x - side * 3.05, 1.1, z);
    for (let y = 3.4; y < h; y += 2) {
      for (const dz of [-2.3, 2.3]) {
        block(scene, 0x3b5566, 0.1, 1, 1.2, x - side * 3.05, y, z + dz);
        block(scene, 0xf4ead2, 0.7, 0.15, 1.8, x - side * 3.35, y - 0.6, z + dz);
      }
    }
    colliders.push({ x, z, hw: 3, hd: 4 });
  }
  return colliders;
}
