import { buildYear } from '../js/festivals.js';
const delhi = { lat: 28.6139, lon: 77.2090, tz: 5.5 };
const t0 = performance.now();
const Y = buildYear(2026, delhi);
console.log('build ms', Math.round(performance.now() - t0), ' events', Y.list.length);
const want = { gudi: '2026-3-19', ramnavami: '2026-3-26', hanuman: '2026-4-2', akshaya: '2026-4-19', buddha: '2026-5-1', rath: '2026-7-16', guru: '2026-7-29', raksha: '2026-8-28', janma: '2026-9-4', ganesh: '2026-9-14', navratri: '2026-10-11', dussehra: '2026-10-20', karwa: '2026-10-29', dhanteras: '2026-11-6', diwali: '2026-11-8', govardhan: '2026-11-9', bhaidooj: '2026-11-11', chhath: '2026-11-15', kartik: '2026-11-24', vasant: '2026-1-23', shivaratri: '2026-2-15', holika: '2026-3-3', holi: '2026-3-4', sank9: '2026-1-14', lohri: '2026-1-13' };
for (const [k, v] of Object.entries(want)) {
  const e = Y.list.find((x) => x.k === k);
  const got = e ? `${e.y}-${e.m}-${e.d}` : '-';
  console.log(k.padEnd(10), got.padEnd(11), got === v ? 'OK' : '<< expected ~' + v);
}
console.log('Ekadashi sample:', Y.list.filter((x) => x.k === 'ek').slice(0, 6).map((x) => `${x.m}/${x.d} ${x.n[0]}`).join(' | '));
const dev = Y.list.find((x) => x.n[0].startsWith('Devutthana')); console.log('Devutthana', dev && `${dev.y}-${dev.m}-${dev.d}`, '(expected 2026-11-20)');
console.log('Sankrantis', Y.sank.map((s) => s.rashi + ':' + s.time.toISOString().slice(5, 16)).join(' '));
console.log('Ingress', Y.ingress.map((s) => `${s.id} ${s.from}->${s.to} ${s.time.toISOString().slice(0, 10)}`).join(' | '));
console.log('Vakri', Y.vakri.map((s) => `${s.id} ${s.retro ? 'R' : 'D'} ${s.time.toISOString().slice(0, 10)}`).join(' | '));
console.log('Eclipses', Y.eclipses.map((e) => `${e.type} ${e.kind} ${e.time.toISOString().slice(0, 10)} vis=${e.visible}`).join(' | '));
