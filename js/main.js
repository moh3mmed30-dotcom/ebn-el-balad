import * as THREE from 'three';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createCamera } from './camera.js';
import { createControls } from './controls.js';
import { createGame, loadSave } from './game.js';
import { createTraffic } from './vehicles.js';
import { createExtras } from './extras.js';

const canvas = document.getElementById('game');
const start = document.getElementById('start');
const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
renderer.shadowMap.enabled = true;
const { colliders, follow } = createWorld(scene);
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

const save = loadSave();
const game = createGame(scene, player, save);
const fresh = document.getElementById('fresh');
fresh.hidden = !save;
fresh.onclick = () => { try { localStorage.clear(); } catch {} location.reload(); };
const extras = createExtras(scene, player, game);
const traffic = createTraffic(scene, player);
let playing = false;
start.disabled = false;
start.textContent = save ? 'متابعة اللعبة' : 'ابدأ اللعب';
start.onclick = () => {
  playing = true;
  document.getElementById('menu').hidden = true;
  document.getElementById('hud').hidden = false;
};

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing && document.getElementById('dialog').hidden) {
    extras.update(dt, input);
    player.update(dt, input, cam.state.yaw, colliders);
    game.update(dt);
    traffic(dt);
    if (input.ride) {
      const d = player.mesh.rotation.y + Math.PI - cam.state.yaw;
      cam.state.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3);
    }
  }
  follow(player.mesh.position);
  cam.update(dt, player.mesh.position, colliders);
  renderer.render(scene, cam.camera);
});
