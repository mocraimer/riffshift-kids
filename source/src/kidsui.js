// Kids mode on the screen: picture menus, the race display, the party, the break and the grown-ups' tab.
const KIDS_STEPS = [['buddy', 'Who drives?'], ['place', 'Where to?'], ['car', 'Which car?'], ['colour', 'What colour?']];
const KIDS_ICON = {
  play: '<path d="M34 20l58 40l-58 40z"/>', again: '<path d="M60 22a38 38 0 1 1 -34 21" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M64 2v42l-30 -21z"/>',
  pictures: '<rect x="16" y="16" width="38" height="38" rx="7"/><rect x="66" y="16" width="38" height="38" rx="7"/><rect x="16" y="66" width="38" height="38" rx="7"/><rect x="66" y="66" width="38" height="38" rx="7"/>'
};
// How to choose with a control, the way lit: the right paddle, the A button, the key. cut: the whole of it struck out
const KIDS_CONTROL = {
  wheel: '<circle cx="75" cy="55" r="38" stroke="#dfe4ff" stroke-width="12"/><path d="M42 55h22M86 55h22M75 66v22" stroke="#dfe4ff" stroke-width="10"/><circle cx="75" cy="55" r="13" fill="#dfe4ff"/><path d="M17 34q-8 20 0 40" stroke="#6b75ad" stroke-width="13"/><path class=lit d="M133 34q8 20 0 40" stroke="#ffcb39" stroke-width="15"/>',
  pad: '<path d="M44 24h62q24 0 30 30l6 28q2 16 -12 16q-9 0 -15 -10l-8 -12H43l-8 12q-6 10 -15 10q-14 0 -12 -16l6 -28q6 -30 30 -30z" fill="#dfe4ff"/><path d="M48 40v22M37 51h22" stroke="#4b5596" stroke-width="8"/><circle cx="104" cy="38" r="6" fill="#4b5596"/><circle class=lit cx="104" cy="60" r="11" fill="#ffcb39"/>',
  arrows: '<g stroke="#dfe4ff" stroke-width="5"><rect x="14" y="58" width="36" height="36" rx="7"/><rect x="57" y="58" width="36" height="36" rx="7"/><rect x="100" y="58" width="36" height="36" rx="7"/><path d="M38 68l-10 8l10 8M66 72l9 10l9 -10M113 68l10 8l-10 8"/></g><g class=lit stroke="#ffcb39" stroke-width="6"><rect x="57" y="14" width="36" height="36" rx="7"/><path d="M66 36l9 -10l9 10"/></g>',
  wasd: '<g stroke="#dfe4ff" stroke-width="5"><rect x="14" y="58" width="36" height="36" rx="7"/><rect x="57" y="58" width="36" height="36" rx="7"/><rect x="100" y="58" width="36" height="36" rx="7"/><path d="M25 86l7 -20l7 20M28 80h8M83 69q-2 -4 -8 -4q-8 0 -8 5.500q0 5 8 5.500q8 0 8 5.500q0 5.500 -8 5.500q-6 0 -8 -4M113 67v18q13 0 13 -9t-13 -9"/></g><g class=lit stroke="#ffcb39" stroke-width="6"><rect x="57" y="14" width="36" height="36" rx="7"/><path d="M65 24l4 17l6 -12l6 12l4 -17"/></g>'
};
const kidsControlPic = (cls, by = 'wheel') => `<svg class="how ${cls}" viewBox="0 0 150 110" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden=true>${KIDS_CONTROL[by.replace(/\d/, '')]}${cls === 'cut' ? '<path d="M24 98L126 12" stroke="#18141e" stroke-width="22"/><path d="M24 98L126 12" stroke="#ff5a4d" stroke-width="12"/>' : ''}</svg>`;
const kidsIcon = (k) => `<svg class=pic viewBox="0 0 120 120" fill="currentColor" aria-hidden=true>${KIDS_ICON[k]}</svg>`;
const kidsCard = (act, inner, label, cls = '', style = '') => `<button class="kid ${cls}"${act ? ` data-a="${act}"` : ''} aria-label="${label}"${style ? ` style="${style}"` : ''}>${inner}</button>`;
const kidsGrownBtn = '<button class=grown data-a="kids:grown">Grown-ups <span class=kc>G</span></button>', kidsMotorBtn = '<button class="grown motor" data-a="kids:motor">Turn the wheel\'s motor on</button>';
let kidsStep = 0, kidsBusy = false, kidsWheel = false, kidsGone = null; // kidsWheel: a wheel drives this race, kidsGone: the unplugged control and its player
const kidsBuddy = () => kidsSet.buddy % BUDDIES.length;
const kidsHome = (other) => !kidsSet.on ? other : kidsTired() ? 'kidsrest' : 'kids';
const kidsCars = () => raceCars(optPlanet).slice(0, 6);
const kidsCarPic = (t) => campTh[t] ? `<img src="${campTh[t]}" alt="">` : cCar(t, 150, CAR_COL[t]);
// what was chosen so far
const kidsTrail = () => '<div class=trail>' + KIDS_STEPS.map(([k], i) => i >= kidsStep ? `<i class="${i === kidsStep ? 'now' : ''}"></i>` :
  `<span>${k === 'buddy' ? seats.length ? seatFace(0) : buddyFace(kidsBuddy()) : k === 'place' ? planetIcon(optPlanet, 54, false) : kidsCarPic(optCar)}</span>`).join('') + '</div>';
const KIDS_CARDS = { // v: the choice, pic, name, ground: the colour behind it
  buddy: () => BUDDIES.map((b, v) => ({ v, pic: buddyFace(v), name: b.name, ground: b.ground })),
  place: () => PLANETS.map((p, v) => ({ v, pic: planetIcon(v, 132, false), name: p.name, ground: p.col[0] })),
  car: () => kidsCars().map((v) => ({ v, pic: kidsCarPic(v), name: CAR_TYPES[v].name })),
  colour: () => PAINTS.map((_, v) => ({ v, pic: '', name: 'Colour ' + (v + 1), ground: cPaint(v) }))
};
const kidsRow = (step) => { const now = { buddy: kidsBuddy(), place: optPlanet, car: optCar, colour: optPaint }[step]; return KIDS_CARDS[step]().map((c) => kidsCard(`kids:${step}:${c.v}`, c.pic, c.name, c.v === now ? 'a' : '', c.ground ? '--ground:' + c.ground : '')).join(''); };
// Before the pictures: how many play, then a press on each one's control.
const kidsPlayers = () => '<div class=kidtop><div class=h>How many play?</div>' + kidsControlPic('') + '</div><div class="kidrow players">' + ['#2f9e62', '#3f7fd0', '#8a55c8', '#d8762f'].map((ground, i) =>
  kidsCard('kids:players:' + (i + 1), `<b>${i + 1}</b><span>${Array.from({ length: i + 1 }, (_, k) => buddyFace((k ? kidsSet['buddy' + (k + 1)] : kidsSet.buddy) % BUDDIES.length)).join('')}</span>`, i ? i + 1 + ' players' : 'One player', i + 1 === kidsSet.players ? 'a' : '', '--ground:' + ground)).join('') + '</div>';
const KIDS_BY = { wheel: 'Wheel', pad: 'Gamepad', arrows: 'Arrow keys', wasd: 'W A S D' };
const kidsJoin = ({ n, by }) => '<div class=kidtop><button class="grown bk" data-a="kids:back" aria-label="Back">&lsaquo;</button><div class=h>Press your button!</div></div><div class="kidrow slots">' + Array.from({ length: n }, (_, i) => by[i] ?
  `<div class="slot in" style="--mine:${cPaint((i ? kidsSet['paint' + (i + 1)] : optPaint) % PAINTS.length)}">${kidsControlPic('', by[i])}</div>` : `<div class="slot${i === by.length ? ' next' : ''}">${i + 1}</div>`).join('') + '</div><div class=with>' + Object.entries(KIDS_BY).filter(([k]) => !by.includes(k)).map(([k, name]) =>
  SEAT_KEYS[k] ? `<button class=grown data-a="kids:join:${k}">${kidsControlPic('', k)}${name}</button>` : `<div>${kidsControlPic('', k)}${name}</div>`).join('') + '</div>';
function kidsDraw(s) {
  if (s === 'kidspause') return kidsGrownBtn + kidsMotorBtn + (kidsGone ? `<div class=gone><div class=who>${kidsGone.seat === undefined ? '' : seatFace(kidsGone.seat, 'oops')}${kidsControlPic('cut', kidsGone.by)}</div><div class=h>${kidsGone.by === 'wheel' ? 'The wheel' : 'A gamepad'} is unplugged</div></div>` : '') + `<div class="kidrow big">${kidsCard('resume', kidsIcon('play'), 'Drive on', 'a go')}${kidsCard('kids:home', kidsIcon('pictures'), 'Pictures')}</div>`;
  if (s === 'kidsrest') return '<button class=grown data-a="kids:rested">Play on <span class=kc>G</span></button>' + `<div class=rest>${buddyFace(kidsBuddy(), 'sleep')}<div class=h>Time for a break</div></div>`;
  if (seatPanes()) { $('cb').style.opacity = orbOff = 0; return `<div class="more over">${kidsGrownBtn}${kidsMotorBtn}<button class=grown data-a="kids:count">Players <span class=kc>Esc</span></button></div>`; }
  if (seatAsk) { $('cb').style.opacity = 0.85; orbOff = 0; return kidsGrownBtn + kidsMotorBtn + (seatAsk.n ? kidsJoin(seatAsk) : kidsPlayers()); }
  const [step, ask] = KIDS_STEPS[kidsStep]; $('cb').style.opacity = kidsStep < 2 ? 0.85 : 0.1; orbOff = 0;
  return kidsGrownBtn + kidsMotorBtn + `<div class=kidtop><button class="grown bk" data-a="kids:back" aria-label="Back">&lsaquo;</button>${kidsTrail()}<div class=h>${ask}</div>${kidsControlPic('')}</div><div class="kidrow ${step}${seats.length ? ' mine" style="--mine:' + cPaint(race.paint[0]) : ''}">${kidsRow(step)}</div>`;
}
// A new row marks its chosen picture. The short rest keeps one long press from picking twice.
function kidsGo(step) { kidsStep = step; navName = ''; navMark(null); campDraw(); navQuiet = max(navQuiet, performance.now() + 350); }
async function kidsOpen() { held = paused = false; heldMark(); kidsStep = 0; seatAsk = seats.length ? null : { n: 0, by: [] }; for (const s of seats) seatGo(s, 0); raceSeed = kidsSet.on ? kidsSeed() : optSeed; await raceNew(raceSeed, true); if (kidsSet.on) kidsThumbs(); else seats = []; campShow(kidsHome('main')); if (!kidsSet.on) setShow(); }
const kidsThumbs = () => { viewSolo = true; try { campThumbs(); } finally { viewSolo = false; } };
function kidsGrownUps() {
  if (body.classList.contains('g') && !body.classList.contains('f')) raceHold();
  optTab = 'kids'; optFrom = held ? 'pause' : 'main'; campShow('opt');
}
// From the options to where they were opened, or to the home of the mode that is on now.
function kidsBack(from) {
  wheelAskStop();
  if (held) return campShow(kidsRacing() ? 'kidspause' : 'pause');
  if (kidsSet.on || seats.length || (from === 'main' && track !== tracks.get(tkey(raceSeed)))) return kidsOpen();
  campShow(from);
}
async function kidsAct(v, w) {
  if (kidsBusy) return; kidsBusy = true;
  try {
    if (v === 'players') { kidsSave('players', +w); seatAsk = +w > 1 ? { n: +w, by: [] } : null; kidsGo(0); }
    else if (v === 'join') { if (seatJoining()) seatIn(w); }
    else if (v === 'count') seatsAsk();
    else if (v === 'buddy') { kidsSave('buddy', +w); buddySay(+w); kidsGo(1); }
    else if (v === 'place') { optPlanet = +w; keep('scrapPlanet', optPlanet); carFit(); kidsSave('seed', (kidsSet.seed + 1) % KIDS_SEEDS.length); raceSeed = kidsSeed(); await raceNew(raceSeed, true); kidsThumbs(); for (const s of seats) { if (!kidsCars().includes(s.car)) s.car = optCar; seatGo(s, 2); } if (seats.length) seatShow(); else kidsGo(2); }
    else if (v === 'car') { optCar = +w; keep('scrapCar', optCar); await raceNew(raceSeed, true); kidsGo(3); }
    else if (v === 'colour') { $('cp').children[+w].onclick(); await raceStart(); }
    else if (v === 'back') { if (seatPlace()) { seatGo(seats[0], 0); campDraw(); } else if (kidsStep) kidsGo(kidsStep - 1); else seatsAsk(); }
    else if (v === 'home') await kidsOpen();
    else if (v === 'grown') kidsGrownUps();
    else if (v === 'rested') { kidsPlayed = 0; await kidsOpen(); }
    else kidsTabAct(v, w);
  } finally { kidsBusy = false; }
}

// ---- the race display and the finish
let kidsMarked = '', kidsHornOld = false;
const kidsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// One pane per child over its view: face and laps, the arrow, the sign of a grown-up's help, the cheer, and the pictures of several players.
$('kv').innerHTML = [0, 1, 2, 3].map((i) => `<div class=pane data-seat=${i}><div class=me></div><svg class=ar viewBox="0 0 200 120" aria-hidden=true><path d="M66 10L16 60l50 50M122 10L72 60l50 50M178 10l-50 50l50 50"/></svg><div class=hand>Grown-up</div><canvas></canvas><div class=pick></div></div>`).join('');
const kidsPanes = [...$('kv').children].map((box) => ({ box, me: box.querySelector('.me'), ar: box.querySelector('.ar'), cv: box.querySelector('canvas'), pick: box.querySelector('.pick'), bits: [], key: '' })); // bits: confetti, key: what is shown
// A child is through: its own view cheers at once.
function kidsCheer(k) {
  kidsFeel(k, 'yay', performance.now()); k.says = ''; k.done = true; buddyCheer(k.buddy);
  const p = kidsPanes[k.car], w = p.cv.width = p.box.clientWidth, h = p.cv.height = p.box.clientHeight, still = kidsStill(), n = race.kids.length;
  p.bits = Array.from({ length: n > 1 ? 90 : 170 }, (_, i) => ({ x: Math.random() * w, y: still ? Math.random() * h : -Math.random() * h * 0.9, v: h * (0.22 + Math.random() * 0.2), s: h * (0.009 + Math.random() * 0.011), a: Math.random() * TAU, w: 2 + Math.random() * 5, c: ['#ffd23f', '#ff6fa8', '#5fd0ff', '#6fe08c', '#ff8a3c', '#b48cff'][i % 6] }));
  if (still) kidsRain(p, 0);
}
// Everybody is through: the way to the next race.
function kidsParty() {
  navQuiet = performance.now() + 2500;
  $('kp').innerHTML = `<div class="kidrow big">${kidsCard('', kidsIcon('again'), 'Race again', 'a go')}${kidsCard('', kidsIcon('pictures'), 'Pictures')}</div>`;
  const [again, pictures] = $('kp').querySelectorAll('.kid'); again.onclick = () => $('fa').onclick(); pictures.onclick = () => $('fm').onclick();
  again.id = 'kagain'; pictures.id = 'kpictures';
}
function kidsRain(p, dt) {
  const c = p.cv.getContext('2d'), h = p.cv.height; c.clearRect(0, 0, p.cv.width, h);
  for (const b of p.bits) { b.y += b.v * dt; b.a += b.w * dt; c.save(); c.translate(b.x + sin(b.a) * b.s * 2, b.y); c.rotate(b.a); if (b.k) { c.rotate(0.25 * sin(b.a) - b.a); eggBit(c, b); c.restore(); continue; } c.scale(1, 0.35 + 0.65 * abs(cos(b.a * 1.3))); c.fillStyle = b.c; c.fillRect(-b.s, -b.s * 0.6, 2 * b.s, 1.2 * b.s); c.restore(); }
  p.bits = kidsStill() ? [] : p.bits.filter((b) => b.v < 0 ? b.y > -4 * b.s : b.y < h + 40);
}
function kidsPaneRace(p, k, t, dt) {
  const lap = clamp(race.cars[k.car * CAR_N + C_LAPS], 1, race.laps), key = [k.buddy, k.mood, lap, race.laps, k.done, k.eggs].join();
  if (k.mood !== 'happy' && t > k.moodTill) k.mood = 'happy';
  if (k.says) { buddySay(k.buddy, k.says); k.says = ''; }
  if (key !== p.key) {
    p.key = key; p.pick.innerHTML = ''; if (!k.done && p.box.classList.contains('yay')) p.bits = []; p.box.className = 'pane' + (k.done ? ' yay' : '');
    p.me.innerHTML = buddyFace(k.buddy, k.mood) + (k.done ? '<div class=h>You did it!</div>' : '<div>' + Array.from({ length: race.laps > 1 ? race.laps : 0 }, (_, i) => `<i class="${i < lap - 1 ? 'on' : i === lap - 1 ? 'now' : ''}"></i>`).join('') + '</div>') + eggRow(k.eggs);
  }
  p.box.classList.toggle('gift', p.bits.length > 0); p.ar.setAttribute('class', 'ar' + (k.arrow && !paused && !k.done ? k.arrow > 0 ? ' l' : ' r' : ''));
  p.box.classList.toggle('helped', race.kids.length > 1 && seatHelps(k.car) && !k.done && (t - seatHelpedAt < 2000 || Object.keys(NAV_KEYS).some((c) => keyDown.has(c))));
  if (p.bits.length) kidsRain(p, min(dt, 0.05));
}
function kidsPanePick(p, s, i) {
  const face = buddyFace(s.buddy, s.step === 1 || s.step === 4 ? 'yay' : 'happy'), row = seatRow(s), key = [seats.map((x) => [x.step, x.paint]).join(), i, s.step, s.mark, s.buddy, s.car, s.by, optPlanet].join('|');
  if (key === p.key) return; p.key = key; p.me.innerHTML = ''; p.box.className = 'pane pick' + (s.step < 2 ? ' dim' : ''); p.bits = []; p.ar.setAttribute('class', 'ar');
  p.pick.innerHTML = !row.length ? `<div class=ok>${face}<svg viewBox="0 0 60 60" aria-label="Ready"><circle cx="30" cy="30" r="28" fill="#1fa35f"/><path d="M16 31l10 10l19 -21" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` :
    `<div class=ask>${kidsControlPic('', s.by)}${s.step ? face : ''}<div class=h>${KIDS_STEPS[s.step][1]}</div></div><div class="kidrow ${KIDS_STEPS[s.step][0]}">` +
    row.map((c, k) => `<button class="kid ${k === s.mark ? 'cur' : ''}" data-mark=${k} aria-label="${c.name}"${c.by ? ' disabled' : ''}${c.ground ? ` style="--ground:${c.ground}"` : ''}>${c.by ? buddyFace(c.by.buddy) : c.pic}</button>`).join('') + '</div>';
}
$('kv').addEventListener('click', (e) => { // a grown-up with the mouse
  const b = e.target.closest('[data-mark]'); if (!b || !seatPanes()) return; const i = +b.closest('.pane').dataset.seat; seatMark(i, +b.dataset.mark); seatPress(i);
});
// Once a frame, in every state of the game.
function kidsFrame(dt) {
  const t = performance.now(), menu = body.classList.contains('k'), party = body.classList.contains('f'), racing = kidsRacing(), root = document.documentElement.classList, panes = seatPanes();
  wheelPullFrame(); if (!!wheel !== root.contains('wheel')) root.toggle('wheel', !!wheel); if (wheelAsks() !== root.contains('askmotor')) root.toggle('askmotor', wheelAsks());
  if (menu && campScr === 'opt' && optTab === 'kids') kidsTabFrame(); else wheelAskStop();
  if (racing !== root.contains('kids')) root.toggle('kids', racing);
  const shown = 'v' + ((racing && !menu) || panes ? viewCount() : 0); if ($('kv').className !== shown) { $('kv').className = shown; for (const p of kidsPanes) p.key = ''; }
  $('kv').toggleAttribute('data-end', racing && party);
  if ((!kidsSet.on && !racing) || (race && race.names)) return;
  const several = seats.length > 1;
  if ((wheel && (abs(wheel.x) > 0.15 || wheel.gas > 0 || wheel.brake > 0 || wheel.mask)) || (pad && pad.mask)) { kidsHandAt = t; if (racing && !several) race.kids[0].hand = true; }
  const horn = !several && !!((wheel && wheel.on('horn')) || (pad && pad.mask & 0x30 & ~padBits(...Object.keys(padTable())))); // L and R of a pad when nothing else has them
  if (horn && !kidsHornOld) buddySay(kidsBuddy()); kidsHornOld = horn;
  if ((menu && campScr.startsWith('kids')) || (racing && party)) navOn = !panes && !seatJoining();
  if (panes) { seats.forEach((s, i) => { kidsPanes[i].box.style.setProperty('--mine', cPaint(race.paint[i])); kidsPanePick(kidsPanes[i], s, i); }); return; }
  if (menu && campScr === 'kids') {
    const e = $('cg').querySelector('.kid.cur'), id = e ? e.dataset.a : '';
    if (id && id !== kidsMarked) { const [, k, v] = id.split(':'); if (k === 'colour' && race) race.paint[0] = +v; if (k === 'car' && !kidsBusy) { if (+v !== optCar) { optCar = +v; raceNew(raceSeed, true); } race.paint[0] = TH_PAINT[v]; } if (k === 'buddy' && kidsMarked.startsWith('kids:buddy')) buddySay(+v); }
    kidsMarked = id;
  }
  const lost = several ? seats.find((s, i) => seatLost(s) && !(racing && race.cars[i * CAR_N + C_FIN] >= 0)) : null; // who is through needs no control
  if (kidsGone && ((several ? !lost : wheel) || !paused)) { kidsGone = null; if (menu && campScr === 'kidspause') campDraw(); }
  if (!racing) { kidsWheel = false; return; }
  if (several) {
    for (const s of seats) if (!seatLost(s)) s.told = false;
    if (lost && !lost.told && !paused && !party && document.hasFocus()) { lost.told = true; kidsGone = { by: lost.by, seat: seats.indexOf(lost) }; raceHold(); return; }
  } else if (wheel) kidsWheel = true;
  else if (kidsWheel && !paused && !party && document.hasFocus() && !wheelPads().some(wheelMap)) { kidsWheel = false; kidsGone = { by: 'wheel' }; raceHold(); return; }
  if (!paused && !party && raceGo(race)) kidsPlayed += dt;
  race.kids.forEach((k) => { const p = kidsPanes[k.car]; p.box.style.setProperty('--mine', cPaint(race.paint[k.car])); kidsPaneRace(p, k, t, dt); });
}
KEY_ONCE.KeyB = () => { if (kidsSet.on && !(race && race.names)) buddySay(seats.length > 1 ? seats[min(seatHelped, seats.length - 1)].buddy : kidsBuddy()); };
KEY_ONCE.KeyG = () => {
  if (!kidsSet.on || campOn || (race && race.names) || kidsBusy || raceStarting) return;
  if (body.classList.contains('k')) { if (campScr === 'kidsrest') kidsAct('rested'); else if (campScr === 'opt') campAct('optback'); else if (campScr.startsWith('kids')) kidsGrownUps(); }
  else if (body.classList.contains('g')) kidsGrownUps();
};

// ---- the grown-ups' tab
const KIDS_WORDS = { gas: 'Auto gas', items: 'Auto boost, fire', friends: 'Friendly weapons', rescue: 'Back on the road', roads: 'Short, wide roads', arrow: 'Steering arrow', eggs: 'Easter eggs' };
const wheelTurn = (v) => { const p = wheelPads().find(wheelMap); return p && wheelIsG29(p) ? v + '&deg;' : round(v / WHEEL_WAY * 100) + '%'; };
const kidsLevelText = (v) => !v ? 'Off' : v === 10 ? 'All' : v;
const KIDS_ROWS_SET = {
  help: ['Steering help', kidsLevelText], help2: ['Help, player 2', kidsLevelText], help3: ['Help, player 3', kidsLevelText], help4: ['Help, player 4', kidsLevelText], bite: ['Sharp turns at speed', String], speed: ['Game speed', (v) => v + '%'], laps: ['Laps', String], rivals: ['Other cars', (v) => v || 'None'], rest: ['Break after', (v) => v ? v + ' min' : 'Never']
};
const WHEEL_ROWS_SET = { angle: ['Full steering at', wheelTurn], calm: ['Calm middle', (v) => v || 'Off'], motor: ['Motor strength', (v) => v || 'Off'] };
const kidsSlide = (id, kind, k, title, v, lo, hi, text, face = '') => `<label><span>${face}${title}</span><input type=range id=${id} aria-label="${title}" min=${lo} max=${hi} step=1 value=${v} data-${kind}="${k}"><output>${text(v)}</output></label>`;
const kidsHead = (t, btns) => `<div class=r style="align-items:center;gap:6px;min-height:36px"><div class=k style="margin-right:auto">${t}</div>${btns}</div>`;
const KIDS_SMALL = 'font-size:20px;min-height:36px;padding:6px 14px 2px';
function kidsPanel() {
  const help = kidsHead('Kids mode', cBtn('kids:on:1', 'On', kidsSet.on ? 'on' : '', false, KIDS_SMALL) + cBtn('kids:on:0', 'Off: the original game', kidsSet.on ? '' : 'on', false, KIDS_SMALL)) +
    Object.entries(KIDS_ROWS_SET).filter(([k]) => !(+k[4] > max(1, seats.length))).map(([k, [t, text]]) => { const who = seats.length > 1 && k.startsWith('help'); return kidsSlide('ks-' + k, 'kids', k, who && k === 'help' ? 'Help, player 1' : t, kidsSet[k], KIDS_SLIDERS[k][1], KIDS_SLIDERS[k][2], text, who ? seatFace((k[4] || 1) - 1) : ''); }).join('') +
    '<div class=kidsw>' + Object.entries(KIDS_WORDS).map(([k, t]) => `<button data-a="kids:sw:${k}" role=switch aria-checked=${kidsSet[k]} class="${kidsSet[k] ? 'on' : ''}">${t}</button>`).join('') + '</div>' +
    '<div class=d>While a child drives with a wheel or gamepad, the arrow keys are yours: hold one to help.' + (seats.length > 1 ? ' With several players press 1 to ' + seats.length + ' to choose whom.' : '') + ' B makes the sound of the driver.' + (held ? ' <b>This race goes on as it started:</b> Kids mode, laps, other cars, friendly weapons and roads change with the next one.' : '') + '</div>';
  return `<div class="r kidtab"><div class="p col${seats.length > 2 ? ' tight' : ''}">${help}</div><div class="p col">${wheelAsk ? wheelAskPanel() : wheelPanel()}</div></div>`;
}
const wheelBars = '<div class=wbars><span>Steering</span><i class=mid><u id=wbx></u></i><span>Gas</span><i><u id=wbg></u></i><span>Brake</span><i><u id=wbb></u></i></div>';
function wheelPanel() {
  const list = wheelPads(), p = list.find(wheelMap) || list[0], known = p && wheelMap(p), small = (a, t, cls, off) => cBtn(a, t, cls, off, KIDS_SMALL);
  const note = !p ? 'Plug the wheel in, then press one of its buttons.' : !known ? 'This wheel needs its setup first.' : wheelNote;
  return kidsHead(!p ? 'Wheel: none yet' : known && wheelIsG29(p) ? 'Logitech G29' : 'Wheel', small('kids:setup', 'Set up', known || !p ? '' : 'a', !p) + (Object.keys(wheelMaps).length ? small('kids:standard', 'Standard layout') : '')) + wheelBars + (note ? `<div class=c>${note}</div>` : '') +
    Object.entries(WHEEL_ROWS_SET).map(([k, [t, text]]) => kidsSlide('ws-' + k, 'wheel', k, t, wheelSet[k], WHEEL_SLIDERS[k][1], WHEEL_SLIDERS[k][2], text)).join('') +
    `<div class=r style="align-items:center;gap:10px">${small('kids:motor', wheelHid ? 'The motor is ready' : 'Turn the motor on', wheelHid ? '' : wheelSet.motor ? 'a' : '', !!wheelHid)}${small('kids:wheelstart', 'Start values')}</div><div class=d>In a race the motor holds the middle and stops the wheel at full steering. The browser asks for it after every start.</div>` +
    '<div class=d>Right paddle: gas. Left paddle: brake. The pedals work too. Cross: fire. Circle: mine. Square: boost. Triangle: the sound of the driver. Options: pause. In the picture menus turn the wheel and press the right paddle.</div>' +
    '<div class=d style="margin-top:auto">Based on RIFFSHIFT by alexz006, github.com/alexz006/riffshift. Source code of this changed version: github.com/mocraimer/riffshift-kids</div>';
}
function wheelAskPanel() {
  const q = wheelAsk, seen = (k) => q.map[k] ? 'axis ' + (q.map[k].axis ?? q.map[k]) : '';
  return kidsHead('Set up the wheel', cBtn('kids:stop', 'Cancel', '', false, KIDS_SMALL)) + `<div class=h style="font-size:34px;min-height:70px">${q.step + 1}. ${WHEEL_ASK[q.step][1]}</div>` +
    '<div class=wbars id=wraw></div>' + WHEEL_ASK.slice(0, q.step).map(([k]) => `<div class=c>${{ gas: 'Gas pedal', brake: 'Brake pedal', steer: 'Steering' }[k]}: ${seen(k)}</div>`).join('') + '<div class=d>Nothing changes before the last step.</div>';
}
function kidsTabFrame() {
  const names = wheelPads().map((p) => p.id + !!wheelMap(p)).join();
  if (wheelAskFrame() || names !== kidsTabFrame.names) { kidsTabFrame.names = names; campDraw(); }
  const raw = $('wraw');
  if (raw) { const p = wheelPads().find((x) => wheelAsk && x.id === wheelAsk.id); raw.innerHTML = p ? p.axes.map((v, i) => i === WHEEL_HAT ? '' : `<span>Axis ${i}</span><i class=mid><u style="${kidsBar(v)}"></u></i>`).join('') : ''; return; }
  if (!$('wbx')) return;
  $('wbx').style.cssText = kidsBar(wheel ? wheel.x : 0); $('wbg').style.width = (wheel ? wheel.gas : 0) * 100 + '%'; $('wbb').style.width = (wheel ? wheel.brake : 0) * 100 + '%';
}
const kidsBar = (v) => `left:${50 + min(0, clamp(v, -1, 1)) * 50}%;width:${min(1, abs(v)) * 50}%`;
async function kidsTabAct(v, w) {
  if (v === 'on') { kidsSave('on', w === '1'); if (!held) { kidsStep = 0; } }
  else if (v === 'sw') kidsSave(w, !kidsSet[w]);
  else if (v === 'setup') { if (!wheelAskStart()) wheelNote = 'No wheel was found.'; }
  else if (v === 'stop') wheelAskStop();
  else if (v === 'standard') wheelStandard();
  else if (v === 'motor') { if (!wheelSet.motor) wheelSave('motor', WHEEL_SLIDERS.motor[0]); await wheelAllow(); if (!wheelHid) for (const b of document.querySelectorAll('#cg button.motor')) b.textContent = 'Motor is off. Try again'; }
  else if (v === 'wheelstart') for (const k in WHEEL_SLIDERS) wheelSave(k, WHEEL_SLIDERS[k][0]);
  else return;
  if (campScr === 'opt') campDraw();
}
$('cg').addEventListener('input', (e) => {
  const { kids: k, wheel: w } = e.target.dataset, v = e.target.valueAsNumber; if (!k && !w) return;
  if (k) kidsSave(k, v); else wheelSave(w, v);
  e.target.closest('label').querySelector('output').innerHTML = (k ? KIDS_ROWS_SET[k] : WHEEL_ROWS_SET[w])[1](v);
});
