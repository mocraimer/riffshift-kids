// Every child finishes on every circuit of Kids mode with the settings a new player gets: node test/kids-races.test.mjs
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { kidsLoad, random, drive, CHILDREN } from './kids-drive.mjs';
import { PLANETS } from '../../server/sim.mjs';
const race = ({ planet, seed, child, help }) => { const kids = kidsLoad(help === undefined ? {} : { help }), { laps, rivals } = kids.kidsSet, r = drive(kids, { planet, seed, child: CHILDREN[child](random(seed)), laps, bots: rivals }); return { name: `${PLANETS[planet].name} ${seed} ${child}`, time: r.time, stand: r.stand }; };
if (!isMainThread) parentPort.on('message', (job) => parentPort.postMessage(race(job)));
else {
  let bad = 0; const check = (ok, name, note = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}  ${note}`); if (!ok) bad++; };
  const jobs = PLANETS.flatMap((_, planet) => kidsLoad().SEEDS.flatMap((seed) => Object.keys(CHILDREN).map((child) => ({ planet, seed, child })))), none = ['holds left', 'weaves'].map((child) => ({ planet: 0, seed: kidsLoad().SEEDS[0], child, help: 0 }));
  const all = [...none, ...jobs], rows = []; let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, () => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url)), more = () => { const at = next++; if (at >= all.length) return w.terminate().then(ok); w.once('message', (r) => { rows[at] = r; more(); }); w.postMessage(all[at]); };
    w.on('error', no); more();
  })));
  const helped = rows.slice(none.length), lost = helped.filter((r) => !r.time || r.stand >= 8); lost.forEach((r) => console.log('     ', r.name, r.time, r.stand));
  check(rows.slice(0, none.length).some((r) => !r.time), 'without help there are children who do not finish');
  check(helped.length === 90 && !lost.length, 'with it every child finishes on every circuit', `${helped.length - lost.length}/${helped.length}, slowest ${Math.max(...helped.map((r) => r.time)).toFixed(0)} s, longest stand ${Math.max(...helped.map((r) => r.stand)).toFixed(1)} s`);
  process.exit(bad ? 1 : 0);
}
