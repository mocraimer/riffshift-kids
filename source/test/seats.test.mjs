// Several children: joining, choosing at the same time, one control for one car, the grown-up's keys, unplugged controls: node test/seats.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
const { CAR_N, C_FIN, IN_BACK: BACK } = sim;
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const G29 = 'G29 Driving Force Racing Wheel (Vendor: 046d Product: c24f)', REST = [0, 1, 1, 0, 0, 1, 0, 0, 0, 1.2857], track = sim.trackMake(1007, 0, 1);
const A = 0, B = 1, LEFT = 14, RIGHT = 15, MENU = 9, PADDLE = 4, UNDO = 5; // buttons of the pad, then of the wheel
// The game's own files for controls, help and screens, with devices made here. dev: { wheel or pad0..pad3: { x, on: [buttons] } }
function page(store = {}) {
  const on = {}, log = [], st = { T: 1e6, dev: {}, focus: true }, set = new Set(['k']);
  const body = { classList: { contains: (c) => set.has(c), add: (c) => set.add(c) }, className: 'k' }, state = (v) => { set.clear(); set.add(v); };
  const node = (id) => boxes[id] ??= { id, style: { setProperty() {} }, dataset: {}, innerHTML: '', className: '', children: [], classList: { toggle() {}, contains: () => false, add() {}, remove() {} }, getBoundingClientRect: () => ({ left: 0, right: 9, top: 0, bottom: 9, width: 9 }), closest: () => null, click() { log.push('chosen'); if (id === 'cg.cur') g.ask() ? g.kidsAct('players', '1') : g.kidsAct(['buddy', 'place', 'car', 'colour'][g.step()], '0'); }, addEventListener() {}, toggleAttribute() {}, setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }), querySelector: (q) => q[0] === '[' ? null : node(id + q), querySelectorAll: (q) => q === '.kid' ? [node('again'), node('pictures')] : [] }, boxes = {};
  node('kv').children = [0, 1, 2, 3].map((i) => node('pane' + i));
  const env = { ...sim, structuredClone, Math, TAU: Math.PI * 2, console, body, track, innerWidth: 100, innerHeight: 50, performance: { now: () => st.T }, setInterval() {}, setTimeout() {}, matchMedia: () => ({ matches: false }), $: node,
    document: { hidden: false, hasFocus: () => st.focus, activeElement: body, addEventListener() {}, querySelectorAll: () => [], documentElement: { classList: { contains: () => false, toggle() {} } } },
    keep: (k, v) => { store[k] = String(v); }, kept: (k, d) => store[k] ?? d, addEventListener: (n, f) => (on[n] ??= []).push(f), navigator: { getGamepads: () => pads() },
    PAINTS: Array(8).fill([0, 0, 0]), cPaint: (k) => '#00000' + k, planetIcon: () => '', cCar: () => '', campTh: {}, CAR_COL: {}, raceCars: (p) => sim.CAR_ORDER.filter((t) => sim.carOn(t, p) && t !== 8), TH_PAINT: Array(10).fill(0), cBtn: () => '', touchShow() {}, uiSound() {}, optSound: false, setShow() {}, campThumbs() {}, tkey: () => '', tracks: new Map(), orbOff: 0, note: (v) => log.push(v), st };
  const pads = () => { const list = [null, null, null, null, null]; for (const [k, d] of Object.entries(st.dev)) if (d) { const w = k === 'wheel', i = w ? 4 : +k[3]; list[i] = { id: w ? G29 : 'Xbox', index: i, connected: true, mapping: w ? '' : 'standard', axes: w ? REST.map((v, a) => a ? v : (d.x || 0) * 70 / 450) : [d.x || 0, 0, 0, 0], buttons: Array.from({ length: w ? 25 : 17 }, (_, b) => ({ value: d.on?.includes(b) ? 1 : 0 })) }; } return list; };
  const g = runInNewContext(`let race = null, demo = true, campOn = false, held = false, paused = false, raceStarting = false, campScr = 'kids', mainSee = '', optTab = 'game', optFrom = '', optPlanet = 0, optCar = 0, optPaint = 0, optSeed = 7, raceSeed = 0, viewSolo = false, touchOn = false, prevCars = null, drawCars = null; const trackOffsets = {}, btnA = new Uint8Array(8), steerA = new Int8Array(8), levelA = new Uint8Array(8).fill(255);
    const viewCount = () => race && race.views || 1, heldMark = () => {}, carFit = () => { optCar = fitPlanetCar(optCar, optPlanet); }, campAct = () => {}, campDraw = () => { $('cg').innerHTML = kidsDraw(campScr); }, campShow = (s) => { campScr = s; campDraw(); }, raceHold = () => { held = paused = true; campScr = 'kidspause'; note('hold'); };
    ${src('keys.js')}\n${src('wheel.js')}\n${src('input.js')}\n${src('menunav.js')}\n${src('kids.js')}\n${src('eggs.js')}\n${src('buddies.js')}\n${src('seats.js')}\n${src('kidsui.js')}
    async function raceNew(seed, isDemo) { if (st.slow) await st.slow; const crew = seatCrew(), n = crew.length, nb = isDemo ? 0 : 2; demo = isDemo; me = 0;
      race = raceMake({ track, cars: n + nb, laps: isDemo ? 99 : 1, seed, desc: [...crew.map((c) => ({ type: c.car, driver: 0 })), ...rivalCars(0, nb, 1).map((t) => ({ type: t, driver: 1 }))], bots: Array.from({ length: n + nb }, (_, i) => i < n ? 0 : 1), grid: Array.from({ length: n + nb }, (_, i) => i < n ? seatSpot(nb, i, n) : i - n), level: 0, money: false });
      race.paint = new Uint8Array(n + nb).map((_, i) => i < n ? crew[i].paint : 7); race.views = n; prevCars = race.cars.slice(); drawCars = race.cars.slice(); if (!isDemo) kidsRace(race, seatKids()); }
    async function raceStart() { note('start'); await raceNew(1, false); }
    ;({ padFrame, kidsFrame, kidsOpen, kidsAct, kidsDraw, seatDrive, seatHelps, KEY_ONCE, kidsSet, kidsDone, seats: () => seats, ask: () => seatAsk, race: () => race, tap: () => keyTap.size, step: () => kidsStep, held: (v) => { held = paused = v; }, scr: (v) => { campScr = v; }, begin: raceStart, wait: (v) => { keyWait = v; }, waits: () => !!keyWait, blur: padDrop, leave: () => raceNew(1, true), one: () => [kidsSet.buddy, optCar, optPaint].join(), readings: () => [pad, wheel, me, keyOwn] })`, env);
  g.KEY_ONCE.Escape = () => log.push('pause');
  const frame = (ms = 400) => { st.T += ms; g.padFrame(st.T); g.kidsFrame(0.016); };
  const press = (k, b) => { const d = st.dev[k] ??= {}; frame(); d.on = [b]; frame(); d.on = []; frame(); }, key = (code, up = true) => { st.T += 400; on.keydown.forEach((f) => f({ code, key: code, repeat: false, preventDefault() {}, target: body })); if (up) on.keyup.forEach((f) => f({ code, key: code })); };
  const steps = () => g.seats().map((s) => s.by + s.step).join(' '), drive = (i) => { const [b, s] = g.seatDrive(i, [0, 0, 255]); return [b, s]; };
  // the grown-up chooses how many, then everybody presses a button
  const play = (...who) => { g.kidsAct('players', String(who.length)); st.T += 400; for (const k of who) k === 'arrows' ? key('ArrowUp') : k === 'wasd' ? key('KeyW') : press(k, k === 'wheel' ? PADDLE : A); };
  return { g, st, log, store, frame, press, key, play, steps, drive, state, text: () => node('cg').innerHTML, open: async () => { await g.kidsOpen(); frame(2000); frame(); } };
}
const tick = () => new Promise((ok) => setImmediate(ok));

{ // how many play
  const p = page(); p.st.dev.wheel = {}; p.st.dev.pad0 = {}; await p.open(); check(/How many play\?/.test(p.text()) && [1, 2, 3, 4].every((n) => p.text().includes(`data-a="kids:players:${n}"`)), 'first the game asks how many play, one to four');
  p.press('pad0', A); await tick(); check(!p.g.ask() && p.text().includes('Who drives?'), 'one: the pictures come'); p.press('wheel', PADDLE); p.press('pad1', A); check(p.steps() === '' && p.g.race().views === 1, 'one player stays one, whatever control is pressed');
  while (p.g.step()) await p.g.kidsAct('back'); await p.g.kidsAct('back'); check(p.text().includes('How many play?'), 'back from the first picture asks again');
  await p.g.kidsAct('players', '3'); const slots = () => (p.text().match(/class="slot in"/g) || []).length; check(p.text().includes('Press your button') && slots() === 0 && p.text().includes('data-a="kids:join:wasd"'), 'three: everybody presses a button'); check(JSON.parse(p.store.kids).players === 3, 'the number is kept');
  p.press('wheel', PADDLE); p.press('wheel', PADDLE); check(slots() === 1 && p.steps() === '', 'one control is one player'); p.press('pad0', RIGHT); check(slots() === 2, 'any button counts'); p.press('pad0', B); check(slots() === 1, 'back takes the player away again'); p.press('pad1', B); check(slots() === 2, 'on another control the same button joins');
  p.press('pad0', A); check(p.steps() === 'wheel0 pad10 pad00' && p.g.race().views === 3 && !p.g.ask(), 'the last one opens the pictures, in the order of the presses', p.steps()); p.press('pad2', A); check(p.g.seats().length === 3, 'nobody comes in later by accident');
  p.key('Escape'); check(p.steps() === '' && p.g.race().views === 1 && p.text().includes('How many play?'), 'Esc asks again'); await p.g.kidsAct('players', '2'); p.st.T += 400; p.press('wheel', UNDO); check(p.g.ask().n === 0, 'back before anybody pressed asks again too');
}
{ // four choose, each at their own pace
  const p = page(); p.st.dev.wheel = {}; await p.open(); p.play('wheel', 'pad0', 'pad1', 'pad2'); check(p.g.seats().length === 4, 'four play', p.steps()); p.press('pad3', A); check(p.g.seats().length === 4, 'a fifth does not');
  const marks = () => p.g.seats().map((s) => s.mark).join(), before = marks(); p.press('pad1', RIGHT); check(marks() === before.split(',').map((v, i) => i === 2 ? +v + 1 : v).join(), 'a control moves only its own mark', before + ' > ' + marks());
  p.press('wheel', PADDLE); p.press('pad0', A); p.press('pad1', A); check(!p.text().includes('Where to?'), 'the place waits for everybody', p.steps()); p.press('pad2', A); check(p.text().includes('Where to?') && p.g.step() === 1, 'then one place is chosen for all');
  p.log.length = 0; p.press('pad2', A); check(p.g.seats().every((s) => s.step === 1), 'by the first player only'); await p.g.kidsAct('place', '3'); p.frame(); check(p.g.seats().every((s) => s.step === 2), 'then the cars');
  p.press('pad0', RIGHT); const other = p.g.seats().map((s) => s.car); check(p.g.race().desc[1].type === other[1], 'the car in the view is the marked one', other.join());
  for (const k of ['wheel', 'pad0', 'pad1']) p.press(k, k === 'wheel' ? PADDLE : A); p.press('pad0', A); const mine = p.g.seats()[1].paint; check(p.g.seats()[1].step === 4, 'one is ready while others choose', p.steps());
  for (let i = 0; i < 9; i++) p.press('pad1', LEFT); for (let i = 0; i < 9; i++) p.press('pad1', RIGHT); const seen = new Set(); for (let i = 0; i < 9; i++) { p.press('pad1', LEFT); seen.add(p.g.seats()[2].mark); } check(!seen.has(mine) && seen.has(mine - 1) && seen.has(mine + 1), 'the mark passes over a colour somebody has', mine + ': ' + [...seen].join());
  p.press('pad1', A); p.press('pad2', A); p.press('wheel', PADDLE); check(!p.log.includes('start'), 'the race waits for the last one', p.steps()); p.press('pad2', A); await tick();
  check(p.log.filter((x) => x === 'start').length === 1 && new Set(p.g.seats().map((s) => s.paint)).size === 4, 'and starts once, with four colours', p.g.seats().map((s) => s.paint).join()); check(JSON.parse(p.store.kids).paint3 === p.g.seats()[2].paint && p.store.scrapPaint === String(p.g.seats()[0].paint), 'every choice is kept');
  await p.open(); check(p.g.seats().length === 4 && p.g.seats().every((s) => s.step === 0), 'the pictures keep the players');
}
{ // going back
  const p = page(); p.st.dev.wheel = {}; await p.open(); p.play('wheel', 'pad0', 'pad1'); p.press('wheel', PADDLE); p.press('pad0', A); p.press('pad0', B); check(p.steps() === 'wheel1 pad00 pad10', 'back goes one picture back', p.steps());
  p.press('pad0', B); check(p.steps() === 'wheel1 pad00 pad10', 'on the first picture it does nothing to the others'); p.press('wheel', UNDO); p.press('wheel', UNDO); check(p.steps() === '' && p.g.race().views === 1 && p.g.ask().n === 0, 'only the first player goes back to how many play');
}
{ // the keyboard
  const p = page(); await p.open(); p.play('arrows', 'wasd'); check(p.steps() === 'arrows0 wasd0', 'two on one keyboard', p.steps()); p.key('KeyD'); p.key('KeyD'); p.key('ArrowRight'); check(p.g.seats().map((s) => s.mark).join() === '1,3', 'each half moves its own mark');
  p.key('ArrowUp'); p.key('KeyW'); p.key('KeyW'); check(p.steps() === 'arrows1 wasd1', 'and only the first half chooses the place', p.steps());
  const q = page(); await q.open(); await q.g.kidsAct('players', '2'); await q.g.kidsAct('join', 'wasd'); await q.g.kidsAct('join', 'wasd'); check(q.g.ask().by.join() === 'wasd', 'a grown-up can click the keys, once each'); await q.g.kidsAct('join', 'arrows'); check(q.steps() === 'wasd0 arrows0', 'in any order', q.steps());
  const r = page(); r.st.dev.wheel = {}; await r.open(); r.play('wheel', 'arrows'); r.press('wheel', PADDLE); for (const k of ['ArrowUp', 'Enter', 'ArrowUp']) { r.key(k); await tick(); } check(r.steps() === 'wheel1 arrows1', 'the place is not theirs to choose either', r.steps());
}
{ // Kids mode goes off while several play
  const p = page(); p.st.dev.wheel = {}; await p.open(); p.play('wheel', 'pad0'); await start(p); p.g.kidsSet.on = false; p.frame(); check(p.g.seats().length === 2, 'a running race keeps its players when the mode goes off'); p.g.leave(); p.frame(); check(p.steps() === '' && p.g.readings()[0], 'the original game after it has its pad back');
}
// In a race with the help off: what the controls do is what the cars get.
async function racing(who, more = {}) { const p = page({ kids: JSON.stringify({ start: 5, help: 0, help2: 0, help3: 0, help4: 0, gas: false, items: false, rescue: false, ...more }) }); p.st.dev.wheel = {}; await p.open(); p.play('wheel', ...who); return p; }
async function start(p) { p.g.seats().forEach((s) => { s.step = 4; }); await p.g.begin(); p.state('g'); p.frame(16); }
{
  const p = await racing(['pad0', 'pad1', 'pad2']); await start(p); const r = p.g.race(); r.tick = sim.RACE_COUNT + 9;
  Object.assign(p.st.dev, { wheel: { x: -1 }, pad0: { x: 1 }, pad1: { on: [LEFT] }, pad2: { x: 0 } }); p.frame(16); const s = [0, 1, 2, 3].map((i) => p.drive(i)[1]); check(s[0] === 127 && s[1] === -127 && s[2] === 127 && s[3] === 0, 'four controls steer four cars', s.join());
  const back = (k, b) => { for (const d of Object.values(p.st.dev)) d.on = []; p.st.dev[k].on = [b]; p.frame(16); return [0, 1, 2, 3].map((i) => p.drive(i)[0] & BACK ? 1 : 0).join(''); }; check(back('wheel', 5) === '1000' && back('pad0', 13) === '0100' && back('pad2', 13) === '0001', 'and each brakes only its own');
  const rest = p.g.readings(); check(rest[0] === null && rest[2] === 0 && rest[3] === null, 'nothing is left behind for the one-player ways');
  for (const d of Object.values(p.st.dev)) { d.on = []; d.x = 0; } p.frame(16); p.key('ArrowLeft', false); const help = () => [0, 1, 2, 3].map((i) => p.drive(i)[1]).join(); check(help() === '127,0,0,0', 'the arrow keys of a grown-up help the first child', help());
  p.g.KEY_ONCE.Digit3(); check(help() === '0,0,127,0', 'key 3 takes them to the third', help()); p.g.KEY_ONCE.Digit1(); p.st.focus = false; p.st.dev.pad0.x = 1; p.frame(16); check(p.drive(1)[1] === 0, 'without the focus no pad drives'); p.st.focus = true; p.frame(16);
  p.log.length = 0; p.st.dev.pad1.on = [MENU]; p.frame(16); check(p.log.join() === 'pause', 'any player pauses'); p.st.dev.pad1.on = []; p.frame(16);
  p.log.length = 0; p.st.dev.pad1 = null; p.frame(16); p.frame(16); check(p.log.join() === 'hold' && /A gamepad is unplugged/.test(p.g.kidsDraw('kidspause')) && p.g.kidsDraw('kidspause').includes('aria-label="Lion"'), 'an unplugged pad pauses once and shows whose it is', p.log.join());
  p.state('k'); p.log.length = 0; p.press('pad0', A); p.press('pad0', MENU); p.press('wheel', PADDLE); check(!p.log.includes('chosen') && !p.log.includes('pause'), 'the others cannot drive on without that child', p.log.join()); p.press('pad3', A); p.frame(16); check(p.g.seats()[2].by === 'pad3' && !p.g.kidsDraw('kidspause').includes('unplugged'), 'another pad takes its place');
}
{ // a child who is through, a slow change to the original game, the options
  const p = await racing(['pad0']); await start(p); const r = p.g.race(); r.tick = sim.RACE_COUNT + 9; r.cars[CAR_N + C_FIN] = 1; p.log.length = 0; p.st.dev.pad0 = null; p.frame(16); check(!p.log.includes('hold'), 'the control of a child who is through may go'); r.cars[CAR_N + C_FIN] = -1; p.frame(16); check(p.log.includes('hold'), 'that of a child who drives may not');
  p.st.dev.pad0 = {}; p.frame(16); p.g.held(false); p.g.scr('kids'); p.g.blur(); p.st.dev.pad0.on = [MENU]; p.log.length = 0; p.frame(16); check(!p.log.length, 'a button held while the window comes back does nothing', p.log.join()); p.st.dev.pad0.on = []; p.frame(16);
  p.state('k'); p.g.scr('opt'); p.g.wait({ dev: 'pad', act: 'fire', slot: 0 }); p.press('pad0', 3); check(!p.g.waits(), 'the options still learn a button');
  p.g.kidsSet.on = false; let go; p.st.slow = new Promise((ok) => { go = ok; }); const open = p.g.kidsOpen(); let fine = true; try { p.drive(0); p.drive(1); } catch { fine = false; } go(); await open; check(fine && p.steps() === '' && p.g.race().views === 1, 'the old race keeps its players until the new one stands');
}
{ // the camera jumps with its own car only
  const v = (views, me) => runInNewContext(`let camSnap = false, me = ${me}, race = { views: ${views} }, camYaw, camLx, camLy, camZoom, demoCam, camWas, finT, finShot, finCar; const cam = {};\n${src('views.js')}\n;(k) => { camSnap = false; views.forEach((x) => { x.snap = false; }); viewSnap(k); return [camSnap, ...views.map((x) => x.snap), viewSnaps(k)].map(Number).join(''); }`, { Object, Array });
  check(v(1, 0)(0) === '100001' && v(1, 0)(2) === '000000' && v(undefined, 3)(3) === '100001' && v(undefined, 3)(0) === '000000', 'one view cuts for the car it follows, for no other'); check(v(3, 0)(1) === '001001' && v(3, 0)(5) === '000000', 'of several views only that of the car');
}
{ // two on the keyboard and one with a pad
  const p = await racing(['pad0', 'arrows', 'wasd']); await start(p); p.g.race().tick = sim.RACE_COUNT + 9; p.g.race().cars[sim.C_VX] = 60; /* only the first car is fast: keys steer fast cars less */ for (const c of ['ArrowRight', 'KeyA', 'KeyS']) p.key(c, false); p.frame(16);
  const s = [0, 1, 2, 3].map((i) => p.drive(i)); check(s.map((x) => x[1]).join() === '0,0,-127,127' && s[3][0] & BACK && !(s[2][0] & BACK), 'both halves of the keyboard drive their own car', s.join(' ')); check(!p.g.seatHelps(0), 'the arrow keys help nobody while a player has them'); check(p.g.tap() > 0, 'a tap reaches every half');
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
