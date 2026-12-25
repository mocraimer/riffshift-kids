// The children's screens without a browser: faces, picture steps, the way for grown-ups, the break and the party: node test/kidsui.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
function page(store = {}) {
  const log = [], on = {}, boxes = {}, cls = new Set(['k']), node = (id) => boxes[id] ??= { id, innerHTML: '', style: { setProperty() {} }, dataset: {}, className: '', children: Array.from({ length: 8 }, (_, i) => ({ onclick: () => log.push('paint ' + i) })), addEventListener: (n, f) => { on[n] = f; }, toggleAttribute() {}, setAttribute() {}, classList: { toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [node(id + '1'), node(id + '2')], getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) };
  node('kv').children = [0, 1, 2, 3].map((i) => Object.assign(node('pane' + i), { clientWidth: 100, clientHeight: 50, querySelector: (q) => node(i + q) })); node('fa').onclick = () => log.push('again'); node('fm').onclick = () => log.push('pictures');
  const env = { ...sim, Math, TAU: Math.PI * 2, console, performance: { now: () => 1e6 }, keep: (k, v) => { store[k] = String(v); }, kept: (k, d) => store[k] ?? d, keyTable: () => ({}), keyDown: new Map(), innerWidth: 100, innerHeight: 50, setTimeout() {}, NAV_KEYS: {}, seatHelps: () => false, viewSolo: false, viewCount: () => 1, matchMedia: () => ({ matches: false }),
    $: node, body: { classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c) } }, document: { hasFocus: () => true, documentElement: { classList: { contains: () => false, toggle() {} } } }, KEY_ONCE: {}, PAINTS: Array(8).fill(''), cPaint: (k) => '#00000' + k, planetIcon: (k) => `<i>planet ${k}</i>`, cCar: () => '<i>car</i>', campTh: {}, CAR_COL: {}, raceCars: (p) => sim.CAR_ORDER.filter((t) => sim.carOn(t, p)),
    wheelPads: () => [], wheelMap: () => null, wheelIsG29: () => false, wheelMaps: {}, wheelSet: { angle: 45, calm: 0, motor: 0 }, wheelNote: '', wheelHid: null, wheelAsk: null, wheel: null, pad: null, WHEEL_WAY: 450, WHEEL_SLIDERS: { angle: [45, 30, 180], calm: [0, 0, 10], motor: [10, 0, 10] }, wheelAsks: () => env.asks || false, WHEEL_ASK: [], WHEEL_HAT: 9, wheelSave: (k, v) => log.push(k + ' ' + v), wheelAskStart: () => { log.push('ask'); return true; }, wheelStandard: () => log.push('standard'), wheelAllow: async () => { log.push('allow'); }, wheelPullFrame() {}, wheelAskStop: () => log.push('stop'), wheelAskFrame: () => false, cBtn: (a, t) => `<button data-a="${a}">${t}</button>`,
    TH_PAINT: Array(10).fill(3), optSound: false, navMark() {}, heldMark() {}, setShow() {}, campThumbs() {}, carFit() {}, raceNew: async (seed) => { log.push('new ' + seed); }, raceStart: async () => { log.push('start'); }, tkey: () => '', tracks: new Map(), track: {}, paused: false };
  const g = runInNewContext(`let race = null, me = 0, demo = true, campOn = false, held = false, raceStarting = false, campScr = 'kids', optTab = 'game', optFrom = '', optPlanet = 0, optCar = 0, optPaint = 0, optSeed = 77, raceSeed = 0, navName = '', navQuiet = 0, navOn = false, orbOff = 0; const trackOffsets = {}, LOG = [], keyTap = new Set();
    const campShow = (s) => { campScr = s; LOG.push(s); }, campDraw = () => {}, raceHold = () => { held = paused = true; LOG.push('hold'); }, campAct = (a) => LOG.push(a);\n${src('kids.js')}\n${src('eggs.js')}\n${src('buddies.js')}\n${src('seats.js')}\n${src('kidsui.js')}
    ;({ BUDDIES, buddyFace, kidsSet, kidsDraw, kidsAct, kidsHome, kidsParty, kidsCheer, crew: seatKids, kidsPanel, kidsFrame, car: () => optCar, drive: (r) => { race = r; demo = false; }, KIDS_SEEDS, KEY_ONCE, LOG, step: () => kidsStep, scr: () => campScr, open: (v) => { campScr = v; }, camp: (v) => { campOn = v; }, held: (v) => { held = v; }, now: () => race, race: (r) => { race = r; }, played: (v) => { kidsPlayed = v; }, back: kidsBack })`, env);
  return { g, log, store, node, env, cls, slide: (data, v) => { const output = {}; on.input({ target: { dataset: data, valueAsNumber: v, closest: () => ({ querySelector: () => output }) } }); return output.innerHTML; } };
}
{
  const { g } = page(), faces = g.BUDDIES.flatMap((_, k) => ['happy', 'wow', 'oops', 'yay', 'sleep'].map((m) => g.buddyFace(k, m)));
  check(faces.every((f) => !/undefined|NaN/.test(f)) && new Set(faces).size === 30, 'six drivers with five different faces each');
}
{
  const { g, log, store } = page(), html = () => g.kidsDraw('kids'), cards = () => (html().match(/class="kid /g) || []).length, seen = []; check(cards() === 4 && html().includes('How many play?') && !/undefined|NaN/.test(html()), 'first: how many play'); await g.kidsAct('players', '1');
  for (const [what, v] of [['buddy', 4], ['place', 3], ['car', 1]]) { seen.push(cards()); await g.kidsAct(what, String(v)); } seen.push(cards()); await g.kidsAct('colour', '2');
  check(seen.join() === '6,6,6,8', 'four rows of pictures: driver, place, car, colour', seen.join()); check(log.at(-1) === 'start' && log.at(-2) === 'paint 2', 'the colour starts the race');
  check(JSON.parse(store.kids).buddy === 4 && store.scrapPlanet === '3' && store.scrapCar === '1', 'each choice is kept'); check(g.KIDS_SEEDS.includes(+log.find((x) => x.startsWith('new')).slice(4)), 'the circuit is one of the tested ones');
  const next = page(store).g; await next.kidsAct('players', '1'); check(next.kidsDraw('kids').includes('data-a="kids:buddy:4" aria-label="Princess"') && /class="kid a" data-a="kids:buddy:4"/.test(next.kidsDraw('kids')), 'and marked the next time');
  await g.kidsAct('back'); check(g.step() === 2, 'back goes one row back');
  const all = [html(), g.kidsDraw('kidspause'), g.kidsDraw('kidsrest')].join(''); check(!/scr:|mp|camp|single/.test(all.replace(/aria-label="[^"]*"/g, '')), 'no picture leads to the campaign or online'); check(/class="kid[^"]*" aria-label|class="kid[^"]*" data-a="[^"]+" aria-label/.test(all) && !/aria-label=""/.test(all), 'every picture has a name for a screen reader');
}
{
  const { g } = page(); g.KEY_ONCE.KeyG(); check(g.scr() === 'opt', 'G opens the settings for grown-ups'); g.back('main'); await 0; await 0; check(g.kidsHome('main') === 'kids', 'the home is the pictures'); await g.kidsAct('on', '0'); check(g.kidsHome('main') === 'main', 'with the mode off it is the main menu');
  g.open('main'); g.KEY_ONCE.KeyG(); check(g.scr() === 'main', 'and G does nothing there');
}
{
  const { g } = page({ kids: '{"rest":10}' }); g.played(599); const before = g.kidsHome('main'); g.played(600); check(before === 'kids' && g.kidsHome('main') === 'kidsrest', 'after its minutes the break shows'); g.open('kidsrest'); g.KEY_ONCE.KeyG(); await new Promise((ok) => setTimeout(ok)); check(g.scr() === 'kids', 'a grown-up lifts it');
}
{
  const { g, log, node, cls } = page(); g.drive({ laps: 2, cars: new Float64Array(sim.CAR_N), paint: [0], kids: g.crew(), views: 1 }); cls.clear(); cls.add('g').add('f'); g.kidsCheer(g.now().kids[0]); g.kidsParty(); g.kidsFrame(0.016); const html = node('0.me').innerHTML + node('kp').innerHTML; check(html.includes('bud yay') && html.includes('You did it!') && !/place|last|\dth|1st|2nd|3rd|lost/i.test(html.replace(/<path[^>]*>/g, '')), 'the party cheers and names no place'); log.length = 0; node('kp1').onclick(); node('kp2').onclick(); check(log.join() === 'again,pictures', 'its pictures race again or go to the pictures', log.join());
}
{ // the tab for grown-ups
  const { g, log, store, slide } = page(), html = g.kidsPanel(), saved = () => JSON.parse(store.kids);
  check(['help', 'bite', 'speed', 'laps', 'rivals', 'rest'].every((k) => html.includes(`data-kids="${k}"`)) && ['angle', 'calm', 'motor'].every((k) => html.includes(`data-wheel="${k}"`)) && !/undefined|NaN/.test(html), 'every slider is there');
  check(slide({ kids: 'help' }, 3) === 3 && saved().help === 3 && slide({ kids: 'rest' }, 20) === '20 min' && saved().rest === 20, 'a slider of the help is kept and shown'); slide({ wheel: 'calm' }, 6); check(log.at(-1) === 'calm 6', 'a slider of the wheel goes to the wheel');
  const names = [...html.matchAll(/data-a="kids:sw:(\w+)"/g)].map((m) => m[1]); for (const k of names) await g.kidsAct('sw', k); check(names.length === 7 && names.every((k) => saved()[k] === false), 'every switch turns off', names.join(' '));
  log.length = 0; for (const a of ['setup', 'stop', 'standard', 'motor']) await g.kidsAct(a); check(log.join() === 'ask,stop,standard,motor 10,allow', 'the buttons of the wheel');
}
{ // the wheel comes out during a race
  const { g, env, cls } = page(), on = () => false; env.raceGo = () => true; env.wheelMap = (p) => p; cls.clear(); cls.add('g'); g.drive({ kids: g.crew(), views: 1, laps: 2, cars: new Float64Array(sim.CAR_N), paint: [0] });
  const holds = () => g.LOG.filter((x) => x === 'hold').length; g.kidsFrame(0.016); check(!holds(), 'a race without a wheel goes on'); env.wheel = { x: 0, gas: 0, brake: 0, mask: 0, on }; env.wheelPads = () => [1]; g.kidsFrame(0.016); env.wheel = null; g.kidsFrame(0.016); check(!holds(), 'and one whose window lost the focus');
  env.wheelPads = () => []; g.kidsFrame(0.016); g.kidsFrame(0.016); check(holds() === 1 && g.kidsDraw('kidspause').includes('unplugged'), 'an unplugged wheel pauses once and says why'); env.wheel = { x: 0, gas: 0, brake: 0, mask: 0, on }; g.kidsFrame(0.016); check(!g.kidsDraw('kidspause').includes('unplugged'), 'until it is back');
}
{ // the motor of the wheel, offered to a grown-up on the first screen, and the eggs a child has found
  const { g, node, cls } = page(); check(['kids', 'kidspause'].every((scr) => g.kidsDraw(scr).includes('data-a="kids:motor"')), 'the button for the motor is in the picture menus');
  cls.clear(); cls.add('g'); g.drive({ kids: g.crew(), views: 1, laps: 2, cars: new Float64Array(sim.CAR_N), paint: [0] }); const eggs = () => { g.kidsFrame(0.016); return (node('0.me').innerHTML.match(/viewBox="0 0 20 26"/g) || []).length; }, none = eggs(); g.now().kids[0].eggs = 2; check(!none && eggs() === 2, 'every egg shows beside the driver'); g.now().kids[0].eggs = 40; check(eggs() === 12, 'up to twelve');
}
{ // the big car is the marked one
  const { g, env, node } = page(); env.race = null; g.race({ paint: [0], cars: [] }); node('cg').querySelector = () => ({ dataset: { a: 'kids:car:2' } }); g.kidsFrame(0.016); check(g.car() === 2, 'the marked car is shown before it is chosen');
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
