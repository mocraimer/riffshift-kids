// Easter eggs on the road in Kids mode: a child who drives through one gets a surprise. They change pictures and sounds, never the race.
const EGG_EVERY = 90, EGG_NEAR = 2.8, EGG_REST = 10; // m between two, m around the car that take one, s until a taken one is back
const EGG_GIFTS = ['chick', 'balloons', 'rainbow', 'chick', 'butterflies', 'chick', 'confetti'], EGG_CHICKS = 3, EGG_KINDS = 6; // the gifts of a child in this order, chicks: how many ride on the roof
const EGG_RAINBOW = 5; // s
// Where they lie: around the middle of the road, clear of jumps, crossings, bridge ends and everything else on it.
function eggSpots(tr) {
  const out = [], T = tr.items;
  const free = (i, side) => { for (let a = 0; a < T.length; a += ITEM_N) { const d = abs(T[a + IT_SD] - tr.sd[i]); if (min(d, tr.len - d) < 9 && abs(T[a + IT_SIDE] - side) < 5) return false; } return true; };
  for (let i = 0, at = 60; i < tr.n && tr.sd[i] < tr.len - 25; i++) {
    if (tr.sd[i] < at || tr.gap[i] || tr.under[i] || tr.back[i] !== i || tr.crossRoad[i] >= 0) continue;
    const side = (hash2(i, tr.seed % 997) - 0.5) * tr.w[i], j = [side, -side, 0].find((s) => free(i, s)); if (j === undefined) continue;
    const x = tr.px[i] - tr.dy[i] * j, y = tr.py[i] + tr.dx[i] * j;
    out.push({ x, y, z: trackSheetZ(tr, i, x, y), kind: out.length % EGG_KINDS, got: -1e9, back: 0 }); at = tr.sd[i] + EGG_EVERY;
  }
  return out;
}
// Once a step of the race. Times are steps, so a pause stops them too.
function eggsStep() {
  if (!race.eggs || !race.kids) return;
  for (const k of race.kids) {
    const C = race.cars, o = k.car * CAR_N; if (C[o + C_DEAD] > 0 || C[o + C_FIN] >= 0) continue;
    for (const e of race.eggs) if (e.back <= race.tick && hypot(e.x - C[o + C_PX], e.y - C[o + C_PY]) < EGG_NEAR && abs(e.z - C[o + C_PZ]) < 3) eggTake(e, k);
  }
}
function eggTake(e, k) {
  const gift = EGG_GIFTS[k.eggs++ % EGG_GIFTS.length]; e.got = race.tick; e.back = race.tick + EGG_REST * SIM_HZ;
  if (gift === 'chick') { k.chicks = min(EGG_CHICKS, k.chicks + 1); k.hop = race.tick; } else if (gift === 'rainbow') k.rainbow = race.tick + EGG_RAINBOW * SIM_HZ;
  kidsFeel(k, 'wow', performance.now()); k.says = ''; buddyPlay(gift === 'chick' ? EGG_VOICE.chick : EGG_VOICE.egg);
  eggBits(k, gift);
}
const EGG_VOICE = { chick: { wave: 'sine', low: 9000, notes: [[0, 2500, 3300, 0.07], [0.1, 2700, 3600, 0.07], [0.27, 2500, 3700, 0.1]] },
  egg: { wave: 'triangle', low: 6000, notes: [[0, 784, 784, 0.08], [0.07, 988, 988, 0.08], [0.14, 1175, 1175, 0.08], [0.21, 1568, 1568, 0.3]] } };
// Pictures over the child's own view, at its sides: the road stays free. v: falls, negative rises
const EGG_COLOURS = ['#ff5f9e', '#ffd23f', '#45b8ff', '#57d977', '#b07bff', '#ff8a3c'];
function eggBits(k, gift) {
  const p = kidsPanes[k.car], kind = { balloons: 'balloon', butterflies: 'butterfly', confetti: '' }[gift]; if (kind === undefined || kidsStill()) return;
  const w = p.cv.width = p.box.clientWidth, h = p.cv.height = p.box.clientHeight, up = kind !== '';
  p.bits = Array.from({ length: up ? 14 : 70 }, (_, i) => { const u = Math.random() * 0.27; return { k: kind, x: w * (i % 2 ? u : 1 - u), y: up ? h * (1.05 + Math.random() * 0.7) : -Math.random() * h * 0.5, v: h * (up ? -0.42 - Math.random() * 0.2 : 0.45 + Math.random() * 0.2), s: h * (up ? 0.035 + Math.random() * 0.02 : 0.012), a: Math.random() * TAU, w: up ? 1.5 + Math.random() : 5, c: EGG_COLOURS[i % EGG_COLOURS.length] }; });
}
// One balloon or butterfly around the place the canvas was moved to.
function eggBit(c, b) {
  c.fillStyle = b.c; const oval = (x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); }, s = b.s;
  if (b.k === 'balloon') {
    c.strokeStyle = '#ffffffb0'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 1.2); c.quadraticCurveTo(s * 0.5 * sin(b.a * 2), s * 2, 0, s * 2.9); c.stroke();
    oval(0, 0, s, s * 1.2); c.fillStyle = '#ffffff80'; oval(-s * 0.36, -s * 0.5, s * 0.17, s * 0.32, 0.5); return;
  }
  const flap = 0.25 + 0.75 * abs(sin(b.a * 5)); for (const side of [-1, 1]) { oval(side * s * 0.62 * flap, -s * 0.35, s * 0.6 * flap, s * 0.62); oval(side * s * 0.46 * flap, s * 0.45, s * 0.42 * flap, s * 0.42); }
  c.fillStyle = '#241a2e'; oval(0, 0, s * 0.13, s * 0.75);
}
// The eggs a child has found, beside its driver.
const eggRow = (n) => n ? '<div class=eggs>' + Array.from({ length: min(n, 12) }, (_, i) => `<svg viewBox="0 0 20 26" aria-hidden=true><path d="M10 1C15 1 19 10 19 16a9 9 0 0 1-18 0C1 10 5 1 10 1z" fill="${EGG_COLOURS[i % EGG_COLOURS.length]}" stroke="#18141e" stroke-width="1.500"/><path d="M2 15l4-3 4 3 4-3 4 3" fill="none" stroke="#fff" stroke-width="2.200"/></svg>`).join('') + '</div>' : '';

// ---- models
// A ball stretched to r, its upper half longer by `top`, every tile with its own colour: paint(u, v) of 28 round and 20 up
function mEgg(m, at, r, top, paint) {
  const U = 28, V = 20;
  for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) {
    const c = paint(u, v); mQuad(m, ...[[u, v], [u + 1, v], [u + 1, v + 1], [u, v + 1]].map(([i, j]) => {
      const a = -PI / 2 + PI * j / V, b = TAU * i / U, n = [cos(a) * cos(b), cos(a) * sin(b), sin(a)], rz = n[2] > 0 ? r[2] * top : r[2], l = hypot(n[0] / r[0], n[1] / r[1], n[2] / rz);
      return mVert(m, at[0] + n[0] * r[0], at[1] + n[1] * r[1], at[2] + n[2] * rz, n[0] / r[0] / l, n[1] / r[1] / l, n[2] / rz / l, c, 17);
    }));
  }
}
const EGG_PINK = [0.95, 0.1, 0.32], EGG_YELLOW = [1, 0.6, 0.02], EGG_WHITE = [0.9, 0.9, 0.9], EGG_BLUE = [0.03, 0.32, 0.95], EGG_GREEN = [0.06, 0.65, 0.16], EGG_VIOLET = [0.34, 0.1, 0.85], EGG_ORANGE = [1, 0.24, 0.02];
const eggDot = (u, v) => (u % 7 - 3) ** 2 + ((v + (floor(u / 7) % 2) * 3) % 6 - 3) ** 2 < 3.5;
const EGG_PAINT = [
  (u, v) => [EGG_PINK, EGG_YELLOW, EGG_WHITE][floor((v + abs(u % 4 - 2)) / 3) % 3], // zigzag
  (u, v) => eggDot(u, v) ? EGG_WHITE : EGG_BLUE,
  (u, v) => [EGG_PINK, EGG_ORANGE, EGG_YELLOW, EGG_GREEN, EGG_BLUE, EGG_VIOLET][floor(v / 3.4)], // rainbow
  (u, v) => floor((u + v) / 3.5) % 2 ? EGG_VIOLET : EGG_YELLOW, // a spiral
  (u, v) => (floor(u / 3.5) + floor(v / 3)) % 2 ? EGG_ORANGE : EGG_WHITE,
  (u, v) => eggDot(u, v) ? EGG_PINK : v > 7 && v < 12 ? EGG_YELLOW : EGG_GREEN
];
const eggMesh = (kind) => { const m = mNew(); mEgg(m, [0, 0, 0], [0.64, 0.64, 0.68], 1.4, EGG_PAINT[kind]); return m; };
function chickMesh() { // looks along x, stands on z 0
  const m = mNew(), ball = (at, r, c) => mEgg(m, at, r, 1, () => c), ink = [0.01, 0.01, 0.02], down = [1, 0.62, 0.03];
  ball([0, 0, 0.2], [0.24, 0.2, 0.2], down); ball([0.08, 0, 0.47], [0.17, 0.17, 0.17], down);
  for (const s of [-1, 1]) { ball([-0.03, s * 0.2, 0.23], [0.14, 0.05, 0.1], [1, 0.42, 0.01]); ball([0.215, s * 0.075, 0.51], [0.03, 0.035, 0.04], ink); }
  mCyl(m, [0.22, 0, 0.45], [0.36, 0, 0.43], 0.055, 0.005, 10, [1, 0.2, 0.01], 17, 1); ball([0.03, 0, 0.66], [0.03, 0.025, 0.06], down); return m;
}
let gEgg = null, gChick = null;
// Writes the eggs and chicks of this race into the instances from k on. out: [mesh, first, count] of each kind. Returns the next free place.
function eggsDraw(k, race, cars, time, out) {
  if (!race.eggs) return k;
  gEgg ??= EGG_PAINT.map((_, i) => mPack(eggMesh(i))); gChick ??= mPack(chickMesh());
  const put = (x, y, z, turn, size) => { if (k >= INST_MAX - 1) return; const o = k * INST_F; mat4Pose(instF, o, x, y, z, 0, 0, sin(turn / 2), cos(turn / 2)); for (let e = 0; e < 11; e++) instF[o + e] *= size; instF.set([1, 1, 1, 0], o + 16); instPlain(k); k++; };
  gEgg.forEach((g, kind) => {
    const first = k;
    race.eggs.forEach((e, i) => {
      if (e.kind !== kind) return; const t = (race.tick - e.got) / SIM_HZ;
      if (e.back <= race.tick) put(e.x, e.y, e.z + 0.95 + 0.14 * sin(time * 2.6 + i), time * 1.2 + i, min(1, (race.tick - e.back) / 30 + 0.1));
      else if (t < 0.9) for (let q = 0; q < 10; q++) { const a = q * TAU / 10 + i, v = 3 + q % 3 * 1.5; put(e.x + cos(a) * v * t, e.y + sin(a) * v * t, e.z + 1 + (5 + q % 4) * t - 9 * t * t, a + t * 9, 0.26 * (1 - t / 0.9)); } // it bursts into little ones
    });
    out.push([g, first, k - first]);
  });
  const first = k;
  for (const c of race.kids || []) {
    const o = c.car * CAR_N; if (!c.chicks || cars[o + C_DEAD] > 0) continue;
    const t = (race.tick - c.hop) / SIM_HZ, roof = kitOf(race.desc[c.car].type).roof; mat4Pose(poseM, 0, cars[o + C_PX], cars[o + C_PY], cars[o + C_PZ] - CAR_DROP, cars[o + C_QX], cars[o + C_QY], cars[o + C_QZ], cars[o + C_QW]);
    for (let i = 0; i < c.chicks && k < INST_MAX - 1; i++) { // they look back at the child, hop, and jump when another one hatches
      const a = PI + 0.5 * sin(time * 1.3 + i * 2), s = (i === c.chicks - 1 ? min(1, t * 2.5 + 0.1) : 1) * 1.15, up = 0.05 * abs(sin(time * 7 + i)) + (t < 1 ? 1.1 * sin(PI * t) * (t < 0 ? 0 : 1) : 0);
      locM.set([cos(a) * s, sin(a) * s, 0, 0, -sin(a) * s, cos(a) * s, 0, 0, 0, 0, s, 0, -0.1, [0, 0.46, -0.46][i], roof + up, 1]);
      mat4Mul(mTmp, poseM, locM); instF.set(mTmp, k * INST_F); instF.set([1, 1, 1, 0], k * INST_F + 16); instPlain(k); k++;
    }
  }
  out.push([gChick, first, k - first]); return k;
}
// The colour of a car, 0 to 1: a rainbow for a while after some eggs.
const eggPaint = (race, i) => race.kids?.[i]?.rainbow > race.tick ? [0, 1, 2].map((q) => 0.04 + 0.9 * max(0, cos(race.tick / SIM_HZ * 5 + q * TAU / 3))) : null;
