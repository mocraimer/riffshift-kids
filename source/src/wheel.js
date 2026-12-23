// Steering wheel: raw axes and buttons of a wheel as steering, pedals and menu steps.
// The Logitech G29 works as it is plugged in, any other wheel after its setup.
// rest: the value of a pedal nobody presses.
const WHEEL_G29 = { steer: 0, turn: 1, gas: { axis: 2, rest: 1 }, brake: { axis: 5, rest: 1 } }; // axis 1 is the clutch
// Buttons: 0-3 cross square circle triangle, 4 and 5 right and left paddle, 6 and 7 R2 L2, 9 Options, 23 the red dial, 24 PS.
const WHEEL_BTN = { gas: [4], back: [5], fire: [0], boost: [1], mine: [2], horn: [3], pause: [9, 24], press: [0, 4, 6, 23], undo: [2, 5, 7] };
const WHEEL_WAY = 450; // a G29 turns this far to each side, degrees
const WHEEL_HAT = 9;
// name: [start value, lowest, highest]. angle: degrees to one side for full steering, calm: how calm the middle is,
// bite: how sharp the car turns at speed, motor: how strong the motor holds the middle and the end of the way
const WHEEL_SLIDERS = { angle: [45, 30, 180], calm: [0, 0, 10], bite: [5, 2, 10], motor: [10, 0, 10] };
const wheelKey = (k) => 'wheel' + k[0].toUpperCase() + k.slice(1);
const wheelSet = {}; for (const k in WHEEL_SLIDERS) { const [d, lo, hi] = WHEEL_SLIDERS[k], v = round(+kept(wheelKey(k), d)); wheelSet[k] = Number.isFinite(v) ? clamp(v, lo, hi) : d; }
const wheelSave = (k, v) => { wheelSet[k] = v; keep(wheelKey(k), v); };
// own layouts by device name, made by the setup
const wheelAxisOk = (n) => Number.isInteger(n) && n >= 0 && n < 32, wheelPedalOk = (p) => p && wheelAxisOk(p.axis) && abs(p.rest) === 1;
const wheelMapOk = (m) => m && wheelAxisOk(m.steer) && abs(m.turn) === 1 && wheelPedalOk(m.gas) && wheelPedalOk(m.brake);
let wheelMaps = {};
try { const v = JSON.parse(kept('wheelMaps', '{}')); for (const id in v) if (wheelMapOk(v[id])) wheelMaps[id] = v[id]; } catch {}
const wheelIsG29 = (p) => /046d\W+(product:\s*)?c24f/i.test(p.id);
const wheelMap = (p) => Object.hasOwn(wheelMaps, p.id) ? wheelMaps[p.id] : wheelIsG29(p) ? WHEEL_G29 : null;
let wheel = null, wheelOld = 0, wheelSeen = '', wheelLive = {}, wheelTurned = false; // wheel: this frame's reading, null without one
// A pedal counts after it was seen at rest: until the first report the browser shows every axis as 0, half pressed.
function wheelPedal(p, name, { axis, rest }) {
  const down = (1 - (p.axes[axis] ?? rest) * rest) / 2;
  if (down < 0.06) wheelLive[name] = true;
  return wheelLive[name] ? clamp((down - 0.08) / 0.8, 0, 1) : 0;
}
// raw: -1..1 of the whole way, left negative
function wheelCurve(raw) {
  const x = clamp(abs(raw) * WHEEL_WAY / wheelSet.angle, 0, 1);
  return x < 0.02 ? 0 : sign(raw) * ((x - 0.02) / 0.98) ** (1 + wheelSet.calm * 0.12);
}
// The share of the lock that a fully turned wheel gives at this speed, m/s. Children turn it to the end: a full lock at speed makes the car slide.
const wheelBite = (speed) => clamp(wheelSet.bite / max(speed, 1), wheelSet.bite * 0.04, 1);
// the hat of a wheel: eight steps from -1 to 1, anything else is nobody
function wheelHat(v) {
  const h = (v + 1) * 3.5, k = round(h); if (!(k >= 0 && k < 8 && abs(h - k) < 0.1)) return '';
  return k === 7 || k < 2 ? 'up' : k === 2 ? 'right' : k < 6 ? 'down' : 'left';
}
function wheelRead(p) {
  const map = wheelMap(p); if (wheelSeen !== p.index + p.id) { wheelSeen = p.index + p.id; wheelLive = {}; }
  let mask = 0; p.buttons.forEach((b, i) => { if (b.value > 0.5) mask |= 1 << i; });
  const on = (a) => WHEEL_BTN[a].some((i) => mask >> i & 1);
  return { x: wheelCurve((p.axes[map.steer] || 0) * map.turn), mask, on, dir: p.axes.length > WHEEL_HAT ? wheelHat(p.axes[WHEEL_HAT]) : '',
    gas: on('gas') ? 1 : wheelPedal(p, 'gas', map.gas), brake: on('back') ? 1 : wheelPedal(p, 'brake', map.brake) };
}
// Once a frame, from padFrame: pause in a race, one step per turn or press in the menus. act: who gets it (seats.js)
function wheelFrame(p, t, act = navAct) {
  const was = wheel, r = wheel = p ? wheelRead(p) : null; if (!r) { wheelSeen = ''; return; }
  const old = was ? wheelOld : r.mask, // a button held since the wheel came is no press
    hit = (a) => WHEEL_BTN[a].some((i) => (r.mask & ~old) >> i & 1); wheelOld = r.mask;
  if (body.classList.contains('g') && !body.classList.contains('f')) {
    wheelTurned = true; // a wheel still turned at the finish is no step
    if (hit('pause')) KEY_ONCE.Escape(); return;
  }
  const turned = abs(r.x) > (wheelTurned ? 0.25 : 0.5), step = turned && !wheelTurned ? (r.x < 0 ? 'left' : 'right') : ''; wheelTurned = turned;
  if (!navScope() || t < navQuiet || wheelAsk) return;
  if (step) act(step, true);
  if (r.dir && was && r.dir !== was.dir) act(r.dir);
  if (hit('press')) act('press'); else if (hit('undo')) act('back'); else if (hit('pause')) held ? KEY_ONCE.Escape() : act('press');
}

// ---- setup of another wheel, or of a G29 with other pedals
const WHEEL_ASK = [['gas', 'Press the gas pedal all the way, then let it go'], ['brake', 'Press the brake pedal all the way, then let it go'], ['steer', 'Turn the wheel to the left']];
let wheelAsk = null; // { id, step, from, lo, hi, map }
const wheelPads = () => Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter((p) => p && p.connected && p.mapping !== 'standard');
function wheelAskStart() {
  const list = wheelPads(), p = list.find(wheelMap) || list[0]; if (!p) return false;
  wheelAsk = { id: p.id, step: 0, from: null, lo: null, hi: null, map: {} }; return true;
}
const wheelAskStop = () => { wheelAsk = null; };
// Returns true when the screen has something new to show.
function wheelAskFrame() {
  const q = wheelAsk; if (!q) return false;
  const p = wheelPads().find((x) => x.id === q.id); if (!p) { wheelAsk = null; return true; }
  const a = p.axes; if (!q.from) { if (a.every((v) => v === 0)) return false; q.from = [...a]; q.lo = [...a]; q.hi = [...a]; } // nothing reported yet
  a.forEach((v, i) => { q.lo[i] = min(q.lo[i], v); q.hi[i] = max(q.hi[i], v); });
  const name = WHEEL_ASK[q.step][0], used = [q.map.gas?.axis, q.map.brake?.axis];
  const way = (i) => i === WHEEL_HAT || used.includes(i) ? 0 : name === 'steer' ? (abs(q.from[i]) < 0.5 ? abs(a[i] - q.from[i]) : 0) : q.hi[i] - q.lo[i];
  let best = 0; a.forEach((v, i) => { if (way(i) > way(best)) best = i; });
  if (name === 'steer') { if (way(best) < 0.08) return false; q.map.steer = best; q.map.turn = a[best] < q.from[best] ? 1 : -1; }
  else {
    // a pedal went most of its way and came back to the end where it rests
    if (way(best) < 0.8 || abs(a[best]) < 0.85) return false;
    const rest = sign(a[best]); if (rest !== sign(q.from[best]) && abs(q.from[best]) > 0.85) return false; // still down
    q.map[name] = { axis: best, rest };
  }
  q.from = null;
  if (++q.step === WHEEL_ASK.length) { wheelMaps[q.id] = q.map; keep('wheelMaps', JSON.stringify(wheelMaps)); wheelLive = {}; wheelTurned = true; wheelAsk = null; wheelNote = 'Saved. Press the pedals and turn the wheel: the bars show it.'; }
  return true;
}
function wheelStandard() { wheelMaps = {}; keep('wheelMaps', '{}'); wheelLive = {}; }

// ---- the wheel's own motor through WebHID: one spring holds the middle, a second one twice as strong is the end of the way at full steering
// Commands of the G29 as in the Linux drivers hid-lg4ff and new-lg4ff: f3 ends the springs, f5 the wheel's own centring.
const WHEEL_HID = [{ vendorId: 0x046d, productId: 0xc24f }];
// Nothing between two places of the whole way, -1 to 1. Outside them it pushes back with up to this share of the motor's force.
function wheelSpring(slot, from, to, force) {
  const [a, b] = [from, to].map((v) => clamp(round((v + 1) * 1023.5), 0, 2047));
  return [(16 << slot) + 1, 0x0b, a >> 3, b >> 3, 0xff, (b & 7) << 5 | (a & 7) << 1, round(force * 255)];
}
function wheelCommands(motor) {
  if (!motor) return [[0xf3, 0, 0, 0, 0, 0, 0], [0xf5, 0, 0, 0, 0, 0, 0]];
  const end = wheelSet.angle / WHEEL_WAY; return [[0xf5, 0, 0, 0, 0, 0, 0], wheelSpring(1, 0, 0, motor * 0.03), wheelSpring(2, -end, end, motor * 0.06)];
}
let wheelHid = null, wheelHidOut = null, wheelPulls = 0, wheelNote = '';
let wheelStuck = null; // [device, report] of a motor that refused a command and may still pull: it is told to let go until it does
const wheelBytes = (r) => r.items.reduce((n, i) => n + i.reportSize * i.reportCount, 0) >> 3;
async function wheelOpen(list) {
  for (const d of list) for (const c of d.collections) for (const r of c.outputReports || []) if (wheelBytes(r) >= 7 && WHEEL_HID.some((w) => w.productId === d.productId && w.vendorId === d.vendorId)) {
    if (!d.opened) await d.open();
    wheelHid = d; wheelHidOut = { id: r.reportId, size: wheelBytes(r) }; wheelPulls = wheelStuck ? -1 : 0; wheelStuck = null; return true;
  }
  return false;
}
// Asks the browser for the wheel, from a click. Every refusal ends in a note, never in an error.
async function wheelAllow() {
  wheelNote = '';
  try {
    if (!navigator.hid) wheelNote = 'This browser cannot reach the motor of a wheel. Chrome and Edge can.';
    else {
      const list = await navigator.hid.requestDevice({ filters: WHEEL_HID }).catch(() => null); // refused without a click of the mouse or a key
      if (!list) wheelNote = 'The browser did not ask. Click the button with the mouse.';
      else if (!await wheelOpen(list)) wheelNote = 'No G29 was chosen. The wheel steers without the motor too.';
    }
  } catch (e) { wheelLost(e); }
  return !!wheelHid;
}
// A wheel allowed before needs no question.
async function wheelFind() { try { if (navigator.hid) await wheelOpen(await navigator.hid.getDevices()); } catch (e) { wheelLost(e); } }
if (navigator.hid) { navigator.hid.addEventListener('connect', wheelFind); navigator.hid.addEventListener('disconnect', (e) => { if (e.device === wheelHid) { wheelHid = null; wheelPulls = 0; } if (wheelStuck && e.device === wheelStuck[0]) wheelStuck = null; }); }
function wheelLost(e) { console.warn('wheel motor: ' + e.message); wheelHid = null; wheelPulls = 0; wheelNote = 'The motor of the wheel does not answer. The wheel steers without the motor too. If it still pushes, unplug it.'; }
// A grown-up can turn the motor on now: the browser asks again after every start.
const wheelAsks = () => !!wheel && !wheelHid && !!navigator.hid && wheelSet.motor > 0 && wheelPads().some((p) => wheelIsG29(p));
// Wanted strength, sent only when it changes. The reports go out in order.
function wheelPull(want) {
  if (!wheelHid || want === wheelPulls) return; wheelPulls = want;
  const to = [wheelHid, wheelHidOut];
  for (const c of wheelCommands(want)) wheelSend(to, c).catch((e) => { if (to[0] === wheelHid) { wheelLost(e); wheelStuck = to; } });
}
const wheelSend = ([device, { id, size }], c) => { const data = new Uint8Array(size); data.set(c); return device.sendReport(id, data); };
function wheelFree() { const to = wheelStuck; if (to) Promise.all(wheelCommands(0).map((c) => wheelSend(to, c))).then(() => { if (to === wheelStuck) wheelStuck = null; }, () => {}); }
// The motor works only under a child who drives.
const wheelPullWant = () => wheel && body.classList.contains('g') && !body.classList.contains('f') && !paused && !document.hidden && document.hasFocus() ? wheelSet.motor : 0;
let wheelBeat = 0;
const wheelPullFrame = () => { wheelBeat = performance.now(); wheelPull(wheelPullWant()); }; // once a frame
setInterval(() => { if (performance.now() - wheelBeat > 400) wheelPull(0); wheelFree(); }, 200); // the game stopped drawing: a lost graphics device or an error
for (const n of ['blur', 'pagehide']) addEventListener(n, () => wheelPull(0));
document.addEventListener('visibilitychange', () => { if (document.hidden) wheelPull(0); });
