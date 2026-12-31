import * as THREE from 'three';
import { block, mat } from './world.js';

const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14).rotateZ(Math.PI / 2);
function wheel(g, x, z) {
  const w = new THREE.Mesh(wheelGeo, mat(0x161616));
  w.position.set(x, 0.38, z); g.add(w);
  block(g, 0xcccccc, 0.3, 0.2, 0.2, x, 0.38, z);
}
export function makeTuk() {
  const g = new THREE.Group();
  block(g, 0x151515, 1.6, 0.8, 1.8, 0, 0.9, -0.4);
  block(g, 0x151515, 0.9, 0.9, 0.7, 0, 0.95, 0.85);
  block(g, 0x9fd0e0, 0.85, 0.7, 0.08, 0, 1.75, 1.05);
  block(g, 0xf2c200, 1.75, 0.2, 2.4, 0, 2.3, -0.1);
  block(g, 0x8a2020, 1.4, 0.5, 0.3, 0, 1.45, -1.15);
  for (const x of [-0.75, 0.75]) { block(g, 0xf2c200, 0.08, 1, 0.08, x, 1.75, -1.2); wheel(g, x, -0.8); }
  for (const x of [-0.42, 0.42]) block(g, 0xf2c200, 0.07, 0.9, 0.07, x, 1.8, 1.05);
  wheel(g, 0, 1);
  block(g, 0xfff4b0, 0.25, 0.2, 0.05, 0, 1.15, 1.22);
  return g;
}
export function makeCar(color) {
  const g = new THREE.Group();
  block(g, color, 1.8, 0.65, 3.8, 0, 0.75, 0);
  block(g, 0x9fd0e0, 1.65, 0.6, 2, 0, 1.35, -0.2);
  block(g, color, 1.7, 0.12, 1.7, 0, 1.7, -0.2);
  for (const x of [-0.6, 0.6]) {
    block(g, 0xfff4b0, 0.35, 0.2, 0.05, x, 0.85, 1.92);
    block(g, 0xd02020, 0.35, 0.2, 0.05, x, 0.85, -1.92);
    wheel(g, x * 1.5, 1.2); wheel(g, x * 1.5, -1.2);
  }
  return g;
}
export function createTraffic(scene, player) {
  const cars = Array.from({ length: 12 }, (_, i) => {
    const g = i % 3 === 0 ? makeTuk() : makeCar([0xffffff, 0xb3362c, 0x2f6fb0, 0x777777][i % 4]);
    const road = [-60, -30, 0, 30, 60][i % 5], dir = i % 2 ? 1 : -1, alongX = i > 6;
    scene.add(g);
    return { g, road, dir, alongX, s: -60 + i * 17 % 120 };
  });
  return dt => {
    const p = player.mesh.position;
    for (const c of cars) {
      const lane = c.road + (c.alongX ? c.dir : -c.dir) * 2;
      const ahead = ((c.alongX ? p.x : p.z) - c.s) * c.dir;
      const side = Math.abs((c.alongX ? p.z : p.x) - lane);
      if (!(ahead > 0 && ahead < 5 && side < 1.8)) c.s += c.dir * 7 * dt;
      if (Math.abs(c.s) > 62) c.s = -62 * c.dir;
      c.g.position.set(c.alongX ? c.s : lane, 0, c.alongX ? lane : c.s);
      c.g.rotation.y = c.alongX ? c.dir * Math.PI / 2 : (c.dir > 0 ? 0 : Math.PI);
    }
  };
}
