// Easter eggs of Kids mode: where they lie, who gets what, and that they never change the race: node test/eggs.test.mjs
import { kidsLoad, random, drive, CHILDREN } from './kids-drive.mjs';
import * as sim from '../../server/sim.mjs';
const { CAR_N, C_PX, C_PY, C_PZ, C_DEAD, C_FIN, ITEM_N, IT_X, SIM_HZ, PLANETS } = sim;
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const SEEDS = kidsLoad().SEEDS, near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---- where they lie
{
  const wrong = [], counts = []; let same = true;
  PLANETS.forEach((_, planet) => SEEDS.forEach((seed) => {
    const kids = kidsLoad(), tr = sim.trackMake(seed, planet, 1, kids.kidsRoad()), eggs = kids.eggSpots(tr), T = tr.items; counts.push(eggs.length); same &&= JSON.stringify(eggs) === JSON.stringify(kids.eggSpots(tr));
    if (eggs.length < 5) wrong.push(`${planet} ${seed}: only ${eggs.length}`);
    eggs.forEach((e, n) => {
      let t = -1, best = Infinity; for (let i = 0; i < tr.n; i++) { const d = Math.hypot(e.x - tr.px[i], e.y - tr.py[i]) + Math.abs(e.z - tr.pz[i]) * 3; if (d < best) { best = d; t = i; } }
      const side = Math.abs(sim.trackSide(tr, t, e.x, e.y)), say = (why) => wrong.push(`${planet} ${seed} egg ${n}: ${why}`);
      if (side > tr.w[t] * 0.6) say('beside the middle of the road ' + side.toFixed(1)); if (tr.gap[t]) say('over a gap'); if (Math.abs(e.z - tr.pz[t]) > 2) say('not on the road'); if (!Number.isFinite(e.x + e.y + e.z)) say('nowhere');
      for (let a = 0; a < T.length; a += ITEM_N) if (Math.hypot(T[a + IT_X] - e.x, T[a + IT_X + 1] - e.y, T[a + IT_X + 2] - e.z) < 4.5) say('on an item');
      if (eggs.some((o, m) => m > n && near(o, e) < 12 && Math.abs(o.z - e.z) < 3)) say('beside another egg');
    });
  }));
  check(!wrong.length, 'on every circuit the eggs lie on the road, clear of gaps, items and each other', wrong.slice(0, 4).join('; ') || `${Math.min(...counts)} to ${Math.max(...counts)} on a lap`); check(same, 'and at the same places every time');
}
// ---- driving through them
const race = (n = 1, saved = {}) => { const kids = kidsLoad(saved), track = sim.trackMake(SEEDS[0], 0, 1, kids.kidsRoad()), r = sim.raceMake({ track, cars: n + 1, laps: 2, seed: 1, desc: Array.from({ length: n + 1 }, () => ({ type: 0, driver: 0 })), bots: Array.from({ length: n + 1 }, (_, i) => i < n ? 0 : 1), level: 0, money: false }), list = Array.from({ length: n }, (_, i) => kids.kidsChild(i, i, false)); kids.race(r); kids.kidsRace(r, list);
  const put = (car, e, up = 0) => { const o = car * CAR_N; r.cars[o + C_PX] = e.x; r.cars[o + C_PY] = e.y; r.cars[o + C_PZ] = e.z + up; }, away = (car) => put(car, { x: 9e3, y: 9e3, z: 0 }); for (let i = 0; i <= n; i++) away(i); return { kids, r, list, put, away }; };
{
  const { kids, r, list: [k], put, away } = race(), [a, b] = r.eggs; r.tick = 1000;
  kids.eggsStep(); check(!k.eggs, 'no egg far from the car'); put(1, a); kids.eggsStep(); check(!k.eggs && a.back <= r.tick, 'the other cars leave them'); away(1);
  put(0, a, 6); kids.eggsStep(); check(!k.eggs, 'a car on the bridge over it does not take it'); put(0, a); kids.eggsStep(); check(k.eggs === 1 && k.mood === 'wow' && k.chicks === 1, 'a child who drives through one gets the first surprise, a chick'); for (let i = 0; i < 60; i++) { r.tick++; kids.eggsStep(); } check(k.eggs === 1, 'one egg is one surprise');
  away(0); r.tick += SIM_HZ * 11; put(0, a); kids.eggsStep(); check(k.eggs === 2, 'after a while it is back');
  r.cars[C_DEAD] = 1; put(0, b); kids.eggsStep(); r.cars[C_DEAD] = 0; r.cars[C_FIN] = 5; kids.eggsStep(); check(k.eggs === 2, 'not for a wreck, nor after the finish'); r.cars[C_FIN] = -1;
  const seen = new Set(); let colours = 0; for (let i = 0; i < kids.GIFTS.length * 2; i++) { r.tick += SIM_HZ * 11; const was = k.chicks, bow = k.rainbow; kids.eggsStep(); if (k.chicks > was) seen.add('chick'); if (k.rainbow > bow) { seen.add('rainbow'); if (kids.eggPaint(r, 0)?.every((c) => c >= 0 && c <= 1) && !kids.eggPaint(r, 1)) colours++; r.tick += SIM_HZ * 6; if (kids.eggPaint(r, 0)) colours = -9; } }
  check(k.eggs === 2 + kids.GIFTS.length * 2 && k.chicks === 3 && colours === 2, 'the surprises come round, three chicks have room, the rainbow is on the child\'s own car and ends', `${k.eggs} eggs, ${k.chicks} chicks`);
}
{
  const { kids, r, list, put } = race(4); r.tick = 1000; r.eggs.slice(0, 4).forEach((e, i) => put(i, e)); kids.eggsStep(); check(list.every((k) => k.eggs === 1), 'each of four children has their own eggs'); check(!race(1, { eggs: false }).r.eggs, 'the switch leaves them out');
}
// ---- the race does not know them
{
  const run = (eggs) => { const kids = kidsLoad({ eggs }), path = []; const r = drive(kids, { planet: 0, seed: SEEDS[0], child: CHILDREN.weaves(random(3)), limit: 60, each: (q) => { kids.eggsStep(); path.push(q.cars[C_PX], q.cars[C_PY]); } }); return { path: path.join(), eggs: r.race.kids[0].eggs }; }, on = run(true), off = run(false);
  check(on.eggs > 0 && !off.eggs && on.path === off.path, 'with and without eggs every car drives the same way', `${on.eggs} eggs`);
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
