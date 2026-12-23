// Steering wheel in races and menus, its setup and its motor: node test/wheel.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
import { kidsLoad, drive } from './kids-drive.mjs';
const { IN_ACCEL: GAS, IN_BACK: BACK, IN_FIRE: FIRE, IN_BOOST: BOOST, IN_MINE: MINE } = sim;
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const classes = () => { const c = new Set(); return { contains: (x) => c.has(x), add: (x) => c.add(x), remove: (x) => c.delete(x), set: (x) => { c.clear(); x.split(' ').filter(Boolean).forEach((y) => c.add(y)); } }; };
const G29 = 'G29 Driving Force Racing Wheel (Vendor: 046d Product: c24f)', REST = [0, 1, 1, 0, 0, 1, 0, 0, 0, 1.2857]; // read from a real wheel at rest
// One page with the game's own input files, a clock and devices made here.
function page(store = {}, hid = null) {
  const on = {}, docOn = {}, log = [], timers = [], body = { classList: classes() }, st = { T: 1000, pads: [], focus: true };
  const doc = { hidden: false, hasFocus: () => st.focus, activeElement: body, addEventListener: (n, f) => (docOn[n] ??= []).push(f), querySelectorAll: () => st.items.filter((e) => e.classList.contains('cur')) };
  const box = { id: 'cg', addEventListener() {}, querySelectorAll: () => st.items, querySelector: (q) => st.items.find((e) => q === '.cur' ? e.classList.contains('cur') : q === '.kid' ? e.kid : q === `[data-a="${e.dataset.a}"]`) || null };
  st.items = [];
  const cars = new Float64Array(sim.CAR_N), env = { ...sim, structuredClone, Math, body, document: doc, setInterval: (f) => timers.push(f), console: { warn: () => {} }, performance: { now: () => st.T }, keep: (k, v) => { store[k] = String(v); }, kept: (k, d) => store[k] ?? d,
    navigator: { getGamepads: () => st.pads, ...(hid ? { hid } : {}) }, addEventListener: (n, f) => (on[n] ??= []).push(f), $: () => box, race: { desc: [{ steerSpeed: 4 }], cars }, touchOn: false, touchShow() {}, uiSound() {}, campDraw() {}, Event: class {} };
  const g = runInNewContext(`let campScr = 'kids', campOn = false, mainSee = '', held = false, paused = false; const trackOffsets = {}, raceGo = () => true;\n${src('keys.js')}\n${src('wheel.js')}\n${src('input.js')}\n${src('menunav.js')}\n${src('kids.js')}\n${src('seats.js')}
    ;({ padFrame, navSync, inputKeys, KEY_ONCE, wheelSet, wheelSave, wheelCurve, wheelBite, wheelAsks, wheelAskStart, wheelAskStop, wheelAskFrame, wheelStandard, wheelAllow, wheelPull, wheelPullFrame, wheel: () => wheel, ask: () => wheelAsk, maps: () => wheelMaps, note: () => wheelNote, pause: (v) => { paused = v; }, scr: (v) => { campScr = v; } })`, env);
  g.KEY_ONCE.Escape = () => log.push('pause');
  const out = [0, 0, 255];
  const read = () => { out[0] = out[1] = 0; out[2] = 255; g.inputKeys(out); return [...out]; };
  const frame = (axes, buttons = [], id = G29, more = {}) => { st.T += 16; st.pads = axes ? [{ id, index: 0, connected: true, mapping: '', axes, buttons: Array.from({ length: 25 }, (_, i) => ({ value: buttons.includes(i) ? 1 : 0 })), ...more }] : []; g.padFrame(st.T); g.navSync(); };
  return { g, st, log, body, doc, store, timers, speed: (v) => { cars[sim.C_VX] = v; }, fire: (n) => on[n]?.forEach((f) => f({})), docFire: (n) => docOn[n]?.forEach((f) => f({})), key: (n, code) => on[n].forEach((f) => f({ code, key: code, repeat: false, preventDefault() {}, target: body })), frame, read, drive: (axes, buttons, id) => { frame(axes, buttons, id); return read(); } };
}
const deg = (v) => v / 450; // the axis of a G29 that is turned so far, right positive
const at = (changes) => REST.map((v, i) => changes[i] ?? v);

// ---- a G29 as it is plugged in, in a race
{
  const p = page(); p.body.classList.set('g');
  let o = p.drive(Array(10).fill(0)); check(o[0] === 0 && o[1] === 0, 'before the first report every axis reads 0: no pedal acts');
  o = p.drive(REST); check(o[0] === 0 && o[1] === 0, 'at rest nothing acts');
  o = p.drive(at({ 1: -1 })); check(o[0] === 0 && o[1] === 0, 'the clutch does nothing'); o = p.drive(REST); check(o[0] === 0, 'nor does it leave anything behind');
  const gas = [0.4, 0, -1].map((v) => p.drive(at({ 2: v }))); check(gas.every((x) => x[0] === GAS) && gas[0][2] < gas[1][2] && gas[1][2] < gas[2][2] && gas[2][2] === 255, 'the gas pedal is graded', gas.map((x) => x[2]).join());
  const br = [0.4, 0, -1].map((v) => p.drive(at({ 5: v }))); check(br.every((x) => x[0] === BACK) && br[0][2] < br[1][2] && br[1][2] < br[2][2] && br[2][2] === 255, 'the brake pedal is graded', br.map((x) => x[2]).join());
  check(p.drive(at({ 2: -1, 5: -1 }))[0] === BACK, 'both pedals down: the brake wins');
  o = p.drive(REST, [4]); check(o[0] === GAS && o[2] === 255, 'the right paddle is full gas'); o = p.drive(REST, [5]); check(o[0] === BACK && o[2] === 255, 'the left paddle is full brake'); check(p.drive(REST)[0] === 0, 'paddles let go');
  check(p.drive(REST, [0])[0] === FIRE && p.drive(REST, [1])[0] === BOOST && p.drive(REST, [2])[0] === MINE, 'cross fires, square boosts, circle lays a mine');
  p.frame(REST, [9]); p.frame(REST, [9]); p.frame(REST); p.frame(REST, [24]); check(p.log.join() === 'pause,pause', 'Options and PS pause, once per press');
  p.frame(REST, [3]); check(p.g.wheel().on('horn') && p.read()[0] === 0, 'triangle is only the sound of the driver');
  const [left, more, near, full, far, right] = [-20, -35, -42, -45, -315, 20].map((v) => p.drive(at({ 0: deg(v) }))[1]);
  check(left > 0 && more > left && near > more && near < 127 && full === 127 && far === 127 && right === -left, 'steering in proportion, full after 45 degrees to the left or right, no more after it', [left, more, near, full, far, right].join());
  p.drive(at({ 2: -1, 0: deg(-45) })); o = p.drive(null); check(o[0] === 0 && o[1] === 0 && !p.g.wheel(), 'a wheel unplugged while it steers and drives lets go of both');
  p.drive(at({ 2: -1 })); check(p.read()[0] === 0, 'plugged in again with the gas down: it waits until the pedal was let go'); p.drive(REST); check(p.drive(at({ 2: -1 }))[0] === GAS, 'then it drives');
  p.st.focus = false; p.drive(at({ 2: -1 })); check(p.read()[0] === 0, 'no wheel input while another window has the focus');
}
// ---- other devices beside it
{
  const p = page(); p.body.classList.set('g'); p.frame(REST); p.key('keydown', 'ArrowUp'); p.key('keydown', 'ArrowLeft'); let o = p.drive(at({ 0: 0.06, 5: -1 }));
  check(o[0] === GAS && o[1] > 0, 'held arrow keys go before the wheel and its pedals', o.join()); p.key('keyup', 'ArrowUp'); p.key('keyup', 'ArrowLeft'); o = p.drive(at({ 0: 0.06, 5: -1 })); check(o[0] === BACK && o[1] < 0, 'let go, the wheel drives again');
  const xbox = { id: 'Xbox 360 Controller', index: 1, connected: true, mapping: 'standard', axes: [-1, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ value: i === 0 ? 1 : 0 })) };
  p.st.pads = [{ ...p.st.pads[0], axes: REST }, xbox]; p.g.padFrame(p.st.T += 1000); o = p.read(); check(o[0] === GAS && o[1] === 127, 'an Xbox pad drives with a resting wheel plugged in', o.join());
}
// ---- the grown-up's sliders
{
  const p = page({ wheelAngle: '400', wheelCalm: 'x', wheelBite: '0', wheelTurn: '84', wheelPull: '3' }), { wheelCurve, wheelSave, wheelSet } = p.g, c = (v) => wheelCurve(deg(v)), near = (a, b) => Math.abs(a - b) < 0.02;
  check([wheelSet.angle, wheelSet.calm, wheelSet.bite, wheelSet.motor].join() === '180,0,2,10', 'broken saved values become allowed ones, those of an earlier version say nothing', JSON.stringify(wheelSet));
  check(near(c(90), 0.5) && c(180) === 1 && c(-180) === -1, 'angle 180: straight over the whole way');
  wheelSave('angle', 30); check(c(30) === 1 && near(c(15), 0.49), 'angle 30: full steering after 30 degrees');
  wheelSave('angle', 45); const plain = c(15); wheelSave('calm', 10); check(c(15) < plain * 0.4 && c(45) === 1, 'calm 10: calmer around the middle, full at the same place');
  check(c(0.3) === 0, 'a trembling hand does nothing'); check(p.store.wheelAngle === '45' && page(p.store).g.wheelSet.calm === 10, 'the sliders stay after a restart');
}
// ---- a fully turned wheel is the tightest bend, not a spin
{
  const p = page(), full = (v) => { p.speed(v); return p.drive(at({ 0: deg(-45) }))[1]; }; p.body.classList.set('g'); const row = [0, 5, 10, 15, 25, 60].map(full);
  check(row[0] === 127 && row[1] === 127 && row[2] < 80 && row[3] < row[2] && row[4] < 40 && row[4] === row[5] && row[5] > 20, 'the faster the car, the less a full turn steers, never nothing', row.join());
  const keys = (wheel) => { const q = page(); q.body.classList.set('g'); if (wheel) q.frame(REST); q.speed(25); q.key('keydown', 'ArrowLeft'); return q.read()[1]; }; check(keys(true) === keys(false) && keys(true) > 0, 'the arrow keys steer as without a wheel');
  // a child who grabs the wheel: all the way to one side, a third of a second late, through the real help. Share of the race the car slides, and the time
  const { C_VX, C_VY, C_QX, C_QY, C_QZ, C_QW } = sim, grab = (share) => { let slide = 0, steps = 0, time = 0; for (const planet of [0, 3]) { const seen = []; let turn = 0; time += drive(kidsLoad(), { planet, seed: 1007, bots: 0, limit: 150, child: (race) => {
    const C = race.cars, o = [0, 0], v = Math.hypot(C[C_VX], C[C_VY]), a = Math.atan2(2 * (C[C_QX] * C[C_QY] + C[C_QW] * C[C_QZ]), 1 - 2 * (C[C_QY] ** 2 + C[C_QZ] ** 2)) - Math.atan2(C[C_VY], C[C_VX]); steps++; if (v > 5 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.44) slide++;
    sim.pilotKeys(race, 0, o, false); seen.push(o[1]); const late = seen.length > 18 ? seen.shift() : 0; turn += Math.max(-4, Math.min(4, (Math.abs(late) < 28 ? 0 : Math.sign(late) * 60) - turn)); return [p.g.wheelCurve(deg(turn)) * share(v), 0]; } }).time || 999; } return [slide / steps * 100, time]; };
  const now = grab(p.g.wheelBite), plain = grab(() => 1); check(now[0] < 3 && plain[0] > now[0] * 3 && now[1] < plain[1] * 0.85, 'a child who turns it to the end gets round without sliding, which a full lock at every speed does not give', [now, plain].map(([a, t]) => `${a.toFixed(1)} % sliding, ${t.toFixed(0)} s`).join(' against '));
}
// ---- picture menus
{
  const p = page(), pressed = [], card = (a, x, more = {}) => ({ kid: true, tagName: 'BUTTON', dataset: { a }, classList: classes(), disabled: false, closest: () => null, click: () => pressed.push(a), getBoundingClientRect: () => ({ left: x, right: x + 100, top: 0, bottom: 100, width: 100 }), ...more });
  p.st.items = [card('one', 0), card('two', 120), card('three', 240), card('kids:back', 0, { kid: false })]; p.st.items[3].classList.add('grown'); p.body.classList.set('k');
  const cur = () => p.st.items.find((e) => e.classList.contains('cur'))?.dataset.a, turn = (x, n = 1) => { for (let i = 0; i < n; i++) p.frame(at({ 0: x })); };
  p.frame(REST); p.st.T += 2000; turn(deg(60)); turn(0); check(cur() === 'one', 'the first turn shows the mark'); turn(deg(60), 60); check(cur() === 'two', 'one turn is one picture, however long it is held'); turn(deg(40)); turn(deg(60)); check(cur() === 'two', 'the wheel must come back before the next');
  turn(0); turn(deg(60)); turn(0); turn(deg(60)); turn(0); check(cur() === 'three', 'the last picture is the end, the way for grown-ups is not marked'); turn(deg(-60)); turn(0); check(cur() === 'two', 'left goes back');
  p.frame(REST, [4]); p.frame(REST, [4]); p.frame(REST); check(pressed.join() === 'two', 'the right paddle picks, once'); p.frame(REST, [5]); check(pressed.join() === 'two,kids:back', 'the left paddle goes back');
  p.frame(REST); p.frame(at({ 9: -1 + 2 * 2 / 7 })); check(cur() === 'three', 'the little cross moves the mark too');
  p.body.classList.set('g'); turn(0.5); p.body.classList.set('g f'); p.g.navSync(); p.body.classList.set('k'); p.st.T += 3000; turn(0.5); check(cur() !== 'two', 'a wheel still turned after the race is no step');
  const range = card('', 0, { kid: false, tagName: 'INPUT', type: 'range', min: 0, max: 10, step: 1, value: 5, dispatchEvent() {} }); range.dataset = { v: 'x' }; p.st.items = [range]; p.g.scr('opt'); turn(0); p.st.T += 2000; turn(deg(60)); turn(0); turn(deg(60)); check(range.value === 5, 'a turn does not move the sliders of the options');
}
// ---- setup of other pedals
{
  const p = page(); p.body.classList.set('k'); const step = (axes, id) => { p.frame(axes, [], id); return p.g.wheelAskFrame(); };
  p.frame(REST); check(p.g.wheelAskStart() && p.g.ask().step === 0, 'the setup starts');
  step(REST); step(at({ 5: 0 })); step(at({ 5: -1 })); check(p.g.ask().step === 0, 'a pedal still down is no answer'); step(at({ 5: 1 })); check(p.g.ask().step === 1, 'gas found after it came back');
  p.g.wheelAskStop(); check(!Object.keys(p.g.maps()).length && !p.store.wheelMaps, 'left in the middle, nothing changed');
  p.g.wheelAskStart(); for (const a of [REST, at({ 5: -1 }), REST, REST, at({ 2: -1 }), REST, REST, at({ 0: -0.2 })]) step(a); check(!p.g.ask() && !!p.store.wheelMaps, 'three answers save the layout'); p.body.classList.set('g'); p.frame(REST);
  check(p.drive(at({ 5: -1 }))[0] === GAS && p.drive(at({ 2: -1 }))[0] === BACK && p.drive(at({ 0: deg(-45) }))[1] === 127, 'swapped pedals drive as they were shown'); check(page(p.store).g.maps()[G29].gas.axis === 5, 'and after a restart');
  p.g.wheelStandard(); p.frame(REST); check(p.drive(at({ 2: -1 }))[0] === GAS, 'the standard layout is back');
  const other = 'Some Wheel (Vendor: 1234 Product: 0001)', low = [0, -1, -1, 0]; p.body.classList.set('k'); p.frame(low, [], other); p.g.wheelAskStart(); for (const a of [low, [0, 1, -1, 0], low, low, [0, -1, 1, 0], low, low, [0.3, -1, -1, 0]]) step(a, other);
  p.body.classList.set('g'); p.drive(low, [], other); let o = p.drive([0, 1, -1, 0], [], other); check(o[0] === GAS && o[2] === 255 && p.drive([0.2, -1, -1, 0], [], other)[1] === 127, 'another wheel with pedals that rest low and steering the other way round', o.join());
  p.frame(null); p.g.wheelAskStart(); check(!p.g.ask(), 'no wheel, no setup');
}
// ---- the motor
{
  const sent = [], dev = { vendorId: 0x046d, productId: 0xc24f, opened: false, collections: [{ outputReports: [{ reportId: 0, items: [{ reportSize: 8, reportCount: 7 }] }] }], open: async () => { dev.opened = true; }, sendReport: async (id, d) => { sent.push([...d]); } };
  const hidOn = {}, hid = { addEventListener: (n, f) => { hidOn[n] = f; }, getDevices: async () => [], requestDevice: async () => [dev] }, p = page({}, hid), off = () => sent.at(-1)?.[0] === 0xf5, go = () => { p.body.classList.set('g'); p.st.focus = true; p.doc.hidden = false; p.g.pause(false); p.frame(REST); p.g.wheelPullFrame(); };
  check(!p.g.wheelAsks(), 'no wheel, no question'); go(); check(!sent.length, 'nothing is sent before a grown-up allowed it'); check(p.g.wheelAsks() && !page({}).g.wheelAsks(), 'the button for the motor shows'); check(await p.g.wheelAllow() && !sent.length, 'allowing it moves nothing yet'); check(!p.g.wheelAsks(), 'and the button is gone');
  go(); check(sent.length === 3 && sent[0][0] === 0xf5, 'in a race it starts two springs, in place of the wheel\'s own centring');
  { // what each spring says: its place for one of four, its free part in degrees, its largest share of the motor's force
    const read = ([c, kind, a, b, k, low, clip]) => ({ slot: Math.log2((c - 1) / 16), kind, from: ((a << 3 | low >> 1 & 7) / 1023.5 - 1) * 450, to: ((b << 3 | low >> 5) / 1023.5 - 1) * 450, k, turned: low & 0x11, force: clip / 255 }), [mid, end] = sent.slice(1).map(read), near = (a, b, d) => Math.abs(a - b) < d;
    check(mid.kind === 0x0b && end.kind === 0x0b && mid.slot !== end.slot && mid.k === 0xff && !mid.turned && !end.turned, 'two springs that push back, at two places of the wheel\'s memory', JSON.stringify([mid, end]));
    check(near(mid.from, 0, 0.5) && near(mid.to, 0, 0.5) && near(mid.force, 0.3, 0.01), 'one holds the middle with 30 % of the force'); check(near(end.from, -45, 0.5) && near(end.to, 45, 0.5) && near(end.force, 0.6, 0.01), 'the other is the end of the way, 60 % from 45 degrees on');
  }
  go(); check(sent.length === 3, 'the same strength is sent once');
  const ends = { pause: () => p.g.pause(true), finish: () => p.body.classList.set('g f'), menu: () => p.body.classList.set('k'), 'lost graphics': () => p.body.classList.set('l e'), 'a wheel that is gone': () => p.frame(null), 'strength zero': () => p.g.wheelSave('motor', 0) };
  for (const [name, end] of Object.entries(ends)) { p.g.wheelSave('motor', 5); go(); const was = !off(); end(); p.g.wheelPullFrame(); check(was && off(), 'it lets go: ' + name); }
  p.g.wheelSave('motor', 5);
  for (const [name, end] of Object.entries({ 'lost focus': () => p.fire('blur'), 'closed page': () => p.fire('pagehide'), 'hidden page': () => { p.doc.hidden = true; p.docFire('visibilitychange'); }, 'a game that stopped drawing': () => { p.st.T += 1000; p.timers.forEach((f) => f()); } })) { go(); const was = !off(); end(); check(was && off(), 'it lets go at once: ' + name); }
  const weak = (v) => { p.g.wheelPull(0); sent.length = 0; p.g.wheelPull(v); return sent[1][6]; }; check(weak(1) < weak(5) && weak(5) < weak(10), 'the slider sets the strength');
  hid.requestDevice = async () => []; const q = page({}, hid); check(!await q.g.wheelAllow() && /without the motor/.test(q.g.note()), 'no wheel chosen: a note'); hid.requestDevice = async () => { throw new Error('no user gesture'); }; check(!await q.g.wheelAllow() && /with the mouse/.test(q.g.note()), 'refused without a click: a note, no error');
  check(!await page().g.wheelAllow(), 'a browser without the function: a note');
  { // the wheel refuses to let go for a while
    const tick = async () => { p.timers.forEach((f) => f()); await new Promise((ok) => setTimeout(ok)); }, send = dev.sendReport; hid.requestDevice = async () => [dev]; go();
    dev.sendReport = async () => { throw new Error('busy'); }; p.g.pause(true); p.g.wheelPullFrame(); await tick(); sent.length = 0; await tick(); const none = sent.length; dev.sendReport = send; await tick(); check(!none && sent.map((c) => c[0]).join() === '243,245', 'a wheel that refused to let go is told again until it does'); await tick(); check(sent.length === 2, 'and then left alone'); await p.g.wheelAllow();
  }
  dev.sendReport = async () => { throw new Error('gone'); }; go(); p.g.wheelPull(3); await new Promise((ok) => setTimeout(ok)); check(/does not answer/.test(p.g.note()) && (p.g.wheelPull(4), true), 'a motor that fails in a race ends with a note');
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
