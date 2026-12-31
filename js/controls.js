export function createControls(canvas, cam) {
  const input = { x: 0, y: 0, run: false, jump: false, gas: 0, steer: 0 };
  const $ = id => document.getElementById(id);
  const stick = $('stick'), knob = stick.firstElementChild;
  let stickId = null;
  const moveStick = e => {
    if (e.pointerId !== stickId) return;
    const r = stick.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 45;
    let y = (e.clientY - r.top - r.height / 2) / 45;
    const len = Math.max(1, Math.hypot(x, y));
    input.x = x / len; input.y = y / len;
    knob.style.transform = `translate(${input.x * 40}px, ${input.y * 40}px)`;
  };
  const endStick = e => {
    if (e.pointerId !== stickId) return;
    stickId = null; input.x = input.y = 0; knob.style.transform = '';
  };
  stick.addEventListener('pointerdown', e => {
    stickId = e.pointerId; stick.setPointerCapture(stickId); moveStick(e);
  });
  stick.addEventListener('pointermove', moveStick);
  stick.addEventListener('pointerup', endStick);
  stick.addEventListener('pointercancel', endStick);

  // صباع واحد يلف الكاميرا، وصباعين للتقريب والإبعاد
  const touches = new Map();
  const spread = () => {
    const [a, b] = [...touches.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  canvas.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId);
    if (!t) return;
    const before = touches.size === 2 ? spread() : 0;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    t.x = e.clientX; t.y = e.clientY;
    if (touches.size === 1) cam.rotate(dx, dy);
    else if (touches.size === 2) cam.zoom((before - spread()) * 0.03);
  });
  for (const type of ['pointerup', 'pointercancel'])
    canvas.addEventListener(type, e => touches.delete(e.pointerId));
  canvas.addEventListener('wheel', e => cam.zoom(e.deltaY * 0.01), { passive: true });

  const run = $('run');
  run.addEventListener('pointerdown', () => {
    input.run = !input.run; run.classList.toggle('on', input.run);
  });
  $('jump').addEventListener('pointerdown', () => { input.jump = true; });

  for (const [id, key, val] of [['fwd', 'gas', 1], ['back', 'gas', -1], ['left', 'steer', -1], ['right', 'steer', 1]]) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); input[key] = val; });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
      b.addEventListener(t, () => { if (input[key] === val) input[key] = 0; });
  }

  // لوحة المفاتيح للتجربة على الكمبيوتر
  const keys = new Set();
  const fromKeys = () => {
    input.x = keys.has('KeyD') - keys.has('KeyA');
    input.y = keys.has('KeyS') - keys.has('KeyW');
  };
  addEventListener('keydown', e => {
    keys.add(e.code); fromKeys();
    if (e.code === 'Space') input.jump = true;
    if (e.key === 'Shift') input.run = true;
  });
  addEventListener('keyup', e => {
    keys.delete(e.code); fromKeys();
    if (e.key === 'Shift') input.run = false;
  });
  return input;
}
