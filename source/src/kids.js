// Kids mode: how much the game helps in a single race. The screens are in kidsui.js.
const KIDS_START = 5; // steering help of every player at the start. Another number here also replaces the saved ones, once
// name: [start value, lowest, highest]
const KIDS_SLIDERS = { help: [KIDS_START, 0, 10], help2: [KIDS_START, 0, 10], help3: [KIDS_START, 0, 10], help4: [KIDS_START, 0, 10], speed: [85, 50, 100], laps: [2, 1, 5], rivals: [3, 0, 5], rest: [0, 0, 60] };
const KIDS_SWITCHES = { on: true, gas: true, items: true, friends: true, rescue: true, roads: true, arrow: true, eggs: true };
const KIDS_ROAD = { len: -4, wid: 6 }; // short laps, wide roads
const KIDS_SEEDS = [1007, 2007, 3007]; // circuits of every planet, all of them driven in test/kids-races.test.mjs
const KIDS_CARE = 4; // the game steers a car that was stuck or fell until it is back in the middle, at most this long, s
function kidsLoad() {
  let v = {}; try { v = JSON.parse(kept('kids', '{}')) || {}; } catch {}
  if (v.start !== KIDS_START) for (const k in v) if (k.startsWith('help')) delete v[k];
  const set = { start: KIDS_START }, chosen = { buddy: 0, seed: 0, buddy2: 1, car2: 1, paint2: 2, buddy3: 2, car3: 5, paint3: 4, buddy4: 3, car4: 2, paint4: 6 };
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
const kidsDone = () => (race.kids || [{ car: me }]).every((k) => race.cars[k.car * CAR_N + C_FIN] >= 0); // every child has finished, or the one player
const kidsRate = () => kidsRacing() ? kidsSet.speed / 100 : 1;

const kidsPilot = [0, 0], kidsGun = [0, 0];
let kidsHandAt = -1e9; // when a wheel or pad was last used
// A child in a race. car: its number, hand: a wheel or pad drives, so the arrow keys are the grown-up's.
// care, stuck, idle, lost: seconds. far: laps. arrow: 1 left, -1 right. says: a mood that waits for its sound. eggs: found so far, chicks: on the roof, hop, rainbow: steps (eggs.js)
const kidsChild = (car, buddy, hand) => ({ car, buddy, hand, care: 0, stuck: 0, far: -1e9, idle: 0, lost: 0, arrow: 0, mood: 'happy', moodTill: 0, saidAt: -1e9, says: '', eggs: 0, chicks: 0, hop: 0, rainbow: 0 });
// kids: the children of the race, their cars come first
function kidsRace(r, kids) {
  if (!kidsOn()) return;
  r.kids = kids; if (kidsSet.eggs) r.eggs = eggSpots(r.track);
  r.onFall = (i) => { const k = kids[i]; if (k) { k.care = KIDS_CARE; kidsFeel(k, 'oops', performance.now()); } };
  if (!kidsSet.friends) return;
  for (let i = 0; i < r.n; i++) r.life[i] = r.cars[i * CAR_N + C_LIFE] = 1e9; // more than any race can take
  for (const k of kids) r.desc[k.car].clutchImmunity = 1;
}
const kidsHelp = (k) => kidsSet[k.car ? 'help' + (k.car + 1) : 'help'];
// Which controls a grown-up holds on the keyboard while the child has the wheel or pad.
function kidsGrown(k) {
  if (!k.hand) return { steer: false, gas: false, back: false };
  const T = keyTable(), on = (a) => T[a].some((c) => keyDown.has(c));
  return { steer: on('left') || on('right'), gas: on('gas'), back: on('back') || on('brake') };
}
const KIDS_AHEAD = 0.5; // the help looks this far ahead, s
const kidsEase = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Is a reverse arrow in the way? It throws the car back, and a child would drive onto it again and again.
function kidsThrown(k, t, speed) {
  const C = race.cars, o = k.car * CAR_N, tr = race.track, T = tr.items, x = C[o + C_PX], y = C[o + C_PY], at = trackDist(tr, t, x, y), side = trackSide(tr, t, x, y);
  for (let a = 0; a < race.items.length * ITEM_N; a += ITEM_N) if (T[a] === IT_BACK) {
    const d = (T[a + IT_SD] - at + tr.len + 4) % tr.len - 4; // a little behind counts too
    if (d < 8 + 1.2 * speed && abs(T[a + IT_SIDE] - side) < 6) return true;
  }
  return false;
}
// How much the game steers, 0 to 1. The road is the child's: the game steers only to bring a car back that is about to leave it or is stuck, and lets go in the middle.
// level: 0.1 steps in at the very edge, 0.9 soon beside the middle, 1 drives by itself.
function kidsShare(k, level, jumps) {
  const C = race.cars, o = k.car * CAR_N, tr = race.track, t = max(0, C[o + C_TILE] < 0 ? C[o + C_HINT] : C[o + C_TILE]), vx = C[o + C_VX], vy = C[o + C_VY];
  const fx = 1 - 2 * (C[o + C_QY] ** 2 + C[o + C_QZ] ** 2), fy = 2 * (C[o + C_QX] * C[o + C_QY] + C[o + C_QW] * C[o + C_QZ]);
  const side = trackSide(tr, t, C[o + C_PX], C[o + C_PY]) / tr.w[t], turn = abs(atan2(fx * tr.dy[t] - fy * tr.dx[t], fx * tr.dx[t] + fy * tr.dy[t]));
  if (turn > 1.2 || C[o + C_TILE] < 0 || k.idle > 1.5) k.care = KIDS_CARE; // across the road, beside it or hardly moving
  else if (abs(side) < 0.35 && turn < 0.35 && hypot(vx, vy) > 3) k.care = 0; // back in the middle: the child drives again
  if (level === 1 || k.care > 0) return 1;
  let i = t, rest = hypot(vx, vy) * KIDS_AHEAD + tr.dl[t] * trackCoord(tr, t, C[o + C_PX], C[o + C_PY]);
  while (rest > tr.dl[i]) { rest -= tr.dl[i]; i = (i + 1) % tr.n; }
  const next = trackSide(tr, i, C[o + C_PX] + vx * KIDS_AHEAD, C[o + C_PY] + vy * KIDS_AHEAD) / tr.w[i], from = 1.15 - 0.9 * level;
  return max(kidsEase(from, from + 0.3, abs(next)), jumps || kidsThrown(k, t, hypot(vx, vy)) ? min(0.9, 0.5 + level) : 0); // who swerves before a jump is too slow for it
}
// One step of help for the child in this car. out: what the child does, as inputKeys wrote it, and then what the car gets.
function kidsDrive(car, out) {
  if (!kidsRacing()) return out;
  const k = race.kids[car], C = race.cars, o = car * CAR_N; k.arrow = 0;
  if (!raceGo(race) || C[o + C_FIN] >= 0 || C[o + C_DEAD] > 0) return out;
  const grown = kidsGrown(k), child = out[1] / 127, level = kidsHelp(k) / 10, speed = hypot(C[o + C_VX], C[o + C_VY], C[o + C_VZ]);
  race.auto[car] = 1; pilotKeys(race, car, kidsPilot, false); // the pace of the easiest level, and a rescue is allowed
  const t = C[o + C_TILE], jumps = t >= 0 && race.track.back[t] !== t && speed > 8; // on the run-up of a jump a brake means a fall
  const want = kidsPilot[1] / 127, stop = jumps && level > 0 && !grown.back ? 0 : out[0] & (IN_BACK | IN_BRAKE);
  if (!stop) out[0] &= ~(IN_BACK | IN_BRAKE);
  if (!grown.steer && level > 0) {
    const a = kidsShare(k, level, jumps);
    out[1] = round(((1 - a) * child + a * want) * 127);
  }
  k.care = max(0, k.care - SIM_DT);
  if (grown.back) out[0] = out[0] & ~IN_ACCEL | (out[0] & IN_BRAKE ? 0 : IN_BACK);
  else if (stop) { if (kidsSet.gas && !grown.steer && speed < 1) out[0] = out[0] & ~IN_BACK | IN_BRAKE; } // stands, does not roll back
  else if (kidsSet.gas && !grown.gas) { out[0] = out[0] & ~IN_ACCEL | kidsPilot[0] & (IN_ACCEL | IN_BACK); out[2] = 255; }
  else if (level > 0 && !grown.gas && kidsPilot[0] & IN_BACK) { out[0] = out[0] & ~IN_ACCEL | IN_BACK; out[2] = 255; } // too fast for the bend
  if (kidsSet.items) {
    race.auto[car] = 0; botKeys(race, car, kidsGun); race.auto[car] = 1;
    out[0] |= (out[0] & IN_ACCEL ? kidsPilot[0] & IN_BOOST : 0) | kidsGun[0] & (IN_FIRE | IN_MINE);
  }
  const moves = !!(out[0] & IN_ACCEL) || (!stop && !!(out[0] & IN_BACK));
  if (kidsNeeds(k, moves, speed) && kidsSet.rescue) { out[0] |= IN_RESET; k.care = KIDS_CARE; }
  kidsPoint(k, want, child, grown.steer);
  return out;
}
// A car that wants to go but stands, is off the road, drives the wrong way or gets nowhere.
function kidsNeeds(k, moves, speed) {
  if (!moves) { k.stuck = k.idle = 0; return false; }
  // on the run-up of a jump the place of the car counts, not the furthest one before a fall, as in botKeys
  const C = race.cars, o = k.car * CAR_N, tr = race.track, t = C[o + C_TILE], lap = t >= 0 && tr.back[t] !== t ? C[o + C_LAPS] + trackDist(tr, t, C[o + C_PX], C[o + C_PY]) / tr.len : raceLap(race, k.car);
  k.stuck = speed < 1 || C[o + C_TILE] < 0 || C[o + C_INV] ? k.stuck + SIM_DT : 0;
  if (abs(lap - k.far) * tr.len > 8) { k.far = lap; k.idle = 0; } else k.idle += SIM_DT;
  if (k.stuck < 2.5 && k.idle < 5) return false;
  k.stuck = k.idle = 0; return true;
}
// The arrow shows only when the road turns and the child clearly does not, for a moment, then it rests.
function kidsPoint(k, want, child, grown) {
  const lost = kidsSet.arrow && !grown && k.care <= 0 && kidsHelp(k) < 9 && abs(want) > 0.7 && child * sign(want) < 0.1;
  k.lost = lost ? k.lost + SIM_DT : k.lost > 0 ? max(0, k.lost - 4 * SIM_DT) : min(0, k.lost + SIM_DT);
  if (k.lost > 2.1) k.lost = -3;
  if (k.lost > 0.6 && lost) k.arrow = sign(want);
}
// Rivals keep their weapons to themselves.
function kidsRival(out) { if (kidsSet.friends && kidsRacing()) out[0] &= ~(IN_FIRE | IN_MINE); return out; }

// ---- the driver's moods
const KIDS_BUMP = 5; // m/s into a wall or a car
const kidsFeelOf = (e, v) => e === EV_BONUS || e === EV_NITRO ? 'wow' : e === EV_WRECK || (e === EV_KNOCK && v > KIDS_BUMP) ? 'oops' : e === EV_FINISH ? 'yay' : '';
// A mood stays for a moment, a sound comes at most every three seconds.
function kidsFeel(k, mood, t) {
  if (!mood || k.mood === 'yay' || (mood === k.mood && t < k.moodTill)) return; // who is through keeps cheering
  k.mood = mood; k.moodTill = mood === 'yay' ? Infinity : t + 1100;
  if (t - k.saidAt > 3000 || mood === 'yay') { k.saidAt = t; k.says = mood; }
}

// ---- the break
let kidsPlayed = 0; // seconds of racing since the last break
const kidsTired = () => kidsSet.on && !campOn && kidsSet.rest > 0 && kidsPlayed >= kidsSet.rest * 60;
