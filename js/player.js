import * as THREE from 'three';
import { mat } from './world.js';
import { collide } from './physics.js';

export function createPlayer(scene, shirt = 0xc9433a) {
  const g = new THREE.Group();
  const part = (parent, geo, color, x, y, z) => {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z); m.castShadow = true; parent.add(m);
    return m;
  };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
  const ball = r => new THREE.SphereGeometry(r, 14, 10);
  part(g, cap(0.3, 0.45), shirt, 0, 1.18, 0).scale.z = 0.7;
  part(g, cap(0.09, 0.08), 0xc68a5e, 0, 1.63, 0);
  part(g, ball(0.25), 0xc68a5e, 0, 1.88, 0);
  part(g, ball(0.26), 0x2b1b12, 0, 1.96, -0.05).scale.y = 0.8;
  for (const x of [-0.09, 0.09]) part(g, ball(0.03), 0x1c1410, x, 1.9, 0.23);
  part(g, ball(0.045), 0xb87a50, 0, 1.83, 0.25);
  const limb = (color, x, y, r, end) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    part(pivot, cap(r, 0.55), color, 0, -0.35, 0);
    part(pivot, ball(r * 1.15), end, 0, -0.7, end === 0x222222 ? 0.07 : 0);
    g.add(pivot);
    return pivot;
  };
  const limbs = [limb(0x2f4a7a, -0.15, 0.8, 0.12, 0x222222), limb(0x2f4a7a, 0.15, 0.8, 0.12, 0x222222),
                 limb(shirt, 0.39, 1.45, 0.085, 0xc68a5e), limb(shirt, -0.39, 1.45, 0.085, 0xc68a5e)];
  scene.add(g);

  let vy = 0, walk = 0, v = 0;
  return {
    mesh: g,
    update(dt, input, yaw, colliders) {
      if (input.ride) { // سواقة
        v += ((input.gas > 0 ? 15 : input.gas < 0 ? -6 : 0) - v) * Math.min(1, dt * 2);
        g.rotation.y -= input.steer * dt * 2 * Math.max(-1, Math.min(1, v / 5));
        g.position.x += Math.sin(g.rotation.y) * v * dt;
        g.position.z += Math.cos(g.rotation.y) * v * dt;
        collide(g.position, colliders, 1.1);
        g.position.y = 0;
        return;
      }
      v = 0;
      // اتجاه الحركة بالنسبة للكاميرا
      const dx = input.x * Math.cos(yaw) + input.y * Math.sin(yaw);
      const dz = -input.x * Math.sin(yaw) + input.y * Math.cos(yaw);
      const amount = Math.min(1, Math.hypot(dx, dz));
      const speed = input.tired ? 2 : input.run ? 8 : 4;
      const p = g.position;
      if (amount > 0.05) {
        const len = Math.hypot(dx, dz);
        p.x += (dx / len) * amount * speed * dt;
        p.z += (dz / len) * amount * speed * dt;
        const target = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(target - g.rotation.y), Math.cos(target - g.rotation.y));
        g.rotation.y += diff * Math.min(1, dt * 12);
        walk += dt * speed * 2.2;
      }
      collide(p, colliders);
      if (input.jump && p.y === 0) vy = 7;
      input.jump = false;
      vy -= 20 * dt;
      p.y = Math.max(0, p.y + vy * dt);
      if (p.y === 0) vy = 0;
      const swing = amount > 0.05 ? Math.sin(walk) * 0.7 * amount : 0;
      limbs.forEach((l, i) => { l.rotation.x = i % 2 ? -swing : swing; });
    }
  };
}
