import * as THREE from 'three';
import { createPlayer } from './player.js';

const PEOPLE = {
  sayed: ['عم سيد', -5.3, -10, 0x3d7a4f, ['الفكة خلصت، خد لبان بالباقي!', 'الشكك ممنوع.. إلا لو حلفتلي.']],
  abdo: ['المعلم عبده', 5.3, -20, 0x6b4a8a, ['اقعد اشرب شاي واحكيلي، أنا مش فضولي خالص.', 'أنا رأيي.. ومحدش سألني برضه.']],
  shawky: ['شوقي الخضري', -5.3, -38, 0xd98a2b, ['الطماطم دي متربية على إيدي!', 'بعشرين، وعلشانك بخمسة وعشرين.']],
  ahmed: ['أم أحمد', 20, 5.3, 0x8a2f55, ['رايح فين؟ وجاي منين؟ ومين اللي كان معاك؟', 'أنا مابحبش أتكلم على حد.. بس اسمع دي.']],
  hassan: ['عم حسن البواب', -24, -5.3, 0x8c8c7a, ['الأسانسير عطلان من أيام ما كان جديد.', 'طالع لمين يا بيه؟ آه ده إنت!']],
  karim: ['صاحبك كريم', 5.3, 9, 0x2f6fb0, ['معاك خمسين سلف؟ هرجعهم مية.. يوم ما.', 'عندي مشروع هيكسبنا ملايين، محتاج بس رأس المال.']],
  reda: ['رضا التوك توك', -35.3, 12, 0x222222, ['الأجرة زادت علشان المطب الجديد.', 'خمسة دقايق وأوصلك.. بتوقيتي أنا.']]
};
// [صاحب المهمة، الوجهة، المكافأة، الوقت بالثانية، الطلب، الرد]
const MISSIONS = [
  ['sayed', 'ahmed', 20, 0, 'ودي الطلبات دي لأم أحمد، ومتفتحش الكيس!', 'كيلو سكر؟ ده ناقص معلقة، أنا عارفاه!'],
  ['abdo', 'hassan', 30, 45, 'الشاي ده لعم حسن قبل ما يبرد!', 'وصل متلج.. يبقى عصير.'],
  ['shawky', 'sayed', 35, 60, 'ودي قفص الطماطم لعم سيد بسرعة.', 'دول طماطم ولا صلصة جاهزة؟'],
  ['ahmed', 'karim', 40, 0, 'روح اسأل كريم كان فين امبارح.', 'قولها كنت في بيتنا.. اللي هي مراقباه.'],
  ['karim', 'reda', 45, 50, 'قول لرضا يستناني، أنا نازل (من ساعة).', 'أستناه؟ العداد شغال من دلوقتي!'],
  ['reda', 'abdo', 60, 70, 'ودي الإيراد للمعلم عبده، ومتعدهوش.', 'ناقص عشرة جنيه.. ولا أقولك، هو كده دايمًا.']
];
const KEY = 'ebn-save';

export function loadSave() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

function label(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#146c70'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#fff3d6'; g.font = 'bold 30px sans-serif';
  g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(text, 128, 43);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  s.scale.set(2.4, 0.6, 1); s.position.y = 2.9;
  return s;
}

export function createGame(scene, player, save) {
  const $ = id => document.getElementById(id);
  let money = save?.money ?? 10, done = save?.done ?? 0, active = false, left = 0, near = null, clock = 0;
  const talks = {};
  if (save) player.mesh.position.set(save.x, 0, save.z);
  for (const [id, [name, x, z, color]] of Object.entries(PEOPLE)) {
    const npc = createPlayer(scene, color).mesh;
    npc.position.set(x, 0, z);
    npc.add(label(name));
  }
  const walkers = Array.from({ length: 16 }, (_, i) => {
    const w = createPlayer(scene, [0x4a90a4, 0xb35c44, 0x6a8f3c, 0xe0c060][i % 4]).mesh;
    w.position.set([-30, 0, 30, 60][i % 4] + (i % 8 < 4 ? 4.8 : -4.8), 0, -55 + i * 7);
    w.rotation.y = i % 2 ? Math.PI : 0;
    return w;
  });
  const marker = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffc43d }));
  marker.rotation.x = Math.PI;
  scene.add(marker);

  const mission = () => MISSIONS[done % MISSIONS.length];
  const goal = () => PEOPLE[mission()[active ? 1 : 0]];
  const store = () => {
    const p = player.mesh.position;
    try { localStorage.setItem(KEY, JSON.stringify({ money, done, x: p.x, z: p.z })); } catch {}
  };
  const say = (who, text) => {
    $('who').textContent = who; $('line').textContent = text; $('dialog').hidden = false;
  };
  $('dialog').onclick = () => { $('dialog').hidden = true; };
  $('talk').onclick = () => {
    if (!near) return;
    const [giver, target, pay, time, ask, reply] = mission();
    const [name, , , , lines] = PEOPLE[near];
    if (!active && near === giver) { active = true; left = time; say(name, ask); }
    else if (active && near === target) {
      active = false; money += pay; done++; store();
      say(name, `${reply}  (+${pay} جنيه)`);
    } else {
      talks[near] = (talks[near] ?? -1) + 1;
      say(name, lines[talks[near] % lines.length]);
    }
  };
  const map = $('map').getContext('2d');
  map.setTransform(2, 0, 0, 2, 0, 0);
  const dot = (x, z, color, r) => {
    map.fillStyle = color; map.beginPath(); map.arc(65 + x, 65 + z, r, 0, 7); map.fill();
  };
  function hud() {
    $('money').textContent = `${money} جنيه | مستوى ${1 + Math.floor(done / 3)}`;
    const name = goal()[0];
    $('mission').textContent = !active ? `مهمة جديدة: كلّم ${name}`
      : `روح لـ ${name}`;
    $('timer').textContent = active && mission()[3] ? `⏱ ${Math.ceil(left)}` : '';
    map.fillStyle = '#d9b77e'; map.fillRect(0, 0, 130, 130);
    map.fillStyle = '#55514f';
    for (let r = -60; r <= 60; r += 30) { map.fillRect(62 + r, 0, 6, 130); map.fillRect(0, 62 + r, 130, 6); }
    map.fillStyle = '#b3865a';
    for (const x of [-45, -15, 15, 45]) for (const z of [-45, -15, 15, 45]) map.fillRect(56 + x, 56 + z, 18, 18);
    dot(goal()[1], goal()[2], '#ffc43d', 5);
    dot(player.mesh.position.x, player.mesh.position.z, '#e8301f', 4);
  }
  return {
    say,
    earn(n) { money += n; store(); },
    pay(n) { if (money < n) return false; money -= n; store(); return true; },
    update(dt) {
      const p = player.mesh.position;
      for (const w of walkers) {
        w.position.z += Math.cos(w.rotation.y) * 1.6 * dt;
        if (Math.abs(w.position.z) > 58) w.rotation.y = w.position.z > 0 ? Math.PI : 0;
      }
      near = Object.keys(PEOPLE).find(k => Math.hypot(p.x - PEOPLE[k][1], p.z - PEOPLE[k][2]) < 2.5);
      $('talk').hidden = !near;
      if (active && mission()[3] && (left -= dt) <= 0) {
        active = false;
        say('فشلت!', 'اتأخرت يا ابني! ده السلحفة وصلت قبلك. ارجع خد المهمة تاني.');
      }
      marker.position.set(goal()[1], 4 + Math.sin(performance.now() / 250) * 0.3, goal()[2]);
      if ((clock += dt) > 3) { clock = 0; store(); }
      hud();
    }
  };
}
