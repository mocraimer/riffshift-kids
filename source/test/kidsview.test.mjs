// Kids mode: the camera passes under a bridge with the car, not through it: node test/kidsview.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { kidsLoad } from './kids-drive.mjs';
import * as sim from '../../server/sim.mjs';
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return s.slice(i, j); };
const { C_PX, C_PY, C_PZ, C_FIN, SIM_HZ, RACE_COUNT } = sim;
function view(on, mode) {
  const quality = src('quality.js'), main = src('main.js');
  return runInNewContext(`let race = null, track = null, me = 0, demo = false; const optCam = ${mode}, kidsRacing = () => ${on}, camSee = () => -1;\n${cut(quality, 'const CAM_DEFAULT', ', CAM_LIMITS').replace('const CAM_DEFAULT', 'const camSet')};
    ${cut(main, 'const cam = {', 'const carLift')}\nlet finT = 0, finShot = -1, finCar = 0; const FIN_FLY = 2.5, FIN_CUT = 4.5;\n${cut(main, 'const CAM_TILT', '// step events')}
    ;({ cam, frame: camFrame, set: (r) => { race = r; track = r.track; camSnap = true; } })`, { ...sim, Math, TAU: Math.PI * 2, Float32Array });
}
const DECK = 4.2; // m from the upper road to the lowest edge of a bridge
// One lap by the game's own driver. high: how close the line from the camera to the car comes to the road of a bridge over it, m; over it is positive. up: the camera's mean height over the car
function lap(planet, seed, on, mode) {
  const track = sim.trackMake(seed, planet, 1, kidsLoad().kidsRoad()), over = track.cross.filter((c) => c.kind === 1); if (!over.length) return null;
  const race = sim.raceMake({ track, cars: 1, laps: 1, seed, desc: [{ type: 0, driver: 0 }], bots: [1], grid: [0], level: 0, money: false }), C = race.cars, key = new Uint8Array(1), steer = new Int8Array(1), full = new Uint8Array([255]), v = view(on, mode), out = [0, 0];
  let high = -Infinity, up = 0, n = 0; v.set(race);
  while (C[C_FIN] < 0 && race.tick < SIM_HZ * 200) {
    sim.pilotKeys(race, 0, out, false); [key[0], steer[0]] = out; sim.raceStep(race, key, steer, full); v.frame(1 / SIM_HZ, C, 0); if (race.tick < RACE_COUNT) continue;
    const { ex, ey, ez } = v.cam, [x, y, z] = [C[C_PX], C[C_PY], C[C_PZ] + 0.7]; up += ez - z; n++;
    for (const c of over) for (let k = -4; k <= 4; k++) { const i = (c.up + k + track.n) % track.n; if (track.pz[i] < z + 2 || Math.hypot(track.px[i] - x, track.py[i] - y) > 25) continue;
      for (let q = 0; q <= 20; q++) { const f = q / 20, dx = ex + (x - ex) * f - track.px[i], dy = ey + (y - ey) * f - track.py[i]; if (Math.abs(dx * track.dx[i] + dy * track.dy[i]) < track.dl[i] && Math.abs(dy * track.dx[i] - dx * track.dy[i]) < track.w[i]) high = Math.max(high, ez + (z - ez) * f - track.pz[i]); } }
  }
  return { high, up: up / n, done: C[C_FIN] >= 0 };
}
const jobs = sim.PLANETS.flatMap((_, planet) => kidsLoad().SEEDS.map((seed) => [planet, seed])), rows = [1, 2].map((mode) => jobs.map(([p, s]) => lap(p, s, true, mode)).filter(Boolean)), plain = lap(0, kidsLoad().SEEDS[0], false, 2) || jobs.map(([p, s]) => lap(p, s, false, 2)).find(Boolean), worst = (l) => Math.max(...l.map((r) => r.high));
check(rows[1].length > 5 && rows.flat().every((r) => r.done), 'laps on every circuit with a bridge', `${rows[1].length} circuits`);
check(worst(rows[0]) < -DECK && worst(rows[1]) < -DECK, 'both cameras behind the car see it below every bridge', rows.map((l) => worst(l).toFixed(1)).join(' and ') + ' m under the upper road');
check(plain.high > -DECK, 'the original camera flies through it, as before', plain.high.toFixed(1) + ' m'); check(rows[1][0].up > plain.up * 0.9, 'elsewhere it keeps its height', `${rows[1][0].up.toFixed(1)} of ${plain.up.toFixed(1)} m`);
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
