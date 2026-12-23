// The real race with the help of kids.js between a simulated child and the car, for the kids tests.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
const { CAR_N, C_FIN, C_DEAD, C_PX, C_PY, C_VX, C_VY, IN_BACK, SIM_HZ, RACE_COUNT } = sim;
const src = ['kids.js', 'eggs.js', 'seats.js'].map((f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
export function kidsLoad(saved = {}) {
  const store = { kids: JSON.stringify({ start: 5, ...saved }) }, env = { ...sim, Math, KEY_ONCE: {}, keyDown: new Map(), store, now: 1e6 };
  Object.assign(env, { keep: (k, v) => { store[k] = v; }, kept: (k, d) => store[k] ?? d, performance: { now: () => env.now }, TAU: Math.PI * 2, buddyPlay() {}, kidsPanes: [], kidsStill: () => true, keyTable: () => ({ gas: ['ArrowUp'], back: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], brake: ['Space'] }) });
  return Object.assign(runInNewContext(`let race = null, me = 0, demo = false, campOn = false; const trackOffsets = { len: 1, wid: 1 };\n${src}
    const kid = kidsChild(0, 0, false);
    ;({ kidsSet, kidsSave, kidsRace, kidsDrive, kidsRival, kidsRate, kidsRoad, kidsLaps, kidsLevel, kidsOn, kidsFeelOf, kidsTired, kidsBite, kidsChild, seatSpot, kidsFeel: (...v) => kidsFeel(kid, ...v), SEEDS: KIDS_SEEDS, SLIDERS: KIDS_SLIDERS, arrow: () => race.kids ? race.kids[0].arrow : 0, mood: () => kid.mood, says: () => { const v = kid.says; kid.says = ''; return v; }, played: (v) => { kidsPlayed = v; }, race: (r) => { race = r; }, camp: (v) => { campOn = v; }, hand: (v) => { race.kids[0].hand = v; }, eggSpots, eggsStep, eggPaint, GIFTS: EGG_GIFTS })`, env), { env, store });
}
export const random = (s) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Where a hand holds the wheel for this steering of the car, -1..1: at speed a turn of the wheel steers less.
const start = kidsLoad();
export const hand = (race, i, steer) => { const o = i * CAR_N; return Math.max(-1, Math.min(1, steer / start.kidsBite(Math.hypot(race.cars[o + C_VX], race.cars[o + C_VY])))); };
// A child who grabs the wheel: all the way to one side, a third of a second late. One who wanders: about the right way, with a drift of its own.
const late = (f) => { const seen = []; let turn = 0; return (race, i) => { const o = [0, 0]; sim.pilotKeys(race, i, o, false); seen.push(o[1] / 127); turn += Math.max(-0.09, Math.min(0.09, f(seen.length > SIM_HZ * 0.3 ? seen.shift() : 0) - turn)); return [turn, 0]; }; };
export const grabs = () => late((v) => Math.abs(v) < 0.22 ? 0 : Math.sign(v));
export const wanders = (r) => { let n = 0, off = 0; return late((v) => { if (n-- <= 0) { n = SIM_HZ * (0.7 + r() * 1.3); off = (r() - 0.5) * 1.4; } return Math.max(-1, Math.min(1, v * 1.5 + off)); }); };
// Each child returns [place of the wheel, stick or key -1..1, keys] for a step.
export const CHILDREN = {
  'hands off': () => () => [0, 0],
  'weaves': (r) => { let n = 0, v = 0; return () => { if (n-- <= 0) { n = 20 + r() * 60; v = Math.max(-1, Math.min(1, (r() * 2 - 1) * 1.4)); } return [v, 0]; }; },
  'holds left': () => () => [1, 0], 'holds right': () => () => [-1, 0],
  'brakes at times': (r) => { let n = 0, b = 0; return () => { if (n-- <= 0) { b = b ? 0 : 1; n = b ? 30 + r() * 60 : 200 + r() * 300; } return [0, b ? IN_BACK : 0]; }; }
};
// A child who looks at the road: steers the right way, a quarter of a second late and not always enough.
export const careful = (r) => { const seen = []; let n = 0, much = 1; return (race, i) => { const o = [0, 0]; sim.pilotKeys(race, i, o, false); seen.push(o[1] / 127); if (n-- <= 0) { n = SIM_HZ * (0.6 + r() * 1.4); much = 0.3 + r() * 0.4; } return [hand(race, i, (seen.length > SIM_HZ / 4 ? seen.shift() : 0) * much), 0]; }; };
// Drives one race of one child or, with a list, of several. Returns the finish time of the first child in seconds or 0, the longest stand in seconds, what else the tests ask about, and the times and stands of all.
export function drive(kids, { planet, seed, type = 0, bots = 3, child, laps = 1, limit = 240, each }) {
  const all = [child].flat(), m = all.length;
  const track = sim.trackMake(seed, planet, 1, kids.kidsRoad()), n = bots + m, start = Array.from({ length: n }, (_, i) => i);
  const race = sim.raceMake({ track, cars: n, laps, seed, desc: [...all.map(() => type), ...sim.rivalCars(planet, bots, seed)].map((t, i) => ({ type: t, driver: i })), bots: start.map((i) => i < m ? 0 : 1), grid: start.map((i) => i < m ? kids.seatSpot(bots, i, m) : i - m), level: kids.kidsLevel(1), money: false });
  kids.race(race); kids.kidsRace(race, all.map((_, i) => kids.kidsChild(i, i, i > 0)));
  const C = race.cars, keys = new Uint8Array(n), steer = new Int8Array(n), level = new Uint8Array(n).fill(255), stands = all.map(() => [0, 0]), bot = [0, 0], own = [], seen = { arrow: 0, steps: 0, edge: 0, falls: 0 };
  const fall = race.onFall; race.onFall = (i) => { fall?.(i); if (!i) seen.falls++; };
  while (all.some((_, i) => C[i * CAR_N + C_FIN] < 0) && race.tick < limit * SIM_HZ) {
    const did = all.map((c, i) => { const [s, b] = c(race, i), o = i * CAR_N, out = [b, Math.round(s * kids.kidsBite(Math.hypot(C[o + C_VX], C[o + C_VY])) * 127), 255]; own[i] = out[1]; kids.kidsDrive(i, out); [keys[i], steer[i], level[i]] = out; return b; });
    for (let i = m; i < n; i++) { sim.botKeys(race, i, bot); kids.kidsRival(bot); keys[i] = bot[0]; steer[i] = bot[1]; }
    sim.raceStep(race, keys, steer, level); each?.(race, keys, steer, did[0], own[0]);
    if (race.tick <= RACE_COUNT) continue;
    seen.steps++; if (kids.arrow()) seen.arrow++;
    stands.forEach((v, i) => { const o = i * CAR_N; v[0] = C[o + C_FIN] >= 0 || did[i] || Math.hypot(C[o + C_VX], C[o + C_VY]) > 1 ? 0 : v[0] + 1; v[1] = Math.max(v[1], v[0]); });
  }
  const times = all.map((_, i) => C[i * CAR_N + C_FIN] < 0 ? 0 : (C[i * CAR_N + C_FIN] - RACE_COUNT) / SIM_HZ), stood = stands.map((v) => v[1] / SIM_HZ);
  return { time: times[0], stand: stood[0], times, stood, arrow: seen.arrow / Math.max(1, seen.steps), falls: seen.falls, race };
}
