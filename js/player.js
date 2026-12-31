import * as THREE from 'three';
import { block } from './world.js';
import { collide } from './physics.js';

export function createPlayer(scene, shirt = 0xc9433a) {
  const g = new THREE.Group();
  block(g, shirt, 0.7, 0.8, 0.4, 0, 1.15, 0);  // القميص
  block(g, 0xc68a5e, 0.5, 0.5, 0.5, 0, 1.85, 0);  // الرأس
  block(g, 0x2b1b12, 0.54, 0.18, 0.54, 0, 2.15, 0); // الشعر
  for (const x of [-0.12, 0.12]) block(g, 0x1c1410, 0.08, 0.08, 0.03, x, 1.9, 0.26);
  const limb = (color, x, y, w) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    block(pivot, color, w, 0.75, w, 0, -0.37, 0);
    g.add(pivot);
    return pivot;
  };
  const limbs = [limb(0x2f4a7a, -0.18, 0.75, 0.28), limb(0x2f4a7a, 0.18, 0.75, 0.28),
                 limb(0xc68a5e, 0.46, 1.5, 0.18), limb(0xc68a5e, -0.46, 1.5, 0.18)];
  scene.add(g);

  let vy = 0, walk = 0;
  return {
    mesh: g,
    update(dt, input, yaw, colliders) {
      // اتجاه الحركة بالنسبة للكاميرا
      const dx = input.x * Math.cos(yaw) + input.y * Math.sin(yaw);
      const dz = -input.x * Math.sin(yaw) + input.y * Math.cos(yaw);
      const amount = Math.min(1, Math.hypot(dx, dz));
      const speed = input.ride ? 14 : input.tired ? 2 : input.run ? 8 : 4;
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
      if (input.jump && !input.ride && p.y === 0) vy = 7;
      input.jump = false;
      vy -= 20 * dt;
      p.y = Math.max(0, p.y + vy * dt);
      if (p.y === 0) vy = 0;
      const swing = amount > 0.05 ? Math.sin(walk) * 0.7 * amount : 0;
      limbs.forEach((l, i) => { l.rotation.x = i % 2 ? -swing : swing; });
    }
  };
}
