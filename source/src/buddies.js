// The children's drivers: six faces drawn for this version, their moods and their voices.
// Moods: happy, wow (gift, boost), oops (bump, fall), yay (finish), sleep (break).
const buddyInk = '#241a2e';
const buddyEyes = (mood, ink, x = 19, y = 62) => [60 - x, 60 + x].map((cx, i) => {
  const line = (d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (mood === 'yay') return line(`M${cx - 8} ${y + 3}q8 -12 16 0`);
  if (mood === 'sleep') return line(`M${cx - 8} ${y}q8 8 16 0`);
  if (mood === 'oops') return line(i ? `M${cx + 7} ${y - 7}l-13 7l13 7` : `M${cx - 7} ${y - 7}l13 7l-13 7`);
  const r = mood === 'wow' ? 11 : 8.5;
  return `<circle cx="${cx}" cy="${y}" r="${r}" fill="${ink === '#fff' ? '#fff' : buddyInk}"/>` + (ink === '#fff' ? `<circle cx="${cx}" cy="${y}" r="${r * 0.62}" fill="${buddyInk}"/>` : '') + `<circle cx="${cx + 3}" cy="${y - 3.5}" r="${r * 0.32}" fill="#fff"/>`;
}).join('');
const buddyMouth = (mood, y = 82, ink = buddyInk) => mood === 'yay' ? `<path d="M46 ${y - 3}h28q-1 19 -14 19t-14 -19z" fill="#7c1f35"/><path d="M52 ${y + 10}q8 -7 16 0q-3 6 -8 6t-8 -6z" fill="#ff8296"/>`
  : mood === 'wow' ? `<ellipse cx="60" cy="${y + 4}" rx="7.500" ry="9.500" fill="#7c1f35"/><ellipse cx="60" cy="${y + 9}" rx="4.500" ry="3.500" fill="#ff8296"/>`
  : `<path d="${mood === 'oops' ? `M49 ${y + 5}q5.500 -8 11 0t11 0` : mood === 'sleep' ? `M55 ${y + 2}q5 4 10 0` : `M48 ${y}q12 13 24 0`}" fill="none" stroke="${ink}" stroke-width="4.500" stroke-linecap="round"/>`;
const buddyCheeks = (col, y = 76, x = 31) => `<ellipse cx="${60 - x}" cy="${y}" rx="8" ry="5.500" fill="${col}"/><ellipse cx="${60 + x}" cy="${y}" rx="8" ry="5.500" fill="${col}"/>`;
const buddyShine = '<path d="M27 50q8 -22 30 -24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>';
// voice: notes [start s, from Hz, to Hz, length s], wave and lowpass Hz; growl: tremble per second
const BUDDIES = [
  { name: 'Panda', shine: true, ground: '#4fae6b', voice: { wave: 'triangle', low: 1500, notes: [[0, 330, 430, 0.15], [0.19, 400, 270, 0.24]] },
    draw: (m) => `<circle cx="23" cy="29" r="17" fill="#2b2733"/><circle cx="97" cy="29" r="17" fill="#2b2733"/><ellipse cx="60" cy="65" rx="48" ry="44" fill="#fbf8f2"/><path d="M14 78q14 31 46 31t46 -31q-12 20 -46 20t-46 -20z" fill="#d9d4e2"/>
      <ellipse cx="39" cy="62" rx="14.500" ry="18" fill="#2b2733" transform="rotate(24 39 62)"/><ellipse cx="81" cy="62" rx="14.500" ry="18" fill="#2b2733" transform="rotate(-24 81 62)"/>${buddyEyes(m, '#fff', 20, 61)}${buddyCheeks('#ffb3bd', 84, 34)}<path d="M52 74h16q-2 8 -8 8t-8 -8z" fill="#2b2733"/>${buddyMouth(m, 88)}` },
  { name: 'Bunny', shine: true, ground: '#ff9db0', voice: { wave: 'square', low: 2600, notes: [[0, 900, 1350, 0.08], [0.12, 1000, 1500, 0.08], [0.24, 1150, 1700, 0.1]] },
    draw: (m) => `<g fill="#f4f1ff"><ellipse cx="39" cy="27" rx="13" ry="30" transform="rotate(-10 39 27)"/><ellipse cx="81" cy="27" rx="13" ry="30" transform="rotate(${m === 'oops' ? 48 : 10} 81 40)"/></g><g fill="#ff9db0"><ellipse cx="39" cy="29" rx="6" ry="21" transform="rotate(-10 39 29)"/><ellipse cx="81" cy="29" rx="6" ry="21" transform="rotate(${m === 'oops' ? 48 : 10} 81 40)"/></g>
      <ellipse cx="60" cy="72" rx="43" ry="39" fill="#fffdff"/><path d="M19 84q12 27 41 27t41 -27q-12 17 -41 17t-41 -17z" fill="#dcd6f2"/>${buddyEyes(m, buddyInk, 19, 66)}${buddyCheeks('#ffc0cc', 82)}<path d="M54 77h12q-1.500 6 -6 6t-6 -6z" fill="#ff6f8c"/>${buddyMouth(m, 88)}${m === 'happy' ? '<path d="M54.500 93h11v8q0 2 -2 2h-7q-2 0 -2 -2z" fill="#fff" stroke="#b9b0d6" stroke-width="1.500"/><path d="M60 93v10" stroke="#b9b0d6" stroke-width="1.500"/>' : ''}` },
  { name: 'Lion', shine: true, ground: '#4aa7e0', voice: { wave: 'sawtooth', low: 700, growl: 27, notes: [[0, 130, 210, 0.2], [0.18, 210, 95, 0.5]] },
    draw: (m) => `<g fill="#c4571a">${Array.from({ length: 12 }, (_, i) => `<circle cx="${(60 + 42 * Math.cos(i * Math.PI / 6)).toFixed(1)}" cy="${(62 + 41 * Math.sin(i * Math.PI / 6)).toFixed(1)}" r="16"/>`).join('')}</g><circle cx="60" cy="62" r="44" fill="#e0792a"/>
      <circle cx="30" cy="33" r="11" fill="#ffc857"/><circle cx="90" cy="33" r="11" fill="#ffc857"/><circle cx="30" cy="34" r="5.500" fill="#c4571a"/><circle cx="90" cy="34" r="5.500" fill="#c4571a"/><ellipse cx="60" cy="65" rx="36" ry="34" fill="#ffc857"/>${buddyEyes(m, buddyInk, 17, 58)}${buddyCheeks('#ff9f5a', 72, 27)}
      <ellipse cx="60" cy="82" rx="18" ry="14" fill="#fff0cf"/><path d="M51 70h18q-2 9 -9 9t-9 -9z" fill="#7a3517"/>${buddyMouth(m, 83)}` },
  { name: 'Fairy', ground: '#7a63d8', voice: { wave: 'sine', low: 6000, notes: [[0, 1568, 1568, 0.12], [0.09, 1976, 1976, 0.12], [0.18, 2349, 2349, 0.14], [0.28, 3136, 3136, 0.3]] },
    draw: (m) => `<g fill="#bff4ff" stroke="#fff" stroke-width="2" opacity=".92"><path d="M34 70Q-8 58 4 24Q30 18 44 56z"/><path d="M86 70Q128 58 116 24Q90 18 76 56z"/><path d="M36 78Q2 82 12 108Q34 112 46 88z"/><path d="M84 78Q118 82 108 108Q86 112 74 88z"/></g>
      <path d="M24 66Q20 20 60 20T96 66Q98 92 88 98H32Q22 92 24 66z" fill="#3fc9a5"/><path d="M27 62l-11 -7q2 15 13 19zM93 62l11 -7q-2 15 -13 19z" fill="#f2b98f"/><ellipse cx="60" cy="68" rx="32" ry="33" fill="#f8c9a2"/><path d="M27 62Q26 32 60 30T93 62Q82 44 66 42Q50 56 27 62z" fill="#3fc9a5"/>
      <g fill="#ff7fb2"><circle cx="38" cy="29" r="6"/><circle cx="49" cy="24" r="6"/><circle cx="47" cy="35" r="6"/><circle cx="36" cy="39" r="6"/></g><circle cx="43" cy="32" r="4.500" fill="#ffe36b"/>${buddyEyes(m, buddyInk, 14, 68)}${buddyCheeks('#ff9f94', 80, 22)}${buddyMouth(m, 85)}<path d="M100 8l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3z" fill="#fff6b0"/>` },
  { name: 'Princess', ground: '#f0a126', voice: { wave: 'triangle', low: 3400, notes: [[0, 784, 784, 0.12], [0.13, 784, 784, 0.1], [0.24, 1047, 1047, 0.34]] },
    draw: (m) => `<path d="M22 70Q18 30 60 30T98 70L104 112H16z" fill="#5b2f22"/><path d="M28 118Q30 98 60 98T92 118z" fill="#ff6fa8"/><path d="M46 100q14 13 28 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 7" stroke-linecap="round"/><ellipse cx="60" cy="69" rx="33" ry="33" fill="#c98556"/><path d="M27 66Q28 38 60 38T93 66Q80 60 60 47Q42 60 27 66z" fill="#5b2f22"/>
      <path d="M33 39L28 10L45 23L60 4L75 23L92 10L87 39Q60 31 33 39z" fill="#ffd84a" stroke="#c98a12" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="25" r="5" fill="#ff4f7e"/><circle cx="42" cy="29" r="3.500" fill="#5fd0ff"/><circle cx="78" cy="29" r="3.500" fill="#5fd0ff"/><circle cx="28" cy="10" r="3.500" fill="#fff3b8"/><circle cx="60" cy="4" r="3.500" fill="#fff3b8"/><circle cx="92" cy="10" r="3.500" fill="#fff3b8"/>
      ${buddyEyes(m, buddyInk, 14, 69)}${buddyCheeks('#e8745f', 81, 22)}${buddyMouth(m, 86)}<circle cx="27" cy="84" r="4" fill="#ffd84a"/><circle cx="93" cy="84" r="4" fill="#ffd84a"/>` },
  { name: 'Robot', ground: '#e2603e', voice: { wave: 'square', low: 2200, notes: [[0, 523, 523, 0.09], [0.12, 784, 784, 0.09], [0.24, 392, 392, 0.09], [0.36, 1047, 1047, 0.13]] },
    draw: (m) => `<path d="M60 26V10" stroke="#8fa0b8" stroke-width="5"/><circle cx="60" cy="9" r="7" fill="${m === 'oops' ? '#ff5a4d' : m === 'sleep' ? '#5b6a86' : '#ffe14d'}"/><rect x="5" y="50" width="14" height="30" rx="5" fill="#66789a"/><rect x="101" y="50" width="14" height="30" rx="5" fill="#66789a"/>
      <rect x="14" y="24" width="92" height="84" rx="22" fill="#b9c8dc"/><path d="M14 84v2q0 22 22 22h48q22 0 22 -22v-2q-4 14 -22 14H36q-18 0 -22 -14z" fill="#8c9db8"/><rect x="24" y="37" width="72" height="58" rx="15" fill="#16243c"/><g transform="translate(0 -4)">${buddyEyes(m, '#6ff2ff', 17, 60).replaceAll(buddyInk, '#6ff2ff')}${buddyMouth(m, 79, '#6ff2ff').replaceAll('#7c1f35', '#6ff2ff')}</g>` }
];
const buddyFace = (k, mood = 'happy') => { const b = BUDDIES[k]; return `<svg class="bud ${mood}" viewBox="-4 -4 128 124" role="img" aria-label="${b.name}">${b.draw(mood)}${mood !== 'sleep' && b.shine ? buddyShine : ''}</svg>`; };
// The own sound of a driver. A gift lifts it, a bump lowers it and turns it round.
const buddySay = (k, mood) => buddyPlay(BUDDIES[k].voice, mood);
function buddyPlay(v, mood = 'happy') {
  if (!optSound) return; audioStart(); if (!AC) return;
  const up = { wow: 1.2, oops: 0.75, yay: 1.12 }[mood] || 1, t0 = AC.currentTime + 0.01;
  const low = AC.createBiquadFilter(), all = AC.createGain(); low.type = 'lowpass'; low.frequency.value = v.low * up; low.connect(all); all.connect(aFxB); all.gain.value = v.wave === 'sine' || v.wave === 'triangle' ? 0.34 : 0.2;
  for (const [at, from, to, len] of v.notes) {
    const o = AC.createOscillator(), g = AC.createGain(), t = t0 + at, [a, b] = mood === 'oops' ? [max(from, to), min(from, to)] : [from, to];
    o.type = v.wave; o.frequency.setValueAtTime(a * up, t); o.frequency.exponentialRampToValueAtTime(b * up, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.02); g.gain.setValueAtTime(1, t + len * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (v.growl) { const w = AC.createOscillator(), d = AC.createGain(); w.frequency.value = v.growl; d.gain.value = 0.45; w.connect(d); d.connect(g.gain); w.start(t); w.stop(t + len); }
    o.connect(g); g.connect(low); o.start(t); o.stop(t + len + 0.02);
  }
}
// The finish: a rising chord over clapping hands, then the driver.
function buddyCheer(k) {
  if (!optSound) return; audioStart(); if (!AC) return;
  const t0 = AC.currentTime + 0.02;
  [523, 659, 784, 1047].forEach((hz, i) => { for (const m of [1, 1.5]) {
    const o = AC.createOscillator(), g = AC.createGain(), t = t0 + i * 0.14, len = i === 3 ? 0.9 : 0.22; o.type = 'triangle'; o.frequency.value = hz * m;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(m === 1 ? 0.26 : 0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(aFxB); o.start(t); o.stop(t + len + 0.02);
  } });
  for (let i = 0; i < 70; i++) {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = t0 + 0.1 + 2.6 * i / 70 + Math.random() * 0.05; s.buffer = aNoise; f.type = 'bandpass'; f.frequency.value = 1100 + Math.random() * 1500; f.Q.value = 1.4;
    g.gain.setValueAtTime(0.3 * (1 - i / 90), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(f); f.connect(g); g.connect(aFxB); s.start(t, Math.random(), 0.06);
  }
  setTimeout(() => buddySay(k, 'yay'), 900);
}
