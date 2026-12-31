import * as THREE from 'three';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createCamera } from './camera.js';
import { createControls } from './controls.js';

const canvas = document.getElementById('game');
const start = document.getElementById('start');
const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
const colliders = createWorld(scene);
const player = createPlayer(scene);
const cam = createCamera();
const input = createControls(canvas, cam);

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.camera.aspect = innerWidth / innerHeight;
  cam.camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

let playing = false;
start.disabled = false;
start.textContent = 'ابدأ اللعب';
start.onclick = () => {
  playing = true;
  document.getElementById('menu').hidden = true;
  document.getElementById('hud').hidden = false;
};

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing) player.update(dt, input, cam.state.yaw, colliders);
  cam.update(dt, player.mesh.position, colliders);
  renderer.render(scene, cam.camera);
});
