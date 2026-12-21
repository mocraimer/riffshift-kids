// The children's screens without a browser: faces, picture steps, the way for grown-ups, the break and the party: node test/kidsui.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
function page(store = {}) {
  const log = [], boxes = {}, cls = new Set(['k']), node = (id) => boxes[id] ??= { id, innerHTML: '', style: {}, dataset: {}, className: '', children: Array.from({ length: 8 }, (_, i) => ({ onclick: () => log.push('paint ' + i) })), addEventListener() {}, querySelector: () => null, querySelectorAll: () => [node(id + '1'), node(id + '2')], getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) };
  node('kp').querySelector = () => node('canvas'); node('fa').onclick = () => log.push('again'); node('fm').onclick = () => log.push('pictures');
  const env = { ...sim, Math, TAU: Math.PI * 2, console, performance: { now: () => 1e6 }, keep: (k, v) => { store[k] = String(v); }, kept: (k, d) => store[k] ?? d, keyTable: () => ({}), keyDown: new Map(), innerWidth: 100, innerHeight: 50, setTimeout() {}, matchMedia: () => ({ matches: false }),
    $: node, body: { classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c) } }, document: { documentElement: { classList: { contains: () => false, toggle() {} } } }, KEY_ONCE: {}, PAINTS: Array(8).fill(''), cPaint: (k) => '#00000' + k, planetIcon: (k) => `<i>planet ${k}</i>`, cCar: () => '<i>car</i>', campTh: {}, CAR_COL: {}, raceCars: (p) => sim.CAR_ORDER.filter((t) => sim.carOn(t, p)),
    wheelPads: () => [], wheelMap: () => null, wheelIsG29: () => false, wheelMaps: {}, wheelSet: { range: 10, soft: 3, pull: 0 }, wheelNote: '', wheelHid: null, wheelAsk: null, wheel: null, pad: null, WHEEL_RANGE: [4, 100], WHEEL_SOFT: [0, 10], WHEEL_PULL: [0, 10], WHEEL_ASK: [], WHEEL_HAT: 9, wheelPullFrame() {}, wheelAskStop() {}, wheelAskFrame: () => false, cBtn: (a, t) => `<button data-a="${a}">${t}</button>`,
    optSound: false, navMark() {}, heldMark() {}, setShow() {}, campThumbs() {}, carFit() {}, raceNew: async (seed) => { log.push('new ' + seed); }, raceStart: async () => { log.push('start'); }, tkey: () => '', tracks: new Map(), track: {}, paused: false };
  const g = runInNewContext(`let race = null, me = 0, demo = true, campOn = false, held = false, raceStarting = false, campScr = 'kids', optTab = 'game', optFrom = '', optPlanet = 0, optCar = 0, optPaint = 0, optSeed = 77, raceSeed = 0, navName = '', navQuiet = 0, navOn = false, orbOff = 0; const trackOffsets = {}, LOG = [];
    const campShow = (s) => { campScr = s; LOG.push(s); }, campDraw = () => {}, raceHold = () => { held = true; }, campAct = (a) => LOG.push(a);\n${src('kids.js')}\n${src('buddies.js')}\n${src('kidsui.js')}
    ;({ BUDDIES, buddyFace, kidsSet, kidsDraw, kidsAct, kidsHome, kidsParty, KIDS_ROWS, KIDS_SEEDS, KEY_ONCE, LOG, step: () => kidsStep, scr: () => campScr, open: (v) => { campScr = v; }, camp: (v) => { campOn = v; }, held: (v) => { held = v; }, race: (r) => { race = r; }, played: (v) => { kidsPlayed = v; }, back: kidsBack })`, env);
  return { g, log, store, node };
}
{
  const { g } = page(), faces = g.BUDDIES.flatMap((_, k) => ['happy', 'wow', 'oops', 'yay', 'sleep'].map((m) => g.buddyFace(k, m)));
  check(faces.every((f) => !/undefined|NaN/.test(f)) && new Set(faces).size === 30, 'six drivers with five different faces each');
}
{
  const { g, log, store } = page(), html = () => g.kidsDraw('kids'), cards = () => (html().match(/class="kid /g) || []).length, seen = [];
  for (const [what, v] of [['buddy', 4], ['place', 3], ['car', 1]]) { seen.push(cards()); await g.kidsAct(what, String(v)); } seen.push(cards()); await g.kidsAct('colour', '2');
  check(seen.join() === '6,6,6,8', 'four rows of pictures: driver, place, car, colour', seen.join()); check(log.at(-1) === 'start' && log.at(-2) === 'paint 2', 'the colour starts the race');
  check(JSON.parse(store.kids).buddy === 4 && store.scrapPlanet === '3' && store.scrapCar === '1', 'each choice is kept'); check(g.KIDS_SEEDS.includes(+log.find((x) => x.startsWith('new')).slice(4)), 'the circuit is one of the tested ones');
  check(page(store).g.kidsDraw('kids').includes('data-a="kids:buddy:4" aria-label="Princess"') && /class="kid a" data-a="kids:buddy:4"/.test(page(store).g.kidsDraw('kids')), 'and marked the next time');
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
  const { g, log, node } = page(); g.kidsParty(); const html = node('kp').innerHTML; check(html.includes('bud yay') && html.includes('You did it!') && !/place|last|\dth|1st|2nd|3rd|lost/i.test(html.replace(/<path[^>]*>/g, '')), 'the party cheers and names no place'); node('kp1').onclick(); node('kp2').onclick(); check(log.join() === 'again,pictures', 'its pictures race again or go to the pictures');
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
