// Several children in one race: who holds which control, and their pictures before it.
// One player has no seat: any control drives, as in the original game.
const SEATS_MAX = 4, SEAT_NONE = { gas: [], back: [], left: [], right: [], fire: [], mine: [], boost: [], brake: [], cam: [] };
const SEAT_KEYS = { // two players on one keyboard
  arrows: { ...SEAT_NONE, gas: ['ArrowUp'], back: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], fire: ['Space'], boost: ['ShiftRight'] },
  wasd: { ...SEAT_NONE, gas: ['KeyW'], back: ['KeyS'], left: ['KeyA'], right: ['KeyD'], fire: ['KeyF'], mine: ['KeyE'], boost: ['ShiftLeft'] }
};
const SEAT_MENU = { arrows: { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'press', Enter: 'press', ArrowDown: 'back' }, wasd: { KeyA: 'left', KeyD: 'right', KeyW: 'press', KeyS: 'back' } };
// by: 'wheel', 'pad' and its number, 'arrows' or 'wasd'. step: 0 driver, 1 waits for the place, 2 car, 3 colour, 4 ready. mark: the marked picture.
let seats = [], seatAsk = { n: 0, by: [] }; // seatAsk, before the pictures: how many play, 0 until chosen, and the controls that pressed a button so far
let seatHelped = 0, seatHelpedAt = -1e9; // the child the arrow keys of a grown-up help, and when that was chosen
const seatNow = new Map(), seatOld = new Map(); // what every wheel and pad reports in this frame, and its buttons in the last one
const seatHand = (s) => !SEAT_KEYS[s.by], seatLost = (s) => seatHand(s) && !seatNow.has(s.by);
const seatPictures = () => body.classList.contains('k') && campScr === 'kids';
const seatPlace = () => seats.length > 1 && seats.every((s) => s.step === 1); // everybody has a driver: the first player chooses the place
const seatPanes = () => seats.length > 1 && seatPictures() && !seatPlace();
// The children of the next race, or the one player.
const seatCrew = () => kidsOn() && seats.length > 1 ? seats : [{ car: optCar, paint: optPaint }];
const seatKids = () => seats.length > 1 ? seats.map((s, i) => kidsChild(i, s.buddy, seatHand(s))) : [kidsChild(0, kidsBuddy(), performance.now() - kidsHandAt < 5000)];

// Place on the starting grid behind the rivals. Players stand in pairs with a free row between them: a car in the next row would fill the camera.
const seatSpot = (rivals, i, n) => n < 2 ? rivals : rivals + (rivals & 1) + i + (i >> 1) * 2;

// ---- how many play, and with what
function seatsAsk() {
  if (seats.length) { seatKeep(); seats = []; raceNew(raceSeed, true); }
  seatAsk = { n: 0, by: [] }; kidsGo(0);
}
const seatJoining = () => !!seatAsk && seatAsk.n > 1 && seatPictures();
// A press on a control before the pictures: its player is there. Back takes it away again.
function seatIn(by, back) {
  const a = seatAsk, k = a.by.indexOf(by);
  if (back && k < 0 && !a.by.length) return seatsAsk();
  if (back && k >= 0) a.by.splice(k, 1); else if (k >= 0) return; else { a.by.push(by); uiSound('selected'); }
  if (a.by.length < a.n) return campDraw();
  seatAsk = null; for (const b of a.by) seats.push(seatNew(b, seats.length)); seatShow();
}
function seatNew(by, i) {
  const own = (k) => kidsSet[k + (i + 1)], cars = kidsCars();
  const s = i ? { by, buddy: own('buddy') % BUDDIES.length, car: own('car'), paint: own('paint') % PAINTS.length } : { by, buddy: kidsBuddy(), car: optCar, paint: optPaint };
  if (!cars.includes(s.car)) s.car = cars[0];
  while (seats.some((x) => x.paint === s.paint)) s.paint = (s.paint + 1) % PAINTS.length;
  return seatGo(s, 0);
}
function seatGo(s, step) {
  s.step = step; s.mark = 0; s.next = performance.now() + 350; // one press picks once
  const v = { 0: s.buddy, 2: s.car, 3: s.paint }[step]; if (v !== undefined) s.mark = max(0, seatRow(s).findIndex((c) => c.v === v));
  return s;
}
const seatKeep = () => seats.forEach((s, i) => { // what each player chose, for the next time
  if (i) for (const k of ['buddy', 'car', 'paint']) kidsSave(k + (i + 1), s[k]);
  else { kidsSave('buddy', s.buddy); keep('scrapCar', optCar = s.car); keep('scrapPaint', optPaint = s.paint); }
});
// The cars of all players stand still at once, whoever changes one.
function seatShow() {
  raceNew(raceSeed, true); btnA.fill(0); steerA.fill(0); while (race.tick < 31) raceStep(race, btnA, steerA, levelA);
  prevCars.set(race.cars); drawCars.set(race.cars); seats.forEach(seatPaint); campDraw();
}
const seatPaint = (s, i) => { const c = seatRow(s)[s.mark]; race.paint[i] = s.step === 2 ? TH_PAINT[s.car] : s.step === 3 && c ? c.v : s.paint; };

// The driver of a player on the player's colour.
const seatFace = (i, mood) => `<i class=whose style="background:${cPaint(race.paint[i])}">${buddyFace(seats[i].buddy, mood)}</i>`;

// ---- choosing at the same time
const seatRow = (s) => ({ 0: KIDS_CARDS.buddy, 2: KIDS_CARDS.car, 3: KIDS_CARDS.colour }[s.step] || (() => []))().map((c) => ({ ...c, by: s.step === 3 ? seats.find((x) => x !== s && x.step === 4 && x.paint === c.v) : null })); // by: who has this colour
function seatMark(i, k) {
  const s = seats[i], c = seatRow(s)[k]; if (!c || c.by || k === s.mark) return;
  s.mark = k; uiSound('choice');
  if (s.step === 0) buddySay(c.v); else if (s.step === 2 && s.car !== c.v) { s.car = c.v; seatShow(); } else seatPaint(s, i);
}
function seatMove(i, dir) {
  const s = seats[i], row = seatRow(s), d = dir === 'left' ? -1 : dir === 'right' ? 1 : 0; let k = s.mark + d;
  while (d && row[k] && row[k].by) k += d;
  seatMark(i, k);
}
async function seatPress(i) {
  const s = seats[i], c = seatRow(s)[s.mark]; if (!c || c.by || kidsBusy || raceStarting) return;
  uiSound('selected');
  if (s.step === 0) { s.buddy = c.v; buddySay(c.v); seatGo(s, seats.some((x) => x.step > 1) ? 2 : 1); }
  else if (s.step === 2) { s.car = c.v; seatGo(s, 3); }
  else { s.paint = c.v; seatGo(s, 4); for (const x of seats) if (x.step === 3 && seatRow(x)[x.mark].by) x.mark = seatRow(x).findIndex((y) => !y.by); }
  seats.forEach(seatPaint);
  if (seatPlace()) kidsGo(1);
  else if (seats.every((x) => x.step === 4)) { seatKeep(); await raceStart(); }
}
// The first player goes back for all, as they choose the place for all.
function seatBack(i) { const s = seats[i]; if (!s.step) { if (!i) seatsAsk(); return; } seatGo(s, [0, 0, 0, 2, 3][s.step]); seats.forEach(seatPaint); }
// what: left, right, up, down, press or back. turn: by turning a wheel
function seatAct(i, what, turn) {
  if (!seatPanes()) { if (!(i && seatPictures())) navAct(what, turn); return; }
  if (performance.now() < seats[i].next) return;
  if (what === 'press') seatPress(i); else if (what === 'back') seatBack(i); else seatMove(i, what);
}
function navAct(what, turn) {
  if (what === 'press') navPress(); else if (what === 'back') navBack();
  else if (!turn || navScope().querySelector('.kid')) navMove(what); // a turn in lists and sliders would change a setting
}
// A key in a menu. True when it belonged to a player.
function seatKey(c, e) {
  if (!seatPictures() || !kidsOn()) return false;
  if (seatJoining()) {
    const by = Object.keys(SEAT_MENU).find((k) => SEAT_MENU[k][c]); if (!by) return false;
    if (!e.repeat && performance.now() >= navQuiet) seatIn(by, SEAT_MENU[by][c] === 'back'); return true;
  }
  if (seats.length < 2) return false;
  const i = seats.findIndex((s) => SEAT_MENU[s.by] && SEAT_MENU[s.by][c]);
  if (i >= 0) { if (!e.repeat) seatAct(i, SEAT_MENU[seats[i].by][c]); return true; }
  if (c === 'Escape' && seatPanes()) { if (!e.repeat) seatsAsk(); return true; }
  return seatPanes() && (c === 'Enter' || !!NAV_KEYS[c]);
}

// ---- wheel and pads
// Once a frame. got: [pad, its reading]. True: several play, and what one player's pad and wheel do rests.
function seatFrame(got, wheelPad, t) {
  if (seats.length && !kidsOn() && !kidsRacing()) seats = []; // Kids mode was turned off
  seatNow.clear(); if (wheelPad) seatNow.set('wheel', wheelRead(wheelPad)); for (const [p, r] of got) seatNow.set('pad' + p.index, r);
  const hits = []; for (const [by, r] of seatNow) { const hit = r.mask & ~(seatOld.get(by) ?? r.mask); hits.push([by, r, hit, by === 'wheel' ? hit : hit & 0xffff]); } // the higher bits of a pad are its sticks
  seatOld.clear(); for (const [by, r] of seatNow) seatOld.set(by, r.mask);
  if (seats.length < 2 || keyWait) { // keyWait: the options wait for a button of any pad
    if (seats.length > 1 || !seatJoining() || !kidsOn()) return false;
    for (const [by, , hit, press] of hits) if (press && t >= navQuiet && seatJoining()) seatIn(by, by === 'wheel' ? WHEEL_BTN.undo.some((b) => hit >> b & 1) : !!(hit & 2));
    wheelFrame(wheelPad, t, () => {}); pad = null; padAway = true; return true;
  }
  const racing = body.classList.contains('g') && !body.classList.contains('f');
  for (const [by, r, hit, press] of hits) {
    const i = seats.findIndex((s) => s.by === by), s = seats[i];
    if (!s) { const lost = seats.find(seatLost); if (press && lost) lost.by = by; continue; } // a new control for a lost one
    if (kidsGone && campScr === 'kidspause') continue; // a control is missing: a grown-up goes on without it, not another child
    if (by === 'wheel') { if (WHEEL_BTN.horn.some((b) => hit >> b & 1)) buddySay(s.buddy); wheelFrame(wheelPad, t, (what, turn) => seatAct(i, what, turn)); continue; }
    pad = r; if (hit & 0x30 & ~padBits(...Object.keys(padTable()))) buddySay(s.buddy);
    const held = r.mask & padBits('fire', 'mine', 'boost'); s.block = racing ? s.block & held : held; // buttons held since the menu
    if (racing) { if (hit & padBits('pause')) KEY_ONCE.Escape(); continue; }
    if (!navScope() || t < navQuiet) { s.dir = r.dir; continue; }
    if (r.dir !== s.dir) { s.dir = r.dir; s.again = t + 380; if (r.dir) seatAct(i, r.dir); } else if (r.dir && t >= s.again) { s.again = t + 130; seatAct(i, r.dir); }
    if (hit & 1) seatAct(i, 'press'); else if (hit & 2) seatAct(i, 'back'); else if (hit & padBits('pause')) held && !seatPictures() ? KEY_ONCE.Escape() : seatAct(i, 'press');
  }
  if (!wheelPad) wheel = null;
  pad = null; padAway = true; return true;
}
// One step of a child in a race of several: only its own control counts, and the arrow keys of a grown-up who helps it.
function seatDrive(car, out) {
  const s = seats[car], was = [pad, wheel, me, keyOwn, padBlock, touchOn], taps = [...keyTap];
  pad = s.by === 'wheel' ? null : seatNow.get(s.by) || null; if (s.by !== 'wheel') wheel = null;
  me = car; padBlock = s.block || 0; touchOn = gasTwice = false; keyOwn = SEAT_KEYS[s.by] || (seatHelps(car) ? SEAT_KEYS.arrows : SEAT_NONE);
  kidsDrive(car, inputKeys(out));
  [pad, wheel, me, keyOwn, padBlock, touchOn] = was; for (const c of taps) keyTap.add(c);
  return out;
}
const seatHelps = (car) => car === min(seatHelped, seats.length - 1) && !seats.some((s) => s.by === 'arrows');
for (let k = 0; k < SEATS_MAX; k++) KEY_ONCE['Digit' + (k + 1)] = () => { if (kidsRacing() && k < race.kids.length && race.kids.length > 1 && !seats.some((s) => s.by === 'arrows')) { seatHelped = k; seatHelpedAt = performance.now(); } };
