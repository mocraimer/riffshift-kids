// The real race with the help of kids.js between a simulated child and the car, for the kids tests.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as sim from '../../server/sim.mjs';
const { CAR_N, C_FIN, C_DEAD, C_PX, C_PY, C_VX, C_VY, IN_BACK, SIM_HZ, RACE_COUNT } = sim;
const src = readFileSync(new URL('../src/kids.js', import.meta.url), 'utf8');
export function kidsLoad(saved = {}) {
  const store = { kids: JSON.stringify(saved) }, env = { ...sim, Math, keyDown: new Map(), store, now: 1e6 };
  Object.assign(env, { keep: (k, v) => { store[k] = v; }, kept: (k, d) => store[k] ?? d, performance: { now: () => env.now }, keyTable: () => ({ gas: ['ArrowUp'], back: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], brake: ['Space'] }) });
  return Object.assign(runInNewContext(`let race = null, me = 0, demo = false, campOn = false; const trackOffsets = { len: 1, wid: 1 };\n${src}
    ;({ kidsSet, kidsSave, kidsRace, kidsDrive, kidsRival, kidsRate, kidsRoad, kidsLaps, kidsLevel, kidsOn, kidsFeelOf, kidsFeel, kidsTired, SEEDS: KIDS_SEEDS, SLIDERS: KIDS_SLIDERS, arrow: () => kidsArrow, mood: () => kidsMood, says: () => { const v = kidsSays; kidsSays = ''; return v; }, played: (v) => { kidsPlayed = v; }, race: (r) => { race = r; }, camp: (v) => { campOn = v; }, hand: (v) => { kidsHand = v; } })`, env), { env, store });
}
export const random = (s) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Each child returns [steering -1..1, keys] for a step.
export const CHILDREN = {
  'hands off': () => () => [0, 0],
  'weaves': (r) => { let n = 0, v = 0; return () => { if (n-- <= 0) { n = 20 + r() * 60; v = Math.max(-1, Math.min(1, (r() * 2 - 1) * 1.4)); } return [v, 0]; }; },
  'holds left': () => () => [1, 0], 'holds right': () => () => [-1, 0],
  'brakes at times': (r) => { let n = 0, b = 0; return () => { if (n-- <= 0) { b = b ? 0 : 1; n = b ? 30 + r() * 60 : 200 + r() * 300; } return [0, b ? IN_BACK : 0]; }; }
};
// Drives one race. Returns the finish time in seconds or 0, the longest stand in seconds and what else the tests ask about.
export function drive(kids, { planet, seed, type = 0, bots = 3, child, laps = 1, limit = 240, each }) {
  const track = sim.trackMake(seed, planet, 1, kids.kidsRoad()), n = bots + 1, start = Array.from({ length: n }, (_, i) => i);
  const race = sim.raceMake({ track, cars: n, laps, seed, desc: [type, ...sim.rivalCars(planet, bots, seed)].map((t, i) => ({ type: t, driver: i })), bots: start.map((i) => i ? 1 : 0), grid: start.map((i) => i ? i - 1 : bots), level: kids.kidsLevel(1), money: false });
  kids.race(race); kids.kidsRace(race);
  const C = race.cars, keys = new Uint8Array(n), steer = new Int8Array(n), level = new Uint8Array(n).fill(255), out = [0, 0, 255], bot = [0, 0], seen = { arrow: 0, steps: 0, edge: 0, falls: 0 };
  const fall = race.onFall; race.onFall = (i) => { fall?.(i); if (!i) seen.falls++; };
  let stand = 0, longest = 0;
  while (C[C_FIN] < 0 && race.tick < limit * SIM_HZ) {
    const [s, b] = child(race); out[0] = b; out[1] = Math.round(s * 127); out[2] = 255;
    kids.kidsDrive(out); keys[0] = out[0]; steer[0] = out[1]; level[0] = out[2];
    for (let i = 1; i < n; i++) { sim.botKeys(race, i, bot); kids.kidsRival(bot); keys[i] = bot[0]; steer[i] = bot[1]; }
    sim.raceStep(race, keys, steer, level); each?.(race, keys, steer, b);
    if (race.tick > RACE_COUNT) { seen.steps++; if (kids.arrow()) seen.arrow++; stand = b || Math.hypot(C[C_VX], C[C_VY]) > 1 ? 0 : stand + 1; longest = Math.max(longest, stand); }
  }
  return { time: C[C_FIN] < 0 ? 0 : (C[C_FIN] - RACE_COUNT) / SIM_HZ, stand: longest / SIM_HZ, arrow: seen.arrow / Math.max(1, seen.steps), falls: seen.falls, race };
}
