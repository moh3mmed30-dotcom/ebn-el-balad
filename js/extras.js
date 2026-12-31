import * as THREE from 'three';
import { block } from './world.js';

const KEY = 'ebn-life';
const HOME = { x: 5.3, z: 24 };
const SHOP = { x: -5.3, z: -10 };
const STOPS = [[0, 30], [30, 0], [-30, 30], [60, -30], [-60, -60], [30, 45], [-45, 0], [0, -60]];
const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);

export function createExtras(scene, player, game) {
  const $ = id => document.getElementById(id);
  const p = player.mesh.position;
  let life = { food: 100, energy: 100, time: 8 };
  try { life = { ...life, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}

  const tuk = new THREE.Group();
  block(tuk, 0x1c1c1c, 1.7, 0.9, 2.4, 0, 0.9, 0);
  block(tuk, 0xf2c200, 1.8, 0.18, 2.2, 0, 2.5, -0.1);
  for (const x of [-0.8, 0.8]) for (const z of [-1, 0.9]) {
    block(tuk, 0xf2c200, 0.1, 1.2, 0.1, x, 1.85, z);
    block(tuk, 0x333333, 0.25, 0.6, 0.6, x, 0.3, z);
  }
  tuk.position.set(2.8, 0, 3);
  scene.add(tuk);
  block(scene, 0x146c70, 0.2, 3, 2, 6.45, 1.5, HOME.z); // باب بيتك

  const cone = color => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 6), new THREE.MeshBasicMaterial({ color }));
    m.rotation.x = Math.PI; m.visible = false; scene.add(m);
    return m;
  };
  const fareMark = cone(0x39d353);
  const goat = new THREE.Group();
  block(goat, 0xeeeeee, 0.5, 0.5, 1, 0, 0.7, 0);
  block(goat, 0x8a6a50, 0.35, 0.4, 0.4, 0, 1.1, 0.6);
  for (const x of [-0.18, 0.18]) for (const z of [-0.35, 0.35]) block(goat, 0x555555, 0.1, 0.45, 0.1, x, 0.22, z);
  goat.visible = false; scene.add(goat);

  let riding = false, fare = null, goatWait = 30, saveWait = 0, audio, engine, volume;
  const beep = (freq, secs = 0.15) => {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + secs);
  };
  const startAudio = () => {
    if (audio) return;
    audio = new AudioContext();
    engine = audio.createOscillator(); volume = audio.createGain();
    engine.type = 'sawtooth'; volume.gain.value = 0;
    engine.connect(volume).connect(audio.destination); engine.start();
  };
  addEventListener('pointerdown', startAudio);

  const nextStop = () => {
    const far = STOPS.filter(([x, z]) => dist(p, x, z) > 20);
    const [x, z] = far[Math.floor(Math.random() * far.length)];
    return { x, z };
  };
  $('ride').onclick = () => {
    riding = !riding;
    player.mesh.visible = !riding;
    if (riding) {
      p.set(tuk.position.x, 0, tuk.position.z);
      fare = { ...nextStop(), loaded: false };
      game.say('التوك توك', 'هات الزبون من العلامة الخضرا، ووصّله وخد أجرتك.');
    } else {
      p.x += 1.5; fare = null;
    }
  };
  $('buy').onclick = () => {
    if (!game.pay(10)) return game.say('عم سيد', 'معاكش عشرة جنيه؟ الفول مش ببلاش يا نجم!');
    life.food = Math.min(100, life.food + 40);
    game.say('عم سيد', 'أحلى ساندوتش فول، والطرشي على حسابي.');
  };
  $('sleep').onclick = () => {
    life.energy = 100; life.time = 7;
    game.say('بيتك', 'صباح الفل! نمت ولا كأنك في إجازة.');
  };
  $('horn').onclick = () => { beep(420); setTimeout(() => beep(420, 0.3), 200); };

  const lights = {};
  scene.traverse(o => { if (o.isHemisphereLight) lights.sky = o; if (o.isDirectionalLight) lights.sun = o; });
  const day = new THREE.Color(0x87cdee), night = new THREE.Color(0x14203f);

  return {
    update(dt, input) {
      life.time = (life.time + dt / 15) % 24; // اليوم 6 دقايق
      life.food = Math.max(0, life.food - dt * 0.25);
      life.energy = Math.max(0, life.energy - dt * (input.run && !riding ? 0.6 : 0.15));
      input.ride = riding;
      input.tired = !riding && (life.food === 0 || life.energy === 0);

      const light = THREE.MathUtils.clamp(Math.sin((life.time - 6) / 12 * Math.PI) * 2 + 0.5, 0, 1);
      scene.background.lerpColors(night, day, light);
      scene.fog.color.copy(scene.background);
      lights.sky.intensity = 0.6 + light * 1.1;
      lights.sun.intensity = light * 2;

      if (riding) { tuk.position.set(p.x, 0, p.z); tuk.rotation.y = player.mesh.rotation.y; }
      if (volume) {
        volume.gain.value = riding ? 0.025 : 0;
        engine.frequency.value = Math.hypot(input.x, input.y) > 0.1 ? 90 : 45;
      }
      fareMark.visible = !!fare;
      if (fare) {
        fareMark.position.set(fare.x, 3.5, fare.z);
        if (dist(p, fare.x, fare.z) < 4) {
          beep(880);
          if (fare.loaded) {
            const pay = 10 + Math.round(fare.length / 3);
            game.earn(pay);
            game.say('الزبون', `خد ${pay} جنيه.. والمطبات دي كانت هدية منك؟`);
            fare = { ...nextStop(), loaded: false };
          } else {
            const to = nextStop();
            fare = { ...to, loaded: true, length: dist(p, to.x, to.z) };
            game.say('الزبون', 'اطلع يا أسطى، وبالراحة، أنا لسه متغدي.');
          }
        }
      }
      if (!goat.visible && (goatWait -= dt) <= 0) {
        const to = nextStop();
        goat.position.set(to.x + 2, 0, to.z); goat.visible = true;
        game.say('أم أحمد', 'معزتي هربت! اللي يلاقيها ليه 25 جنيه (النقطة البيضا في الخريطة).');
      }
      if (goat.visible) {
        goat.rotation.y += dt;
        if (dist(p, goat.position.x, goat.position.z) < 2) {
          goat.visible = false; goatWait = 90; game.earn(25); beep(660, 0.3);
          game.say('أم أحمد', 'ماااء! رجعتلي حبيبتي.. خد 25 جنيه ومتقولش لحد.');
        }
      }

      const map = $('map').getContext('2d');
      for (const [o, color] of [[fare, '#39d353'], [goat.visible && goat.position, '#fff'], [HOME, '#146c70']]) {
        if (!o) continue;
        map.fillStyle = color; map.fillRect(62 + o.x, 62 + o.z, 6, 6);
      }
      $('ride').hidden = !riding && dist(p, tuk.position.x, tuk.position.z) > 3.5;
      $('ride').textContent = riding ? 'انزل' : 'اركب';
      $('buy').hidden = dist(p, SHOP.x, SHOP.z) > 3;
      $('sleep').hidden = riding || dist(p, HOME.x, HOME.z) > 3;
      $('horn').hidden = !riding;
      $('stats').textContent = `🍞 ${Math.round(life.food)}  ⚡ ${Math.round(life.energy)}  🕒 ${Math.floor(life.time)}:00`;
      if ((saveWait += dt) > 3) {
        saveWait = 0;
        try { localStorage.setItem(KEY, JSON.stringify(life)); } catch {}
      }
    }
  };
}
