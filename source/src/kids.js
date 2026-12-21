// Kids mode: how much the game helps in a single race. The screens are in kidsui.js.
// name: [start value, lowest, highest]
const KIDS_SLIDERS = { help: [7, 0, 10], speed: [85, 50, 100], laps: [2, 1, 5], rivals: [3, 0, 5], rest: [0, 0, 60] };
const KIDS_SWITCHES = { on: true, gas: true, items: true, friends: true, rescue: true, roads: true, arrow: true };
const KIDS_ROAD = { len: -4, wid: 6 }; // short laps, wide roads
const KIDS_SEEDS = [1007, 2007, 3007]; // circuits of every planet, all of them driven in test/kids-races.test.mjs
const KIDS_CARE = 4; // full steering help after a rescue, s
function kidsLoad() {
  let v = {}; try { v = JSON.parse(kept('kids', '{}')) || {}; } catch {}
  const set = {}, chosen = { buddy: 0, seed: 0 };
  for (const k in KIDS_SWITCHES) set[k] = typeof v[k] === 'boolean' ? v[k] : KIDS_SWITCHES[k];
  for (const k in KIDS_SLIDERS) { const [d, lo, hi] = KIDS_SLIDERS[k]; set[k] = Number.isInteger(v[k]) ? clamp(v[k], lo, hi) : d; }
  for (const k in chosen) set[k] = Number.isInteger(v[k]) && v[k] >= 0 ? v[k] : chosen[k];
  return set;
}
const kidsSet = kidsLoad();
function kidsSave(k, v) { kidsSet[k] = v; keep('kids', JSON.stringify(kidsSet)); }
// Help belongs to single races on this computer: never online, never in the campaign.
const kidsOn = () => kidsSet.on && !campOn && !(race && race.names);
const kidsRacing = () => !!race && !!race.kids && !demo; // a race keeps the mode it started with
const kidsRoad = () => kidsOn() && kidsSet.roads ? KIDS_ROAD : trackOffsets;
const kidsSeed = () => KIDS_SEEDS[kidsSet.seed % KIDS_SEEDS.length];
const kidsLaps = (n) => kidsOn() ? kidsSet.laps : n;
const kidsRivals = (n, menu) => kidsOn() ? (menu ? 0 : kidsSet.rivals) : n; // the child's car stands alone in the menu
const kidsLevel = (n) => kidsOn() ? 0 : n; // rivals at the easiest level
const kidsRate = () => kidsRacing() ? kidsSet.speed / 100 : 1;

const kidsPilot = [0, 0], kidsGun = [0, 0];
let kidsCare = 0, kidsStuck = 0, kidsFar = 0, kidsIdle = 0, kidsLost = 0, kidsArrow = 0; // seconds, except kidsFar (laps) and kidsArrow (1 left, -1 right)
let kidsHand = false, kidsHandAt = -1e9; // kidsHand: a wheel or pad drives this race, so the arrow keys are the grown-up's
function kidsRace(r) {
  kidsCare = kidsStuck = kidsIdle = kidsLost = kidsArrow = 0; kidsFar = -1e9;
  kidsHand = performance.now() - kidsHandAt < 5000; // started by the wheel or pad
  if (!kidsOn()) return;
  r.kids = true;
  r.onFall = (i) => { if (i === me) { kidsCare = KIDS_CARE; kidsFeel('oops', performance.now()); } };
  if (kidsSet.friends) for (let i = 0; i < r.n; i++) r.life[i] = r.cars[i * CAR_N + C_LIFE] = 1e9; // more than any race can take
  if (kidsSet.friends) r.desc[me].clutchImmunity = 1;
}
// Which controls a grown-up holds on the keyboard while the child has the wheel or pad.
function kidsGrown() {
  if (!kidsHand) return { steer: false, gas: false, back: false };
  const T = keyTable(), on = (a) => T[a].some((c) => keyDown.has(c));
  return { steer: on('left') || on('right'), gas: on('gas'), back: on('back') || on('brake') };
}
const kidsEase = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 0 in the middle of the road, 1 at its edge or across it
function kidsDanger() {
  const C = race.cars, o = me * CAR_N, tr = race.track, t = max(0, C[o + C_TILE] < 0 ? C[o + C_HINT] : C[o + C_TILE]);
  const fx = 1 - 2 * (C[o + C_QY] ** 2 + C[o + C_QZ] ** 2), fy = 2 * (C[o + C_QX] * C[o + C_QY] + C[o + C_QW] * C[o + C_QZ]);
  const side = abs(trackSide(tr, t, C[o + C_PX], C[o + C_PY])) / tr.w[t], turn = abs(atan2(fx * tr.dy[t] - fy * tr.dx[t], fx * tr.dx[t] + fy * tr.dy[t]));
  return max(kidsEase(0.45, 0.8, side), kidsEase(0.25, 0.7, turn));
}
// One step of help. out: what the child does, as inputKeys wrote it, and then what the car gets.
function kidsDrive(out) {
  const C = race.cars, o = me * CAR_N; kidsArrow = 0;
  if (!kidsRacing() || !raceGo(race) || C[o + C_FIN] >= 0 || C[o + C_DEAD] > 0) return out;
  const grown = kidsGrown(), child = out[1] / 127, level = kidsSet.help / 10, speed = hypot(C[o + C_VX], C[o + C_VY], C[o + C_VZ]);
  race.auto[me] = 1; pilotKeys(race, me, kidsPilot, false); // the pace of the easiest level, and a rescue is allowed
  const t = C[o + C_TILE], jumps = t >= 0 && race.track.back[t] !== t && speed > 8; // on the run-up of a jump a brake means a fall
  const want = kidsPilot[1] / 127, stop = jumps && level > 0 && !grown.back ? 0 : out[0] & (IN_BACK | IN_BRAKE);
  if (!stop) out[0] &= ~(IN_BACK | IN_BRAKE);
  if (!grown.steer && level > 0) {
    const a = level === 1 || kidsCare > 0 ? 1 : level + (1 - level) * min(1, 2 * level) * kidsDanger();
    out[1] = round(((1 - a) * child + a * want) * 127);
  }
  kidsCare = max(0, kidsCare - SIM_DT);
  if (grown.back) out[0] = out[0] & ~IN_ACCEL | (out[0] & IN_BRAKE ? 0 : IN_BACK);
  else if (stop) { if (kidsSet.gas && !grown.steer && speed < 1) out[0] = out[0] & ~IN_BACK | IN_BRAKE; } // stands, does not roll back
  else if (kidsSet.gas && !grown.gas) { out[0] = out[0] & ~IN_ACCEL | kidsPilot[0] & (IN_ACCEL | IN_BACK); out[2] = 255; }
  else if (level > 0 && !grown.gas && kidsPilot[0] & IN_BACK) { out[0] = out[0] & ~IN_ACCEL | IN_BACK; out[2] = 255; } // too fast for the bend
  if (kidsSet.items) {
    race.auto[me] = 0; botKeys(race, me, kidsGun); race.auto[me] = 1;
    out[0] |= (out[0] & IN_ACCEL ? kidsPilot[0] & IN_BOOST : 0) | kidsGun[0] & (IN_FIRE | IN_MINE);
  }
  const moves = !!(out[0] & IN_ACCEL) || (!stop && !!(out[0] & IN_BACK));
  if (kidsSet.rescue && kidsNeeds(moves, speed)) { out[0] |= IN_RESET; kidsCare = KIDS_CARE; }
  kidsPoint(want, child, grown.steer);
  return out;
}
// A car that wants to go but stands, is off the road, drives the wrong way or gets nowhere.
function kidsNeeds(moves, speed) {
  if (!moves) { kidsStuck = kidsIdle = 0; return false; }
  // on the run-up of a jump the place of the car counts, not the furthest one before a fall, as in botKeys
  const C = race.cars, o = me * CAR_N, tr = race.track, t = C[o + C_TILE], lap = t >= 0 && tr.back[t] !== t ? C[o + C_LAPS] + trackDist(tr, t, C[o + C_PX], C[o + C_PY]) / tr.len : raceLap(race, me);
  kidsStuck = speed < 1 || C[o + C_TILE] < 0 || C[o + C_INV] ? kidsStuck + SIM_DT : 0;
  if (abs(lap - kidsFar) * tr.len > 8) { kidsFar = lap; kidsIdle = 0; } else kidsIdle += SIM_DT;
  if (kidsStuck < 2.5 && kidsIdle < 5) return false;
  kidsStuck = kidsIdle = 0; return true;
}
// The arrow shows only when the road turns and the child clearly does not.
function kidsPoint(want, child, grown) {
  const lost = kidsSet.arrow && !grown && kidsCare <= 0 && kidsSet.help < 9 && abs(want) > 0.45 && child * sign(want) < 0.1;
  kidsLost = lost ? min(1.2, kidsLost + SIM_DT) : max(0, kidsLost - 4 * SIM_DT);
  if (kidsLost > 0.6 && lost) kidsArrow = sign(want);
}
// Rivals keep their weapons to themselves.
function kidsRival(out) { if (kidsSet.friends && kidsRacing()) out[0] &= ~(IN_FIRE | IN_MINE); return out; }

// ---- the driver's moods
const KIDS_BUMP = 5; // m/s into a wall or a car
const kidsFeelOf = (e, v) => e === EV_BONUS || e === EV_NITRO ? 'wow' : e === EV_WRECK || (e === EV_KNOCK && v > KIDS_BUMP) ? 'oops' : e === EV_FINISH ? 'yay' : '';
let kidsMood = 'happy', kidsMoodTill = 0, kidsSaidAt = -1e9, kidsSays = ''; // kidsSays: a mood that waits for its sound
// A mood stays for a moment, a sound comes at most every three seconds.
function kidsFeel(mood, t) {
  if (!mood || (mood === kidsMood && t < kidsMoodTill)) return;
  kidsMood = mood; kidsMoodTill = mood === 'yay' ? Infinity : t + 1100;
  if (t - kidsSaidAt > 3000 || mood === 'yay') { kidsSaidAt = t; kidsSays = mood; }
}

// ---- the break
let kidsPlayed = 0; // seconds of racing since the last break
const kidsTired = () => kidsSet.on && !campOn && kidsSet.rest > 0 && kidsPlayed >= kidsSet.rest * 60;
