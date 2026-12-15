// Doshas, yogas, Sade Sati periods, gems and mantras — all computed from the kundli.
import { siderealLon, rashiOf, norm } from './astro.js';
import { PLANETS, RASHI_LORD, EXALT, DEBIL, OWN } from './data.js';

const KENDRA = [1, 4, 7, 10];
const fromTo = (a, b) => ((b - a + 12) % 12) + 1; // house of rashi b counted from rashi a

// ---------------- Mangal Dosh ----------------
const MANGAL_H = [1, 2, 4, 7, 8, 12];
const MANGAL_EXCEPT = { 1: [0, 7], 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] };
export function mangalDosh(k) {
  const g = k.grahas, mars = g.Mars;
  const hLagna = mars.house;
  const hMoon = fromTo(g.Moon.rashi, mars.rashi);
  const hVenus = fromTo(g.Venus.rashi, mars.rashi);
  const fromLagna = MANGAL_H.includes(hLagna), fromMoon = MANGAL_H.includes(hMoon), fromVenus = MANGAL_H.includes(hVenus);
  const reasons = [];
  if (fromLagna && MANGAL_EXCEPT[hLagna].includes(mars.rashi)) reasons.push('sign');
  if (mars.dignity === 'own' || mars.dignity === 'exalted') reasons.push('own');
  const jup = g.Jupiter;
  if (jup.rashi === mars.rashi) reasons.push('jupiter-conj');
  else if ([5, 7, 9].includes(fromTo(jup.rashi, mars.rashi))) reasons.push('jupiter-aspect');
  let level = 'none';
  if (fromLagna && fromMoon) level = 'strong'; else if (fromLagna) level = 'present'; else if (fromMoon || fromVenus) level = 'mild';
  return { level, hLagna, hMoon, hVenus, fromLagna, fromMoon, fromVenus, reduced: reasons.length > 0 && level !== 'none', reasons };
}

// ---------------- Kaal Sarp Dosh ----------------
const KS_NAMES = [['Anant', 'अनंत'], ['Kulik', 'कुलिक'], ['Vasuki', 'वासुकि'], ['Shankhpal', 'शंखपाल'], ['Padma', 'पद्म'], ['Mahapadma', 'महापद्म'],
  ['Takshak', 'तक्षक'], ['Karkotak', 'कर्कोटक'], ['Shankhchud', 'शंखचूड़'], ['Ghatak', 'घातक'], ['Vishdhar', 'विषधर'], ['Sheshnag', 'शेषनाग']];
export function kaalSarp(k) {
  const g = k.grahas, rahu = g.Rahu.lon;
  const ids = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const side = ids.map((id) => (norm(g[id].lon - rahu) < 180 ? 'A' : 'B')); // A = Rahu -> Ketu, B = Ketu -> Rahu
  const a = side.filter((s) => s === 'A').length;
  let kind = 'none', dir = null;
  if (a === 7) { kind = 'full'; dir = 'A'; } else if (a === 0) { kind = 'full'; dir = 'B'; }
  else if (a === 6 || a === 1) { kind = 'partial'; dir = a === 6 ? 'A' : 'B'; }
  return { kind, dir, name: KS_NAMES[g.Rahu.house - 1], rahuHouse: g.Rahu.house, outside: dir === 'A' ? ids.filter((_, i) => side[i] === 'B') : dir === 'B' ? ids.filter((_, i) => side[i] === 'A') : [] };
}

// ---------------- other yogas ----------------
const Y = (key, present, good, en, hi, meaningEn, meaningHi) => ({ key, present, good, n: [en, hi], meaning: [meaningEn, meaningHi] });
export function yogas(k) {
  const g = k.grahas, lag = k.lagna.rashi;
  const out = [];
  const hFromMoon = (id) => fromTo(g.Moon.rashi, g[id].rashi);
  out.push(Y('gajakesari', KENDRA.includes(hFromMoon('Jupiter')), true, 'Gaja Kesari Yoga', 'गज केसरी योग', 'Jupiter is in a kendra from the Moon. Traditionally gives wisdom, good name and support.', 'गुरु चंद्र से केंद्र में है। परंपरा में ज्ञान, यश और सहयोग देता है।'));
  out.push(Y('budhaditya', g.Sun.rashi === g.Mercury.rashi, true, 'Budhaditya Yoga', 'बुधादित्य योग', 'Sun and Mercury together. Sharp mind, good speech and learning.', 'सूर्य और बुध साथ हैं। तेज़ बुद्धि, वाणी और विद्या।'));
  out.push(Y('chandramangal', g.Moon.rashi === g.Mars.rashi, true, 'Chandra-Mangal Yoga', 'चंद्र-मंगल योग', 'Moon and Mars together. Drive and earning ability, but moods can run hot.', 'चंद्र और मंगल साथ हैं। धन कमाने की शक्ति, पर स्वभाव तेज़ हो सकता है।'));
  const pm = [['Mars', 'Ruchaka', 'रुचक'], ['Mercury', 'Bhadra', 'भद्र'], ['Jupiter', 'Hamsa', 'हंस'], ['Venus', 'Malavya', 'मालव्य'], ['Saturn', 'Shasha', 'शश']];
  for (const [id, en, hi] of pm) {
    const p = g[id];
    out.push(Y('pm-' + id, (p.dignity === 'own' || p.dignity === 'exalted') && KENDRA.includes(p.house), true, `${en} Yoga`, `${hi} योग`, `${id} is strong (own or exalted sign) in a kendra. One of the five Mahapurusha yogas: leadership and distinction.`, `${PLANETS[id].n[1]} स्वराशि या उच्च में केंद्र में है। पंच महापुरुष योगों में से एक: नेतृत्व और विशिष्टता।`));
  }
  out.push(Y('gurucandal', g.Jupiter.rashi === g.Rahu.rashi, false, 'Guru Chandal Yoga', 'गुरु चांडाल योग', 'Jupiter with Rahu. Can bring unconventional thinking and confusion in beliefs; guidance of a good teacher helps.', 'गुरु राहु के साथ है। अलग सोच और मान्यताओं में उलझन दे सकता है; अच्छे गुरु का मार्गदर्शन लाभकारी।'));
  out.push(Y('angarak', g.Mars.rashi === g.Rahu.rashi, false, 'Angarak Yoga', 'अंगारक योग', 'Mars with Rahu. Can bring haste and anger; patience and calm routines help.', 'मंगल राहु के साथ है। जल्दबाज़ी और क्रोध दे सकता है; धैर्य और शांत दिनचर्या से लाभ।'));
  out.push(Y('grahan', ['Sun', 'Moon'].some((id) => g[id].rashi === g.Rahu.rashi || g[id].rashi === g.Ketu.rashi), false, 'Grahan Dosha', 'ग्रहण दोष', 'Sun or Moon with Rahu/Ketu. Can bring self-doubt or mental restlessness; mantra and meditation are advised.', 'सूर्य या चंद्र राहु/केतु के साथ है। आत्म-संदेह या मानसिक बेचैनी दे सकता है; मंत्र और ध्यान की सलाह।'));
  out.push(Y('vish', g.Saturn.rashi === g.Moon.rashi, false, 'Vish Yoga', 'विष योग', 'Saturn with the Moon. Can make the mind serious or anxious; steady habits help.', 'शनि चंद्र के साथ है। मन गंभीर या चिंतित हो सकता है; नियमित आदतें लाभ देती हैं।'));
  const others = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const near = others.some((id) => [g[id].rashi].some((r) => r === g.Moon.rashi || r === (g.Moon.rashi + 1) % 12 || r === (g.Moon.rashi + 11) % 12));
  out.push(Y('kemdrum', !near, false, 'Kemdrum Yoga', 'केमद्रुम योग', 'No planet near the Moon. Can bring a feeling of loneliness; many classical cancellations exist, so ask an astrologer.', 'चंद्र के पास कोई ग्रह नहीं। अकेलेपन का भाव दे सकता है; कई शास्त्रीय परिहार हैं, ज्योतिषी से पूछें।'));
  // Neecha Bhanga
  for (const id of ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']) {
    const p = g[id];
    if (p.dignity !== 'debilitated') continue;
    const lord = RASHI_LORD[p.rashi];
    const exaltedHere = Object.keys(EXALT).find((x) => EXALT[x] === p.rashi);
    const inKendra = (pid) => KENDRA.includes(g[pid].house) || KENDRA.includes(hFromMoon(pid));
    const cond = (lord !== id && inKendra(lord)) || (exaltedHere && exaltedHere !== id && inKendra(exaltedHere));
    out.push(Y('nb-' + id, !!cond, true, `Neecha Bhanga (${id})`, `नीच भंग (${PLANETS[id].n[1]})`,
      cond ? `${id} is debilitated, but a supporting planet in a kendra cancels the weakness. Traditionally a rise after early struggle.` : `${id} is debilitated and no cancellation is found.`,
      cond ? `${PLANETS[id].n[1]} नीच का है, पर केंद्र में सहायक ग्रह कमज़ोरी काट देता है। परंपरा में शुरुआती संघर्ष के बाद उन्नति।` : `${PLANETS[id].n[1]} नीच का है और कोई परिहार नहीं मिला।`));
  }
  return out;
}

// ---------------- Sade Sati periods from natal Moon ----------------
const DAY = 86400000;
export function sadeSatiPeriods(moonRashi, now = new Date()) {
  const targets = [(moonRashi + 11) % 12, moonRashi, (moonRashi + 1) % 12];
  const inSet = (t) => targets.includes(rashiOf(siderealLon('Saturn', new Date(t))));
  const start = now.getTime() - 9 * 365 * DAY, end = now.getTime() + 32 * 365 * DAY;
  const segs = []; let cur = null;
  for (let t = start; t <= end; t += 7 * DAY) {
    if (inSet(t)) { if (!cur) cur = { a: t, b: t }; else cur.b = t; }
    else if (cur) { if (t - cur.b > 100 * DAY) { segs.push(cur); cur = null; } }
  }
  if (cur) segs.push(cur);
  const refine = (t, wantIn, dir) => { // find day edge near t
    let lo = dir > 0 ? t : t - 8 * DAY, hi = dir > 0 ? t + 8 * DAY : t;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; const v = inSet(mid); if (dir > 0 ? v : !v) lo = mid; else hi = mid; }
    return new Date(dir > 0 ? lo : hi);
  };
  const full = segs.map((s) => ({ start: refine(s.a, true, -1), end: refine(s.b, true, 1) })).filter((s) => s.end - s.start > 2 * 365 * DAY);
  const now0 = now.getTime();
  return { periods: full, current: full.find((s) => s.start.getTime() <= now0 && s.end.getTime() >= now0) || null, next: full.find((s) => s.start.getTime() > now0) || null };
}

// ---------------- Gems, mantras ----------------
export const GEM = {
  Sun: { gem: ['Ruby', 'माणिक्य'], metal: ['Gold or copper', 'सोना या तांबा'], finger: ['Ring finger', 'अनामिका'], day: ['Sunday', 'रविवार'], mantra: ['ॐ घृणि सूर्याय नमः', 'ॐ घृणि सूर्याय नमः'], count: 7000 },
  Moon: { gem: ['Pearl', 'मोती'], metal: ['Silver', 'चांदी'], finger: ['Little finger', 'कनिष्ठा'], day: ['Monday', 'सोमवार'], mantra: ['ॐ सोमाय नमः', 'ॐ सोमाय नमः'], count: 11000 },
  Mars: { gem: ['Red coral', 'मूंगा'], metal: ['Gold or copper', 'सोना या तांबा'], finger: ['Ring finger', 'अनामिका'], day: ['Tuesday', 'मंगलवार'], mantra: ['ॐ अं अंगारकाय नमः', 'ॐ अं अंगारकाय नमः'], count: 10000 },
  Mercury: { gem: ['Emerald', 'पन्ना'], metal: ['Gold', 'सोना'], finger: ['Little finger', 'कनिष्ठा'], day: ['Wednesday', 'बुधवार'], mantra: ['ॐ बुं बुधाय नमः', 'ॐ बुं बुधाय नमः'], count: 9000 },
  Jupiter: { gem: ['Yellow sapphire', 'पुखराज'], metal: ['Gold', 'सोना'], finger: ['Index finger', 'तर्जनी'], day: ['Thursday', 'गुरुवार'], mantra: ['ॐ गुं गुरवे नमः', 'ॐ गुं गुरवे नमः'], count: 19000 },
  Venus: { gem: ['Diamond or white sapphire', 'हीरा या सफ़ेद पुखराज'], metal: ['Silver or platinum', 'चांदी या प्लैटिनम'], finger: ['Middle finger', 'मध्यमा'], day: ['Friday', 'शुक्रवार'], mantra: ['ॐ शुं शुक्राय नमः', 'ॐ शुं शुक्राय नमः'], count: 16000 },
  Saturn: { gem: ['Blue sapphire', 'नीलम'], metal: ['Iron or silver', 'लोहा या चांदी'], finger: ['Middle finger', 'मध्यमा'], day: ['Saturday', 'शनिवार'], mantra: ['ॐ शं शनैश्चराय नमः', 'ॐ शं शनैश्चराय नमः'], count: 23000 },
  Rahu: { gem: ['Hessonite (gomed)', 'गोमेद'], metal: ['Silver', 'चांदी'], finger: ['Middle finger', 'मध्यमा'], day: ['Saturday', 'शनिवार'], mantra: ['ॐ रां राहवे नमः', 'ॐ रां राहवे नमः'], count: 18000 },
  Ketu: { gem: ["Cat's eye", 'लहसुनिया'], metal: ['Silver', 'चांदी'], finger: ['Middle finger', 'मध्यमा'], day: ['Tuesday', 'मंगलवार'], mantra: ['ॐ कें केतवे नमः', 'ॐ कें केतवे नमः'], count: 7000 },
};

export function remedies(k) {
  const lagLord = RASHI_LORD[k.lagna.rashi];
  const moonLord = RASHI_LORD[k.grahas.Moon.rashi];
  const now = Date.now();
  const dasha = k.dasha.find((d) => now >= d.start.getTime() && now < d.end.getTime());
  const rows = [
    { role: ['Lagna lord (your main gem)', 'लग्नेश (मुख्य रत्न)'], id: lagLord, gem: true },
    { role: ['Moon-sign lord (for peace of mind)', 'चंद्र राशि स्वामी (मन की शांति)'], id: moonLord, gem: lagLord !== moonLord },
  ];
  if (dasha) rows.push({ role: ['Current dasha lord (mantra only)', 'वर्तमान दशा स्वामी (केवल मंत्र)'], id: dasha.lord, gem: false });
  return rows;
}
