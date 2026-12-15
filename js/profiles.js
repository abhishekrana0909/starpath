// Saved kundli profiles (kept in this browser only).
import { store } from './ui.js';
import { kundli, toUTC } from './astro.js';

export const getProfiles = () => store('profiles') || [];
export function saveProfile(p) {
  const list = getProfiles();
  const dup = list.find((x) => x.n === p.n && x.d === p.d && x.t === p.t);
  const rec = { ...p, id: p.id || (dup && dup.id) || 'p' + Date.now().toString(36) };
  const i = list.findIndex((x) => x.id === rec.id);
  if (i >= 0) list[i] = rec; else list.push(rec);
  store('profiles', list);
  return rec;
}
export function removeProfile(id) { store('profiles', getProfiles().filter((x) => x.id !== id)); }
export function profileDate(p) {
  const [y, m, d] = p.d.split('-').map(Number);
  const [hh, mm] = (p.t || '12:00').split(':').map(Number);
  return toUTC(y, m, d, hh, mm, p.tz);
}
export const profileKundli = (p) => kundli(profileDate(p), p.lat, p.lon);
