import * as THREE from 'three';

export function createCamera() {
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
  const state = { yaw: 0, pitch: 0.4, dist: 8 };
  const look = new THREE.Vector3(), want = new THREE.Vector3();
  const clamp = THREE.MathUtils.clamp;
  return {
    camera, state,
    rotate(dx, dy) {
      state.yaw -= dx * 0.006;
      state.pitch = clamp(state.pitch + dy * 0.004, 0.1, 1.2);
    },
    zoom(d) { state.dist = clamp(state.dist + d, 4, 14); },
    update(dt, target, colliders) {
      look.set(target.x, target.y + 1.5, target.z);
      // قرّب الكاميرا لو فيه مبنى بينها وبين اللاعب
      let dist = state.dist;
      for (let d = 1; d <= state.dist; d += 0.25) {
        const flat = d * Math.cos(state.pitch);
        const x = look.x + Math.sin(state.yaw) * flat, z = look.z + Math.cos(state.yaw) * flat;
        if (colliders.some(c => Math.abs(x - c.x) < c.hw + 0.2 && Math.abs(z - c.z) < c.hd + 0.2)) {
          dist = d - 0.25;
          break;
        }
      }
      const flat = dist * Math.cos(state.pitch);
      want.set(look.x + Math.sin(state.yaw) * flat, look.y + Math.sin(state.pitch) * dist,
               look.z + Math.cos(state.yaw) * flat);
      camera.position.lerp(want, 1 - Math.exp(-10 * dt));
      camera.lookAt(look);
    }
  };
}
