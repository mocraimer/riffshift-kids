// Kids mode: the help, its switches, the grown-up at the keyboard, the arrow, the driver's moods and the break: node test/kids.test.mjs
import { kidsLoad, random, drive, CHILDREN } from './kids-drive.mjs';
import * as sim from '../../server/sim.mjs';
const { CAR_N, C_TILE, C_HINT, C_PX, C_PY, C_VX, C_VY, C_LIFE, C_DEAD, IN_ACCEL: GAS, IN_BACK: BACK, IN_BRAKE: BRAKE, IN_FIRE: FIRE, IN_MINE: MINE, IN_BOOST: BOOST, IN_RESET: RESET } = sim;
let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); if (!ok) bad++; };
const SEEDS = kidsLoad().SEEDS, run = (saved, child, more = {}) => drive(kidsLoad(saved), { planet: 0, seed: SEEDS[0], child: CHILDREN[child]?.(random(5)) ?? child, limit: 60, ...more });

const side = (r) => { const C = r.cars, t = Math.max(0, C[C_TILE] < 0 ? C[C_HINT] : C[C_TILE]); return sim.trackSide(r.track, t, C[C_PX], C[C_PY]); }, width = (r) => r.track.w[Math.max(0, r.cars[C_TILE] < 0 ? r.cars[C_HINT] : r.cars[C_TILE])];

// ---- the slider
{
  const alone = { rescue: false, items: false }, calm = { bots: 0, limit: 25 };
  let same = 0, steps = 0; run({ ...alone, help: 0, gas: false }, () => [Math.sin(steps / 40), GAS], { ...calm, each: (r, k, s) => { if (s[0] === Math.round(Math.sin(steps / 40) * 127)) same++; steps++; } });
  check(same === steps, 'help 0: the steering passes unchanged', `${same}/${steps}`);
  const line = (child) => { const v = []; run({ ...alone, help: 10 }, child, { ...calm, each: (r, k, s) => { if (r.tick > sim.RACE_COUNT) v.push(s[0]); } }); return v.join(); };
  check(line('holds left') === line('holds right') && line('weaves') === line('hands off'), 'help 10: the car drives by itself whatever the child does');
  const mean = (help, child) => { let v = 0, n = 0, edge = 0; run({ help }, child, { ...calm, limit: 40, each: (r) => { if (r.tick < 600) return; v += side(r); n++; if (Math.abs(side(r)) > width(r) * 0.6) edge++; } }); return [v / n, edge / n]; };
  for (const help of [5, 7]) { const d = Math.abs(mean(help, 'holds left')[0] - mean(help, 'holds right')[0]); check(d >= 1, `help ${help}: holding left or right takes the car to another place on the road`, d.toFixed(1) + ' m'); }
  const edge = [3, 5, 7, 10].map((help) => (mean(help, 'weaves')[1] + mean(help, 'holds left')[1]) / 2); check(edge.every((v, i) => !i || v <= edge[i - 1] + 0.005) && edge[0] > edge[1] && edge[1] > edge[2], 'more help keeps the car nearer the road', edge.map((v) => v.toFixed(3)).join(' '));
}
// ---- the switches
{
  const keysOf = (saved, child, more = {}) => { let all = 0, few = 255; const r = run(saved, child, { limit: 45, ...more, each: (race, k) => { if (race.tick > sim.RACE_COUNT) { all |= k[0]; few &= k[0]; } } }); return { all, few, ...r }; };
  check(keysOf({}, 'hands off').all & GAS && !(keysOf({ gas: false, rescue: false }, 'hands off').all & (GAS | BACK)), 'auto gas drives, without it the child gives the gas');
  let still0 = 0; const still = run({ gas: false }, 'hands off', { bots: 0, each: (r, k) => { if (k[0] & RESET) still0++; } }); check(!still0 && still.time === 0, 'a child who stands still on purpose is left alone');
  let speed = 9; run({}, (r) => [0, r.tick > 700 ? BACK : 0], { bots: 0, limit: 14, each: (r) => { speed = Math.hypot(r.cars[C_VX], r.cars[C_VY]); } }); check(speed < 1, 'the brake stops the car against the auto gas', speed.toFixed(2) + ' m/s');
  const items = keysOf({}, 'hands off').all, none = keysOf({ items: false }, 'hands off').all; check(items & BOOST && items & (FIRE | MINE) && !(none & (BOOST | FIRE | MINE)), 'boost and shots by themselves, or not');
  const own = keysOf({ items: false }, () => [0, FIRE | MINE | BOOST]).all; check((own & (FIRE | MINE | BOOST)) === (FIRE | MINE | BOOST), 'the child\'s own shots and boost pass when the automatic ones are off');
  const armed = (friends) => { let shots = 0, low = Infinity, dead = 0; for (const planet of [0, 5]) run({ friends }, 'weaves', { planet, bots: 5, limit: 60, each: (r, k) => { for (let i = 1; i < r.n; i++) { if (k[i] & (FIRE | MINE)) shots++; low = Math.min(low, r.cars[i * CAR_N + C_LIFE]); if (r.cars[i * CAR_N + C_DEAD] > 0) dead++; } } }); return { shots, low, dead }; };
  const kind = armed(true), wild = armed(false); check(!kind.shots && !kind.dead && kind.low > 1e8 && wild.shots > 0, 'friendly weapons: no rival shoots, no car is wrecked', `${kind.shots} / ${wild.shots} shots`);
  const wall = (rescue) => { let resets = 0; const r = run({ rescue, help: 0 }, () => [1, 0], { bots: 0, limit: 40, each: (_, k) => { if (k[0] & RESET) resets++; } }); return resets; }; check(wall(true) > 0 && wall(false) === 0, 'a stuck car is put back on the road, unless switched off');
{ // the grown-up steers into a wall until the rescue, then the child holds left
    const kids = kidsLoad({ help: 1 }); let after = 0, own = 0, till = 0; kids.env.keyDown.set('ArrowLeft', 1);
    drive(kids, { planet: 0, seed: SEEDS[0], bots: 0, limit: 40, child: () => { kids.hand(true); return [1, 0]; }, each: (r, k, s) => { if (!till && k[0] & RESET) { till = r.tick + 4 * sim.SIM_HZ; kids.env.keyDown.clear(); } else if (r.tick < till && r.cars[C_DEAD] <= 0) { after++; if (s[0] > 50) own++; } } }); // help 1 alone leaves the child more than half
    check(after > 60 && own / after < 0.3, 'full steering help for a few seconds after a rescue', `${own}/${after}`);
  }
}
// ---- the grown-up at the keyboard
{
  const steer = (hand, key) => { const kids = kidsLoad({ help: 7 }); let v = 0, n = 0, k0 = 0; drive(kids, { planet: 0, seed: SEEDS[0], bots: 0, limit: 14, child: (r) => { kids.hand(hand); if (r.tick === 600) kids.env.keyDown.set(key, 1); return [key === 'ArrowLeft' && r.tick >= 600 ? 1 : 0, key === 'ArrowDown' && r.tick >= 600 ? BACK : 0]; }, each: (r, k, s) => { if (r.tick > 610) { v += s[0]; n++; k0 |= k[0]; } } }); return [v / n, k0]; };
  check(steer(true, 'ArrowLeft')[0] === 127, 'the child has the wheel: a held arrow key steers without the help against it'); check(steer(false, 'ArrowLeft')[0] < 127, 'only a keyboard: the arrows are the child\'s and get help');
  check(steer(true, 'ArrowDown')[1] & BACK && !(steer(true, 'ArrowDown')[1] & GAS), 'the grown-up\'s Down key brakes and goes back');
}
// ---- the arrow
{
  let shown = 0, wrong = 0, early = 0, since = 0; const kids = kidsLoad({ help: 5 }), good = run({ help: 5 }, (r) => { const o = [0, 0]; sim.pilotKeys(r, 0, o, false); return [o[1] / 127, 0]; }, { bots: 0 });
  drive(kids, { planet: 0, seed: SEEDS[0], bots: 0, limit: 40, child: () => [1, 0], each: (r) => { const o = [0, 0]; sim.pilotKeys(r, 0, o, false); if (kids.arrow()) { shown++; if (kids.arrow() > 0) wrong++; if (since < 0.5) early++; } since = o[1] < -57 ? Math.min(1.2, since + sim.SIM_DT) : Math.max(0, since - 4 * sim.SIM_DT); } });
  check(shown > 0 && !wrong && !early, 'the arrow points the other way after half a second of wrong steering', `${shown} steps`); check(good.arrow === 0, 'and stays away from a child who steers right'); check(run({ help: 5, arrow: false }, () => [1, 0], { bots: 0 }).arrow === 0, 'or when switched off');
}
// ---- only here, never online, in the campaign or with the mode off
{
  const raw = (saved, set) => { const kids = kidsLoad(saved), track = sim.trackMake(SEEDS[0], 0, 1), race = sim.raceMake({ track, cars: 2, laps: 1, seed: 1, desc: [{ type: 0, driver: 0 }, { type: 0, driver: 1 }], bots: [0, 1], grid: [1, 0], level: 1, money: false }); race.tick = sim.RACE_COUNT + 9; kids.race(race); set(kids, race); kids.kidsRace(race, [kids.kidsChild(0, 0, false)]); const out = kids.kidsDrive(0, [GAS, 55, 200]), rival = kids.kidsRival([FIRE | MINE | GAS, 3]); return out.join() === `${GAS},55,200` && rival[0] === (FIRE | MINE | GAS) && !race.auto[0] && !race.kids && kids.kidsRate() === 1 && kids.kidsLevel(2) === 2 && kids.kidsLaps(4) === 4; };
  check(raw({ on: false }, () => {}), 'mode off: nothing changes'); check(raw({}, (k, r) => { r.names = ['a', 'b']; }), 'an online race: nothing changes'); check(raw({}, (k) => k.camp(true)), 'the campaign: nothing changes');
  check(!raw({}, () => {}), 'a single race: the help acts');
  const flip = (from) => { const k = kidsLoad({ on: from }); let said = 0; drive(k, { planet: 0, seed: SEEDS[0], limit: 9, child: (r) => { if (r.tick === 200) k.kidsSave('on', !from); return [0, 0]; }, each: (r, keys) => { if (r.tick > 210 && keys[0] & GAS) said++; } }); return said > 0; };
  check(flip(true) && !flip(false), 'a race keeps the mode it started with when the switch is moved');
}
// ---- saved settings
{
  const { kidsSet: s } = kidsLoad({ help: 99, speed: 'fast', laps: 0, gas: 'no', on: false }); check(s.help === 10 && s.speed === 85 && s.laps === 1 && s.gas === true && s.on === false, 'broken saved values become allowed ones');
  const k = kidsLoad(); k.kidsSave('help', 3); check(kidsLoad(JSON.parse(k.store.kids)).kidsSet.help === 3, 'a change is kept');
  const helps = (saved) => { const x = kidsLoad(saved).kidsSet; return [x.help, x.help2, x.help3, x.help4, x.laps].join(); }; check(helps({}) === '5,5,5,5,2' && helps({ start: undefined, help: 7, help2: 9, laps: 4 }) === '5,5,5,5,4', 'every player starts at 5, also after a version that started higher');
}
// ---- several children in one race
{
  const kids = kidsLoad({ help: 0, help2: 10, help3: 10, rescue: false, items: false }), own = [0, 0, 0]; let steps = 0, shown = false;
  const r = drive(kids, { planet: 0, seed: SEEDS[0], bots: 2, limit: 30, child: [() => [1, 0], () => [1, 0], () => [-1, 0]], each: (race, k, s) => { if (race.tick < sim.RACE_COUNT + 60) return; steps++; own.forEach((_, i) => { if (Math.abs(s[i]) === 127) own[i]++; }); shown ||= race.kids[1].arrow || race.kids[2].arrow; } });
  check(own[0] === steps && own[1] < steps / 4 && own[2] < steps / 4, 'each child has its own help level', own.join() + ' of ' + steps); check(r.race.kids.length === 3 && !r.race.bot[2] && r.race.bot[3] && !shown, 'and the rivals come after the children');
  let cared = ''; drive(kidsLoad(), { planet: 0, seed: SEEDS[0], bots: 0, limit: 8, child: [() => [0, 0], () => [0, 0]], each: (race) => { if (race.tick === sim.RACE_COUNT + 20) { race.onFall(1); cared = race.kids.map((k) => k.care > 0 ? k.mood : '-').join(); } } });
  check(cared === '-,oops', 'a fall is the one of the child who fell', cared); const spots = (n, rivals) => Array.from({ length: n }, (_, i) => kids.seatSpot(rivals, i, n)).join(); check(spots(1, 3) === '3' && spots(2, 3) === '4,5' && spots(4, 3) === '4,5,8,9' && spots(3, 2) === '2,3,6', 'players start in pairs behind the rivals');
}
// ---- moods and the break
{
  const k = kidsLoad(), { kidsFeelOf: of, kidsFeel: feel } = k, says = () => { const v = k.says(); return v; };
  check(of(sim.EV_BONUS, 0) === 'wow' && of(sim.EV_NITRO, 0) === 'wow' && of(sim.EV_KNOCK, 9) === 'oops' && of(sim.EV_KNOCK, 2) === '' && of(sim.EV_FINISH, 0) === 'yay' && of(sim.EV_SHOT ?? -1, 0) === '', 'a gift, a boost, a hard bump and the finish each have their mood');
  feel('wow', 10000); const first = says(); feel('oops', 10500); const second = says(); feel('wow', 14000); const third = says(); feel('yay', 14100); check(first === 'wow' && second === '' && third === 'wow' && says() === 'yay', 'one sound in three seconds, the finish always'); check(k.mood() === 'yay', 'and the cheering face stays');
  const t = kidsLoad({ rest: 10 }); t.played(599); const no = t.kidsTired(); t.played(600); check(!no && t.kidsTired(), 'the break comes after its minutes'); const never = kidsLoad(); never.played(1e6); check(!never.kidsTired(), 'and never when it is off');
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
