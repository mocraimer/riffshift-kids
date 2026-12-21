// Kids mode on the screen: picture menus, the race display, the party, the break and the grown-ups' tab.
const KIDS_STEPS = [['buddy', 'Who drives?'], ['place', 'Where to?'], ['car', 'Which car?'], ['colour', 'What colour?']];
const KIDS_ICON = {
  play: '<path d="M34 20l58 40l-58 40z"/>', again: '<path d="M60 22a38 38 0 1 1 -34 21" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M64 2v42l-30 -21z"/>',
  pictures: '<rect x="16" y="16" width="38" height="38" rx="7"/><rect x="66" y="16" width="38" height="38" rx="7"/><rect x="16" y="66" width="38" height="38" rx="7"/><rect x="66" y="66" width="38" height="38" rx="7"/>'
};
// a wheel with two paddles: the right one lit as the way to choose, or the whole of it cut off
const kidsWheelPic = (cls) => `<svg class="how ${cls}" viewBox="0 0 150 110" fill="none" stroke-linecap="round" aria-hidden=true><circle cx="75" cy="55" r="38" stroke="#dfe4ff" stroke-width="12"/><path d="M42 55h22M86 55h22M75 66v22" stroke="#dfe4ff" stroke-width="10"/><circle cx="75" cy="55" r="13" fill="#dfe4ff"/>
  <path d="M17 34q-8 20 0 40" stroke="#6b75ad" stroke-width="13"/><path class=lit d="M133 34q8 20 0 40" stroke="#ffcb39" stroke-width="15"/>${cls === 'gone' ? '<path d="M24 98L126 12" stroke="#18141e" stroke-width="22"/><path d="M24 98L126 12" stroke="#ff5a4d" stroke-width="12"/>' : ''}</svg>`;
const kidsIcon = (k) => `<svg class=pic viewBox="0 0 120 120" fill="currentColor" aria-hidden=true>${KIDS_ICON[k]}</svg>`;
const kidsCard = (act, inner, label, cls = '', style = '') => `<button class="kid ${cls}"${act ? ` data-a="${act}"` : ''} aria-label="${label}"${style ? ` style="${style}"` : ''}>${inner}</button>`;
const kidsGrownBtn = '<button class=grown data-a="kids:grown">Grown-ups <span class=kc>G</span></button>';
let kidsStep = 0, kidsBusy = false, kidsWheel = false, kidsGone = false; // kidsWheel: a wheel drives this race, kidsGone: it was unplugged
const kidsBuddy = () => kidsSet.buddy % BUDDIES.length;
const kidsHome = (other) => !kidsSet.on ? other : kidsTired() ? 'kidsrest' : 'kids';
const kidsCars = () => raceCars(optPlanet).slice(0, 6);
const kidsCarPic = (t) => campTh[t] ? `<img src="${campTh[t]}" alt="">` : cCar(t, 150, CAR_COL[t]);
// what was chosen so far
const kidsTrail = () => '<div class=trail>' + KIDS_STEPS.map(([k], i) => i >= kidsStep ? `<i class="${i === kidsStep ? 'now' : ''}"></i>` :
  `<span>${k === 'buddy' ? buddyFace(kidsBuddy()) : k === 'place' ? planetIcon(optPlanet, 54, false) : kidsCarPic(optCar)}</span>`).join('') + '</div>';
const KIDS_ROWS = {
  buddy: () => BUDDIES.map((b, k) => kidsCard('kids:buddy:' + k, buddyFace(k), b.name, k === kidsBuddy() ? 'a' : '', `--ground:${b.ground}`)),
  place: () => PLANETS.map((p, k) => kidsCard('kids:place:' + k, planetIcon(k, 132, false), p.name, k === optPlanet ? 'a' : '', `--ground:${p.col[0]}`)),
  car: () => kidsCars().map((t) => kidsCard('kids:car:' + t, kidsCarPic(t), CAR_TYPES[t].name, t === optCar ? 'a' : '')),
  colour: () => PAINTS.map((_, k) => kidsCard('kids:colour:' + k, '', 'Colour ' + (k + 1), k === optPaint ? 'a' : '', `--ground:${cPaint(k)}`))
};
function kidsDraw(s) {
  if (s === 'kidspause') return kidsGrownBtn + (kidsGone ? `<div class=gone>${kidsWheelPic('gone')}<div class=h>The wheel is unplugged</div></div>` : '') + `<div class="kidrow big">${kidsCard('resume', kidsIcon('play'), 'Drive on', 'a go')}${kidsCard('kids:home', kidsIcon('pictures'), 'Pictures')}</div>`;
  if (s === 'kidsrest') return '<button class=grown data-a="kids:rested">Play on <span class=kc>G</span></button>' + `<div class=rest>${buddyFace(kidsBuddy(), 'sleep')}<div class=h>Time for a break</div></div>`;
  const [step, ask] = KIDS_STEPS[kidsStep]; $('cb').style.opacity = kidsStep < 2 ? 0.85 : 0.1; orbOff = 0;
  return kidsGrownBtn + `<div class=kidtop>${kidsStep ? '<button class="grown bk" data-a="kids:back" aria-label="Back">&lsaquo;</button>' : ''}${kidsTrail()}<div class=h>${ask}</div>${kidsWheelPic('')}</div><div class="kidrow ${step}">${KIDS_ROWS[step]().join('')}</div>`;
}
// A new row marks its chosen picture. The short rest keeps one long press from picking twice.
function kidsGo(step) { kidsStep = step; navName = ''; navMark(null); campDraw(); navQuiet = max(navQuiet, performance.now() + 350); }
async function kidsOpen() { held = paused = false; heldMark(); kidsStep = 0; raceSeed = kidsSet.on ? kidsSeed() : optSeed; await raceNew(raceSeed, true); if (kidsSet.on) campThumbs(); campShow(kidsHome('main')); if (!kidsSet.on) setShow(); }
function kidsGrownUps() {
  if (body.classList.contains('g') && !body.classList.contains('f')) raceHold();
  optTab = 'kids'; optFrom = held ? 'pause' : 'main'; campShow('opt');
}
// From the options to where they were opened, or to the home of the mode that is on now.
function kidsBack(from) {
  wheelAskStop();
  if (held) return campShow(kidsRacing() ? 'kidspause' : 'pause');
  if (kidsSet.on || (from === 'main' && track !== tracks.get(tkey(raceSeed)))) return kidsOpen();
  campShow(from);
}
async function kidsAct(v, w) {
  if (kidsBusy) return; kidsBusy = true;
  try {
    if (v === 'buddy') { kidsSave('buddy', +w); buddySay(+w); kidsGo(1); }
    else if (v === 'place') { optPlanet = +w; keep('scrapPlanet', optPlanet); carFit(); kidsSave('seed', (kidsSet.seed + 1) % KIDS_SEEDS.length); raceSeed = kidsSeed(); await raceNew(raceSeed, true); campThumbs(); kidsGo(2); }
    else if (v === 'car') { optCar = +w; keep('scrapCar', optCar); await raceNew(raceSeed, true); kidsGo(3); }
    else if (v === 'colour') { $('cp').children[+w].onclick(); await raceStart(); }
    else if (v === 'back') { if (kidsStep) kidsGo(kidsStep - 1); }
    else if (v === 'home') await kidsOpen();
    else if (v === 'grown') kidsGrownUps();
    else if (v === 'rested') { kidsPlayed = 0; await kidsOpen(); }
    else kidsTabAct(v, w);
  } finally { kidsBusy = false; }
}

// ---- the race display and the finish
let kidsHud = '', kidsBits = [], kidsCv = null, kidsHornOld = false, kidsMarked = '';
const kidsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function kidsParty() {
  kidsFeel('yay', performance.now()); kidsSays = ''; navQuiet = performance.now() + 2500;
  $('kp').innerHTML = `<canvas></canvas><div class=stagebox>${buddyFace(kidsBuddy(), 'yay')}<div class=h>You did it!</div><div class="kidrow big">${kidsCard('', kidsIcon('again'), 'Race again', 'a go')}${kidsCard('', kidsIcon('pictures'), 'Pictures')}</div></div>`;
  const [again, pictures] = $('kp').querySelectorAll('.kid'); again.onclick = () => $('fa').onclick(); pictures.onclick = () => $('fm').onclick();
  again.id = 'kagain'; pictures.id = 'kpictures';
  const cv = kidsCv = $('kp').querySelector('canvas'), w = cv.width = innerWidth, h = cv.height = innerHeight, still = kidsStill();
  kidsBits = Array.from({ length: 170 }, (_, i) => ({ x: Math.random() * w, y: still ? Math.random() * h : -Math.random() * h * 0.9, v: h * (0.22 + Math.random() * 0.2), s: h * (0.009 + Math.random() * 0.011), a: Math.random() * TAU, w: 2 + Math.random() * 5, c: ['#ffd23f', '#ff6fa8', '#5fd0ff', '#6fe08c', '#ff8a3c', '#b48cff'][i % 6] }));
  if (still) kidsRain(0);
  buddyCheer(kidsBuddy());
}
function kidsRain(dt) {
  const c = kidsCv.getContext('2d'), h = kidsCv.height; c.clearRect(0, 0, kidsCv.width, h);
  for (const b of kidsBits) { b.y += b.v * dt; b.a += b.w * dt; c.save(); c.translate(b.x + sin(b.a) * b.s * 2, b.y); c.rotate(b.a); c.scale(1, 0.35 + 0.65 * abs(cos(b.a * 1.3))); c.fillStyle = b.c; c.fillRect(-b.s, -b.s * 0.6, 2 * b.s, 1.2 * b.s); c.restore(); }
  kidsBits = kidsStill() ? [] : kidsBits.filter((b) => b.y < h + 40);
}
// Once a frame, in every state of the game.
function kidsFrame(dt) {
  const t = performance.now(), menu = body.classList.contains('k'), party = body.classList.contains('f'), racing = kidsRacing(), root = document.documentElement.classList;
  wheelPullFrame(); if (!!wheel !== root.contains('wheel')) root.toggle('wheel', !!wheel);
  if (menu && campScr === 'opt' && optTab === 'kids') kidsTabFrame(); else wheelAskStop();
  if (racing !== root.contains('kids')) root.toggle('kids', racing);
  if ((!kidsSet.on && !racing) || (race && race.names)) return;
  if ((wheel && (abs(wheel.x) > 0.15 || wheel.gas > 0 || wheel.brake > 0 || wheel.mask)) || (pad && pad.mask)) { kidsHandAt = t; if (racing) kidsHand = true; }
  const horn = !!((wheel && wheel.on('horn')) || (pad && pad.mask & 0x30 & ~padBits(...Object.keys(padTable())))); // L and R of a pad when nothing else has them
  if (horn && !kidsHornOld) buddySay(kidsBuddy()); kidsHornOld = horn;
  if ((menu && campScr.startsWith('kids')) || (racing && party)) navOn = true;
  if (menu && campScr === 'kids') {
    const e = $('cg').querySelector('.kid.cur'), id = e ? e.dataset.a : '';
    if (id && id !== kidsMarked) { const [, k, v] = id.split(':'); if (k === 'colour' && race) race.paint[0] = +v; if (k === 'car' && !kidsBusy) { if (+v !== optCar) { optCar = +v; raceNew(raceSeed, true); } race.paint[0] = TH_PAINT[v]; } if (k === 'buddy' && kidsMarked.startsWith('kids:buddy')) buddySay(+v); }
    kidsMarked = id;
  }
  if (kidsGone && (wheel || !paused)) { kidsGone = false; if (menu && campScr === 'kidspause') campDraw(); }
  if (!racing) { kidsWheel = false; return; }
  if (wheel) kidsWheel = true;
  else if (kidsWheel && !paused && !party && document.hasFocus() && !wheelPads().some(wheelMap)) { kidsWheel = false; kidsGone = true; raceHold(); return; }
  if (!paused && !party && raceGo(race)) kidsPlayed += dt;
  if (kidsMood !== 'happy' && t > kidsMoodTill) kidsMood = 'happy';
  if (kidsSays) { buddySay(kidsBuddy(), kidsSays); kidsSays = ''; }
  const lap = clamp(race.cars[me * CAR_N + C_LAPS], 1, race.laps), key = [kidsBuddy(), kidsMood, lap, race.laps].join();
  if (key !== kidsHud) { kidsHud = key; $('kb').innerHTML = buddyFace(kidsBuddy(), kidsMood) + '<div>' + Array.from({ length: race.laps > 1 ? race.laps : 0 }, (_, i) => `<i class="${i < lap - 1 ? 'on' : i === lap - 1 ? 'now' : ''}"></i>`).join('') + '</div>'; }
  $('ka').className = kidsArrow && !paused && !party ? kidsArrow > 0 ? 'l' : 'r' : '';
  if (party && kidsBits.length) kidsRain(min(dt, 0.05));
}
KEY_ONCE.KeyB = () => { if (kidsSet.on && !(race && race.names)) buddySay(kidsBuddy()); };
KEY_ONCE.KeyG = () => {
  if (!kidsSet.on || campOn || (race && race.names) || kidsBusy || raceStarting) return;
  if (body.classList.contains('k')) { if (campScr === 'kidsrest') kidsAct('rested'); else if (campScr === 'opt') campAct('optback'); else if (campScr.startsWith('kids')) kidsGrownUps(); }
  else if (body.classList.contains('g')) kidsGrownUps();
};

// ---- the grown-ups' tab
const KIDS_WORDS = { gas: 'Auto gas', items: 'Auto boost, fire', friends: 'Friendly weapons', rescue: 'Back on the road', roads: 'Short, wide roads', arrow: 'Steering arrow' };
const wheelTurn = (v) => { const p = wheelPads().find(wheelMap); return p && wheelIsG29(p) ? round(v * 4.5) + '&deg;' : v + '%'; };
const KIDS_ROWS_SET = {
  help: ['Steering help', (v) => !v ? 'Off' : v === 10 ? 'All' : v], speed: ['Game speed', (v) => v + '%'], laps: ['Laps', String], rivals: ['Other cars', (v) => v || 'None'], rest: ['Break after', (v) => v ? v + ' min' : 'Never']
};
const WHEEL_ROWS_SET = { range: ['Turn for full steering', wheelTurn, WHEEL_RANGE], soft: ['Calm middle', (v) => v || 'Off', WHEEL_SOFT], pull: ['Pull to the middle', (v) => v || 'Off', WHEEL_PULL] };
const kidsSlide = (id, kind, k, title, v, lo, hi, text) => `<label><span>${title}</span><input type=range id=${id} aria-label="${title}" min=${lo} max=${hi} step=1 value=${v} data-${kind}="${k}"><output>${text(v)}</output></label>`;
const kidsHead = (t, btns) => `<div class=r style="align-items:center;gap:6px;min-height:36px"><div class=k style="margin-right:auto">${t}</div>${btns}</div>`;
const KIDS_SMALL = 'font-size:20px;min-height:36px;padding:6px 14px 2px';
function kidsPanel() {
  const help = kidsHead('Kids mode', cBtn('kids:on:1', 'On', kidsSet.on ? 'on' : '', false, KIDS_SMALL) + cBtn('kids:on:0', 'Off: the original game', kidsSet.on ? '' : 'on', false, KIDS_SMALL)) +
    Object.entries(KIDS_ROWS_SET).map(([k, [t, text]]) => kidsSlide('ks-' + k, 'kids', k, t, kidsSet[k], KIDS_SLIDERS[k][1], KIDS_SLIDERS[k][2], text)).join('') +
    '<div class=kidsw>' + Object.entries(KIDS_WORDS).map(([k, t]) => `<button data-a="kids:sw:${k}" role=switch aria-checked=${kidsSet[k]} class="${kidsSet[k] ? 'on' : ''}">${t}</button>`).join('') + '</div>' +
    '<div class=d>While a child drives with a wheel or gamepad, the arrow keys are yours: hold one to help. B makes the sound of the driver.' + (held ? ' <b>This race goes on as it started:</b> Kids mode, laps, other cars, friendly weapons and roads change with the next one.' : '') + '</div>';
  return `<div class="r kidtab"><div class="p col">${help}</div><div class="p col">${wheelAsk ? wheelAskPanel() : wheelPanel()}</div></div>`;
}
const wheelBars = '<div class=wbars><span>Steering</span><i class=mid><u id=wbx></u></i><span>Gas</span><i><u id=wbg></u></i><span>Brake</span><i><u id=wbb></u></i></div>';
function wheelPanel() {
  const list = wheelPads(), p = list.find(wheelMap) || list[0], known = p && wheelMap(p), small = (a, t, cls, off) => cBtn(a, t, cls, off, KIDS_SMALL);
  const note = !p ? 'Plug the wheel in, then press one of its buttons.' : !known ? 'This wheel needs its setup first.' : wheelNote;
  return kidsHead(!p ? 'Wheel: none yet' : known && wheelIsG29(p) ? 'Logitech G29' : 'Wheel', small('kids:setup', 'Set up', known || !p ? '' : 'a', !p) + (Object.keys(wheelMaps).length ? small('kids:standard', 'Standard layout') : '')) + wheelBars + (note ? `<div class=c>${note}</div>` : '') +
    Object.entries(WHEEL_ROWS_SET).map(([k, [t, text, [lo, hi]]]) => kidsSlide('ws-' + k, 'wheel', k, t, wheelSet[k], lo, hi, text)).join('') +
    `<div class=r style="align-items:center;gap:10px">${small('kids:pull', wheelHid ? 'The pull is ready' : 'Turn the pull on', wheelHid ? '' : wheelSet.pull ? 'a' : '', !!wheelHid)}<span class=d>${wheelHid ? 'It works only while a race runs.' : 'The browser asks once which wheel it may move.'}</span></div>` +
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
  else if (v === 'pull') { if (!wheelSet.pull) wheelSave('pull', WHEEL_PULL_START); await wheelAllow(); }
  else return;
  if (campScr === 'opt') campDraw();
}
$('cg').addEventListener('input', (e) => {
  const { kids: k, wheel: w } = e.target.dataset, v = e.target.valueAsNumber; if (!k && !w) return;
  if (k) kidsSave(k, v); else wheelSave(w, v);
  e.target.closest('label').querySelector('output').innerHTML = (k ? KIDS_ROWS_SET[k] : WHEEL_ROWS_SET[w])[1](v);
});
