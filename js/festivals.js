// Festival / vrat calendar, Sankranti, graha sign changes, retrograde stations and eclipses for a year and a place.
import { Astronomy, siderealLon, rahuLon, norm } from './astro.js';
import { localMidnight, tithiInfo, MONTHS } from './panchang.js';
import { PLANETS, RASHI } from './data.js';

const HOUR = 3600000, DAY = 86400000;

// ---------- lunar month table for a span ----------
function monthTable(fromUTC, toUTC) {
  const list = [];
  let t = new Date(fromUTC.getTime() - 35 * DAY);
  let prev = Astronomy.SearchMoonPhase(0, t, 40);
  while (prev && prev.date < toUTC) {
    const next = Astronomy.SearchMoonPhase(0, new Date(prev.date.getTime() + DAY), 40);
    if (!next) break;
    const r0 = Math.floor(siderealLon('Sun', prev.date) / 30), r1 = Math.floor(siderealLon('Sun', next.date) / 30);
    list.push({ start: prev.date, end: next.date, idx: (r0 + 1) % 12, adhik: r0 === r1 });
    prev = next;
  }
  return list;
}
const monthAt = (tbl, t) => tbl.find((m) => t >= m.start && t < m.end) || tbl[tbl.length - 1];
const tithiAt = (t) => Math.floor(norm(siderealLon('Moon', t) - siderealLon('Sun', t)) / 12) + 1;

function sunDay(y, m, d, loc, obs) {
  const mid = localMidnight(y, m, d, loc.tz);
  const rs = (dir, from) => { try { const x = Astronomy.SearchRiseSet('Sun', obs, dir, from, 1); return x ? x.date : null; } catch (e) { return null; } };
  const sr = rs(+1, mid), ss = sr && rs(-1, sr), nsr = sr && rs(+1, new Date(sr.getTime() + HOUR));
  return { y, m, d, mid, sr, ss, nsr };
}
const anchorTime = (day, a) => {
  const len = day.ss - day.sr;
  switch (a) {
    case 'mid': return new Date(day.sr.getTime() + len * 0.5);
    case 'apar': return new Date(day.sr.getTime() + len * 0.7);
    case 'pradosh': return new Date(day.ss.getTime() + HOUR);
    case 'night': return new Date(day.ss.getTime() + 3 * HOUR);
    case 'nishita': return new Date(day.ss.getTime() + (day.nsr - day.ss) / 2);
    default: return day.sr;
  }
};

// ---------- festival definitions (Amanta month index, absolute tithi 1..30, anchor) ----------
// tithi: 1-15 Shukla, 16-29 Krishna (16 = Pratipada), 30 = Amavasya
const F = (k, m, t, a, en, hi, big = 1) => ({ k, m, t, a, n: [en, hi], big });
const FEST = [
  F('gudi', 0, 1, 'sr', 'Gudi Padwa / Ugadi · Chaitra Navratri starts', 'गुड़ी पड़वा / उगादि · चैत्र नवरात्रि आरंभ'),
  F('ramnavami', 0, 9, 'mid', 'Ram Navami', 'राम नवमी'),
  F('mahavir', 0, 13, 'sr', 'Mahavir Jayanti', 'महावीर जयंती', 0),
  F('hanuman', 0, 15, 'sr', 'Hanuman Jayanti', 'हनुमान जयंती'),
  F('akshaya', 1, 3, 'mid', 'Akshaya Tritiya', 'अक्षय तृतीया'),
  F('buddha', 1, 15, 'sr', 'Buddha Purnima', 'बुद्ध पूर्णिमा'),
  F('rath', 3, 2, 'sr', 'Jagannath Rath Yatra', 'जगन्नाथ रथ यात्रा'),
  F('guru', 3, 15, 'sr', 'Guru Purnima', 'गुरु पूर्णिमा'),
  F('hariteej', 4, 3, 'sr', 'Hariyali Teej', 'हरियाली तीज'),
  F('nag', 4, 5, 'sr', 'Nag Panchami', 'नाग पंचमी'),
  F('raksha', 4, 15, 'sr', 'Raksha Bandhan', 'रक्षा बंधन'),
  F('janma', 4, 23, 'nishita', 'Krishna Janmashtami', 'कृष्ण जन्माष्टमी'),
  F('hartalika', 5, 3, 'sr', 'Hartalika Teej', 'हरतालिका तीज'),
  F('ganesh', 5, 4, 'mid', 'Ganesh Chaturthi', 'गणेश चतुर्थी'),
  F('anant', 5, 14, 'sr', 'Anant Chaturdashi', 'अनंत चतुर्दशी', 0),
  F('mahalaya', 5, 30, 'apar', 'Sarva Pitru Amavasya (Mahalaya)', 'सर्वपितृ अमावस्या (महालया)'),
  F('navratri', 6, 1, 'sr', 'Sharad Navratri starts', 'शारदीय नवरात्रि आरंभ'),
  F('durga8', 6, 8, 'sr', 'Durga Ashtami', 'दुर्गा अष्टमी'),
  F('navami', 6, 9, 'sr', 'Maha Navami', 'महा नवमी', 0),
  F('dussehra', 6, 10, 'apar', 'Dussehra (Vijayadashami)', 'दशहरा (विजयादशमी)'),
  F('sharad', 6, 15, 'pradosh', 'Sharad Purnima', 'शरद पूर्णिमा'),
  F('karwa', 6, 19, 'night', 'Karwa Chauth', 'करवा चौथ'),
  F('dhanteras', 6, 28, 'pradosh', 'Dhanteras', 'धनतेरस'),
  F('narak', 6, 29, 'sr', 'Narak Chaturdashi (Chhoti Diwali)', 'नरक चतुर्दशी (छोटी दिवाली)', 0),
  F('diwali', 6, 30, 'pradosh', 'Diwali (Lakshmi Puja)', 'दीवाली (लक्ष्मी पूजा)'),
  F('govardhan', 7, 1, 'sr', 'Govardhan Puja', 'गोवर्धन पूजा'),
  F('bhaidooj', 7, 2, 'apar', 'Bhai Dooj', 'भाई दूज'),
  F('chhath', 7, 6, 'pradosh', 'Chhath Puja (Sandhya Arghya)', 'छठ पूजा (संध्या अर्घ्य)'),
  F('kartik', 7, 15, 'pradosh', 'Kartik Purnima · Dev Deepawali · Guru Nanak Jayanti', 'कार्तिक पूर्णिमा · देव दीपावली · गुरु नानक जयंती'),
  F('vivahp', 8, 5, 'sr', 'Vivah Panchami', 'विवाह पंचमी', 0),
  F('vasant', 10, 5, 'sr', 'Vasant Panchami', 'वसंत पंचमी'),
  F('shivaratri', 10, 29, 'nishita', 'Maha Shivaratri', 'महाशिवरात्रि'),
  F('holika', 11, 15, 'pradosh', 'Holika Dahan', 'होलिका दहन'),
  F('holi', 11, 16, 'sr', 'Holi (Rangwali)', 'होली (रंगवाली)'),
];

// Ekadashi names. Shukla by Amanta month; Krishna by Purnimanta month (= Amanta month + 1).
const EK_SHUKLA = [['Kamada', 'कामदा'], ['Mohini', 'मोहिनी'], ['Nirjala', 'निर्जला'], ['Devshayani', 'देवशयनी'], ['Putrada (Shravana)', 'पुत्रदा (श्रावण)'], ['Parivartini', 'परिवर्तिनी'],
  ['Papankusha', 'पापांकुशा'], ['Devutthana (Prabodhini)', 'देवउठनी (प्रबोधिनी)'], ['Mokshada', 'मोक्षदा'], ['Putrada (Pausha)', 'पुत्रदा (पौष)'], ['Jaya', 'जया'], ['Amalaki', 'आमलकी']];
const EK_KRISHNA = [['Papmochani', 'पापमोचनी'], ['Varuthini', 'वरुथिनी'], ['Apara', 'अपरा'], ['Yogini', 'योगिनी'], ['Kamika', 'कामिका'], ['Aja', 'अजा'],
  ['Indira', 'इंदिरा'], ['Rama', 'रमा'], ['Utpanna', 'उत्पन्ना'], ['Saphala', 'सफला'], ['Shattila', 'षटतिला'], ['Vijaya', 'विजया']];

const RASHI_SANK = RASHI.map((r) => r.n);

// ---------- scanning helpers ----------
function bisect(fn, lo, hi, iters = 18) {
  // fn(t) is false before the change and true after
  let a = lo, b = hi;
  for (let i = 0; i < iters; i++) { const mid = (a + b) / 2; if (fn(mid)) b = mid; else a = mid; }
  return new Date(b);
}

function sankrantis(year) {
  const out = [];
  let prev = Math.floor(siderealLon('Sun', new Date(Date.UTC(year - 1, 11, 25))) / 30);
  for (let t = Date.UTC(year - 1, 11, 25); t < Date.UTC(year + 1, 0, 2); t += DAY) {
    const r = Math.floor(siderealLon('Sun', new Date(t + DAY)) / 30);
    if (r !== prev) {
      const when = bisect((x) => Math.floor(siderealLon('Sun', new Date(x)) / 30) === r, t, t + DAY);
      if (when.getUTCFullYear() === year || new Date(when.getTime() + 5.5 * HOUR).getUTCFullYear() === year) out.push({ rashi: r, time: when });
      prev = r;
    }
  }
  return out;
}

function ingresses(year) {
  const out = [], vakri = [];
  const start = Date.UTC(year, 0, 1) - DAY, end = Date.UTC(year + 1, 0, 2);
  const lonOf = { Rahu: (t) => rahuLon(new Date(t)) };
  for (const id of ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu']) {
    const f = lonOf[id] || ((t) => siderealLon(id, new Date(t)));
    let prev = Math.floor(f(start) / 30);
    let prevSpeed = null;
    for (let t = start; t < end; t += DAY) {
      const r = Math.floor(f(t + DAY) / 30);
      if (r !== prev) {
        const when = bisect((x) => Math.floor(f(x) / 30) === r, t, t + DAY);
        out.push({ id, from: prev, to: r, time: when });
        prev = r;
      }
      if (id !== 'Rahu') {
        let sp = f(t + DAY) - f(t);
        if (sp > 180) sp -= 360; if (sp < -180) sp += 360;
        if (prevSpeed !== null && Math.sign(sp) !== Math.sign(prevSpeed)) {
          const when = bisect((x) => { let d2 = f(x + 6 * HOUR) - f(x - 6 * HOUR); if (d2 > 180) d2 -= 360; if (d2 < -180) d2 += 360; return Math.sign(d2) === Math.sign(sp); }, t - DAY, t + DAY, 14);
          vakri.push({ id, retro: sp < 0, time: when, rashi: Math.floor(f(when.getTime()) / 30) });
        }
        prevSpeed = sp;
      }
    }
  }
  const inYear = (x) => x.time.getUTCFullYear() === year;
  return { ingress: out.filter(inYear), vakri: vakri.filter(inYear) };
}

function eclipses(year, loc) {
  const out = [];
  const obs = new Astronomy.Observer(loc.lat, loc.lon, 0);
  const from = new Date(Date.UTC(year, 0, 1)), to = new Date(Date.UTC(year + 1, 0, 1));
  const alt = (body, t) => {
    const eq = Astronomy.Equator(body, t, obs, true, true);
    return Astronomy.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
  };
  try {
    let le = Astronomy.SearchLunarEclipse(from);
    for (let i = 0; i < 4 && le.peak.date < to; i++) {
      if (le.kind !== 'penumbral') out.push({ type: 'lunar', kind: le.kind, time: le.peak.date, visible: alt('Moon', le.peak) > 0, obscuration: le.obscuration });
      le = Astronomy.NextLunarEclipse(le.peak);
    }
  } catch (e) { /* ignore */ }
  try {
    let se = Astronomy.SearchGlobalSolarEclipse(from);
    for (let i = 0; i < 4 && se.peak.date < to; i++) {
      let local = null;
      try { local = Astronomy.SearchLocalSolarEclipse(new Date(se.peak.date.getTime() - 20 * DAY), obs); } catch (e) { /* ignore */ }
      const near = local && Math.abs(local.peak.time.date - se.peak.date) < 2 * DAY;
      out.push({ type: 'solar', kind: se.kind, time: se.peak.date, visible: !!(near && local.peak.altitude > 0), obscuration: near ? local.obscuration : 0 });
      se = Astronomy.NextGlobalSolarEclipse(se.peak);
    }
  } catch (e) { /* ignore */ }
  return out.sort((a, b) => a.time - b.time);
}

const cache = new Map();
/** Everything the calendar page needs for one year and place. */
export function buildYear(year, loc) {
  const key = `${year}|${loc.lat.toFixed(2)}|${loc.lon.toFixed(2)}|${loc.tz}`;
  if (cache.has(key)) return cache.get(key);
  const obs = new Astronomy.Observer(loc.lat, loc.lon, 0);
  const tbl = monthTable(new Date(Date.UTC(year - 1, 10, 1)), new Date(Date.UTC(year + 1, 1, 15)));

  // days of the year (plus the next day, for the last anchor)
  const days = [];
  for (let t = Date.UTC(year, 0, 1); t <= Date.UTC(year, 11, 31); t += DAY) {
    const dd = new Date(t);
    const day = sunDay(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate(), loc, obs);
    if (!day.sr || !day.ss || !day.nsr) continue;
    day.tithiSR = tithiAt(day.sr);
    day.weekday = dd.getUTCDay();
    days.push(day);
  }
  const events = [];
  const dateKey = (d) => `${d.y}-${d.m}-${d.d}`;
  const push = (day, e) => events.push({ y: day.y, m: day.m, d: day.d, ...e });

  // named festivals
  for (const f of FEST) {
    let hit = null;
    for (const a of [f.a, 'sr', 'mid', 'pradosh']) {
      for (const day of days) {
        const t = anchorTime(day, a);
        const mo = monthAt(tbl, t);
        if (mo.idx === f.m && !mo.adhik && tithiAt(t) === f.t) { hit = day; break; }
      }
      if (hit) break;
    }
    if (hit) push(hit, { k: f.k, n: f.n, type: 'fest', big: f.big });
  }
  // Holika Dahan is always the evening before Holi (avoids Bhadra edge cases)
  {
    const holi = events.find((e) => e.k === 'holi');
    const hol = events.findIndex((e) => e.k === 'holika');
    if (holi) {
      const prevDay = days[days.findIndex((d) => d.y === holi.y && d.m === holi.m && d.d === holi.d) - 1];
      if (prevDay) {
        const rec = { y: prevDay.y, m: prevDay.m, d: prevDay.d };
        if (hol >= 0) Object.assign(events[hol], rec); else events.push({ ...rec, k: 'holika', n: ['Holika Dahan', 'होलिका दहन'], type: 'fest', big: 1 });
      }
    }
  }

  // recurring: Ekadashi, Purnima, Amavasya, Pradosh, Sankashti, Vinayaka Chaturthi, Masik Shivaratri
  days.forEach((day, i) => {
    const prev = days[i - 1];
    const tSR = day.tithiSR;
    const mo = monthAt(tbl, day.sr);
    const names = (en, hi) => [en, hi];
    const nextDay = days[i + 1];
    // Ekadashi: the first sunrise on which it prevails; if it falls between two sunrises (kshaya), the day before
    const ekHere = (tSR === 11 || tSR === 26) && !(prev && prev.tithiSR === tSR);
    const ekSkipped = (tSR === 10 || tSR === 25) && nextDay && nextDay.tithiSR === tSR + 2;
    if (ekHere || ekSkipped) {
      const shukla = tSR === 11 || tSR === 10;
      const nm = mo.adhik ? [shukla ? 'Padmini Ekadashi' : 'Parama Ekadashi', shukla ? 'पद्मिनी एकादशी' : 'परमा एकादशी'] : (shukla ? EK_SHUKLA[mo.idx] : EK_KRISHNA[(mo.idx + 1) % 12]);
      push(day, { k: 'ek', n: mo.adhik ? nm : [nm[0] + ' Ekadashi', nm[1] + ' एकादशी'], type: 'vrat', big: 0 });
    }
    const tPr = tithiAt(anchorTime(day, 'pradosh'));
    if (tPr === 15 && !(prev && tithiAt(anchorTime(prev, 'pradosh')) === 15)) push(day, { k: 'purnima', n: names(`${MONTHS[mo.idx][0]} Purnima`, `${MONTHS[mo.idx][1]} पूर्णिमा`), type: 'moon', big: 0 });
    const tMid = tithiAt(anchorTime(day, 'mid'));
    if (tMid === 30 && !(prev && tithiAt(anchorTime(prev, 'mid')) === 30)) push(day, { k: 'amavasya', n: names(`${MONTHS[mo.idx][0]} Amavasya`, `${MONTHS[mo.idx][1]} अमावस्या`), type: 'moon', big: 0 });
    if ((tPr === 13 || tPr === 28) && !(prev && [13, 28].includes(tithiAt(anchorTime(prev, 'pradosh'))))) push(day, { k: 'pradoshv', n: names(`Pradosh Vrat (${tPr === 13 ? 'Shukla' : 'Krishna'})`, `प्रदोष व्रत (${tPr === 13 ? 'शुक्ल' : 'कृष्ण'})`), type: 'vrat', big: 0 });
    if (tMid === 4 && !(prev && tithiAt(anchorTime(prev, 'mid')) === 4)) push(day, { k: 'vinayaka', n: names('Vinayaka Chaturthi', 'विनायक चतुर्थी'), type: 'vrat', big: 0 });
    const tNight = tithiAt(anchorTime(day, 'night'));
    if (tNight === 19 && !(prev && tithiAt(anchorTime(prev, 'night')) === 19)) push(day, { k: 'sankashti', n: names('Sankashti Chaturthi', 'संकष्टी चतुर्थी'), type: 'vrat', big: 0 });
    const tNis = tithiAt(anchorTime(day, 'nishita'));
    if (tNis === 29 && !(prev && tithiAt(anchorTime(prev, 'nishita')) === 29)) push(day, { k: 'masikshiv', n: names('Masik Shivaratri', 'मासिक शिवरात्रि'), type: 'vrat', big: 0 });
  });

  // Sankrantis (solar)
  const sank = sankrantis(year).map((s) => {
    const local = new Date(s.time.getTime() + loc.tz * HOUR);
    let y = local.getUTCFullYear(), m = local.getUTCMonth() + 1, d = local.getUTCDate();
    const day = days.find((x) => x.y === y && x.m === m && x.d === d);
    let showDay = day;
    if (day && s.time > day.ss) showDay = days[days.indexOf(day) + 1] || day; // after sunset: next day
    const special = { 9: ['Makar Sankranti (Uttarayan · Pongal)', 'मकर संक्रांति (उत्तरायण · पोंगल)'], 0: ['Mesha Sankranti (Baisakhi · Vishu)', 'मेष संक्रांति (बैसाखी · विशु)'], 3: ['Karka Sankranti (Dakshinayana begins)', 'कर्क संक्रांति (दक्षिणायन आरंभ)'] }[s.rashi]
      || [`${RASHI_SANK[s.rashi][0]} Sankranti`, `${RASHI_SANK[s.rashi][1]} संक्रांति`];
    return { rashi: s.rashi, time: s.time, name: special, day: showDay };
  });
  for (const s of sank) if (s.day && s.day.y === year) push(s.day, { k: 'sank' + s.rashi, n: s.name, type: 'sank', big: s.rashi === 9 || s.rashi === 0 ? 1 : 0 });
  const mk = sank.find((s) => s.rashi === 9 && s.day);
  if (mk) { const i = days.indexOf(mk.day); if (i > 0) push(days[i - 1], { k: 'lohri', n: ['Lohri', 'लोहड़ी'], type: 'fest', big: 1 }); }

  // sort + dedupe same title on same day
  const seen = new Set();
  const list = events.filter((e) => { const k = `${e.y}-${e.m}-${e.d}|${e.n[0]}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => Date.UTC(a.y, a.m - 1, a.d) - Date.UTC(b.y, b.m - 1, b.d) || b.big - a.big);

  const { ingress, vakri } = ingresses(year);
  const res = { year, loc, days, list, sank, ingress, vakri, eclipses: eclipses(year, loc), tbl };
  // tithi labels for the month grid
  res.dayInfo = (y, m, d) => days.find((x) => x.y === y && x.m === m && x.d === d);
  cache.set(key, res);
  return res;
}

export { tithiInfo, PLANETS };

export { monthTable, monthAt, tithiAt, sunDay, anchorTime };
