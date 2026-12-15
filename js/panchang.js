// Day panchang: sunrise/sunset, tithi/nakshatra/yoga/karana with end times, Rahu Kaal, Choghadiya, Hindu month.
import { Astronomy, siderealLon, norm, panchang as basePanchang, nakshatraOf } from './astro.js';
import { WEEKDAY_LORD } from './data.js';

const HOUR = 3600000, DAY = 86400000;

export const MONTHS = [['Chaitra', 'चैत्र'], ['Vaishakha', 'वैशाख'], ['Jyeshtha', 'ज्येष्ठ'], ['Ashadha', 'आषाढ़'], ['Shravana', 'श्रावण'], ['Bhadrapada', 'भाद्रपद'],
  ['Ashwin', 'आश्विन'], ['Kartika', 'कार्तिक'], ['Margashirsha', 'मार्गशीर्ष'], ['Pausha', 'पौष'], ['Magha', 'माघ'], ['Phalguna', 'फाल्गुन']];

/** Local civil date -> UTC Date at local midnight. */
export const localMidnight = (y, m, d, tz) => new Date(Date.UTC(y, m - 1, d) - tz * HOUR);

function riseSet(body, obs, dir, from, days = 1) {
  try { const t = Astronomy.SearchRiseSet(body, obs, dir, from, days); return t ? t.date : null; } catch (e) { return null; }
}

/** Sunrise, sunset, next sunrise, moonrise and moonset for a local date. */
export function dayTimes(y, m, d, loc) {
  const obs = new Astronomy.Observer(loc.lat, loc.lon, 0);
  const mid = localMidnight(y, m, d, loc.tz);
  const sunrise = riseSet('Sun', obs, +1, mid);
  const sunset = sunrise && riseSet('Sun', obs, -1, sunrise);
  const nextSunrise = sunrise && riseSet('Sun', obs, +1, new Date(sunrise.getTime() + HOUR));
  const moonrise = riseSet('Moon', obs, +1, mid);
  const moonset = riseSet('Moon', obs, -1, mid);
  return { mid, sunrise, sunset, nextSunrise, moonrise, moonset, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

// ---------- when does the current element end? ----------
const sunMoon = (t) => ({ s: siderealLon('Sun', t), m: siderealLon('Moon', t) });
const FN = {
  tithi: (t) => { const { s, m } = sunMoon(t); return norm(m - s) / 12; },
  karana: (t) => { const { s, m } = sunMoon(t); return norm(m - s) / 6; },
  yoga: (t) => { const { s, m } = sunMoon(t); return norm(s + m) / (360 / 27); },
  nak: (t) => siderealLon('Moon', t) / (360 / 27),
};
/** First instant after t0 where floor(fn) changes. Returns {time, from, to}. */
function nextChange(fnName, t0, maxHours = 48) {
  const fn = FN[fnName];
  const k0 = Math.floor(fn(t0));
  let a = t0.getTime(), step = 15 * 60000;
  for (let t = a + step; t <= a + maxHours * HOUR; t += step) {
    const k = Math.floor(fn(new Date(t)));
    if (k !== k0) {
      let lo = t - step, hi = t;
      for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (Math.floor(fn(new Date(mid))) === k0) lo = mid; else hi = mid; }
      return { time: new Date(hi), from: k0, to: k };
    }
  }
  return { time: null, from: k0, to: k0 };
}

const TITHI_SHORT = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];

/** tithi number 1..30 -> localized pair + paksha */
export function tithiInfo(no) {
  const n = ((no - 1) % 30) + 1;
  const paksha = n <= 15 ? 'shukla' : 'krishna';
  const k = ((n - 1) % 15) + 1;
  if (n === 30) return { no: n, paksha, k, name: ['Amavasya', 'अमावस्या'] };
  if (n === 15) return { no: n, paksha, k, name: ['Purnima', 'पूर्णिमा'] };
  return { no: n, paksha, k, name: [TITHI_SHORT[k - 1], ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'][k - 1]] };
}

// ---------- Hindu lunar month (Amanta), with Adhik detection ----------
const monthCache = new Map();
function newMoonBefore(date) {
  let t = new Date(date.getTime() - 32 * DAY), last = null;
  for (let i = 0; i < 3; i++) {
    const nm = Astronomy.SearchMoonPhase(0, t, 36);
    if (!nm || nm.date > date) break;
    last = nm.date; t = new Date(nm.date.getTime() + DAY);
  }
  return last;
}
export function lunarMonth(date) {
  const start = newMoonBefore(date);
  const key = Math.round(start.getTime() / 60000);
  if (monthCache.has(key)) return monthCache.get(key);
  const end = Astronomy.SearchMoonPhase(0, new Date(start.getTime() + DAY), 36).date;
  const r0 = Math.floor(siderealLon('Sun', start) / 30), r1 = Math.floor(siderealLon('Sun', end) / 30);
  const info = { idx: (r0 + 1) % 12, adhik: r0 === r1, start, end };
  monthCache.set(key, info);
  return info;
}

export function samvat(date, monthIdx) {
  const y = date.getUTCFullYear(), gm = date.getUTCMonth() + 1;
  const vs = monthIdx >= 9 && gm <= 4 ? y + 56 : y + 57;
  return { vikram: vs, shaka: vs - 135 };
}

// ---------- muhurta tables ----------
// Parts (1..8) of the day for Rahu Kaal, Yamaganda, Gulika by weekday (Sun..Sat)
const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULIKA = [7, 6, 5, 4, 3, 2, 1];
const CHO = [['Udveg', 'उद्वेग', 'bad'], ['Char', 'चर', 'good'], ['Labh', 'लाभ', 'good'], ['Amrit', 'अमृत', 'good'], ['Kaal', 'काल', 'bad'], ['Shubh', 'शुभ', 'good'], ['Rog', 'रोग', 'bad']];
const CHO_DAY_START = [0, 3, 6, 2, 5, 1, 4];

export function muhurtas(dt) {
  const { sunrise, sunset, nextSunrise, weekday } = dt;
  if (!sunrise || !sunset) return null;
  const dayLen = sunset - sunrise, part = dayLen / 8;
  const seg = (n) => [new Date(sunrise.getTime() + (n - 1) * part), new Date(sunrise.getTime() + n * part)];
  const mu = dayLen / 15; // one muhurta of the day (about 48 min)
  const abhijit = [new Date(sunrise.getTime() + 7 * mu), new Date(sunrise.getTime() + 8 * mu)];
  const brahma = [new Date(sunrise.getTime() - 96 * 60000), new Date(sunrise.getTime() - 48 * 60000)];
  const mk = (arr, start, t0, len) => arr.map((_, i) => {
    const c = CHO[(start + i) % 7];
    return { name: [c[0], c[1]], kind: c[2], start: new Date(t0 + i * len), end: new Date(t0 + (i + 1) * len) };
  });
  const nightLen = (nextSunrise - sunset) / 8;
  const cDay = mk(new Array(8).fill(0), CHO_DAY_START[weekday], sunrise.getTime(), part);
  const cNight = mk(new Array(8).fill(0), (CHO_DAY_START[weekday] + 5) % 7, sunset.getTime(), nightLen);
  return { rahu: seg(RAHU[weekday]), yama: seg(YAMA[weekday]), gulika: seg(GULIKA[weekday]), abhijit, brahma, choDay: cDay, choNight: cNight, dayLen };
}

// ---------- the full day ----------
export function panchangDay(y, m, d, loc) {
  const dt = dayTimes(y, m, d, loc);
  const at = dt.sunrise || new Date(dt.mid.getTime() + 6 * HOUR);
  const base = basePanchang(at);
  const tEnd = nextChange('tithi', at), nEnd = nextChange('nak', at), yEnd = nextChange('yoga', at), kEnd = nextChange('karana', at);
  const lm = lunarMonth(at);
  const ti = tithiInfo(base.tithiNo);
  const nextTithi = tithiInfo(base.tithiNo + 1);
  const karanaIdx = Math.floor(base.elong / 6);
  return {
    loc, y, m, d, dt, at, base, lm, ti, nextTithi,
    tithiEnd: tEnd.time, nakEnd: nEnd.time, yogaEnd: yEnd.time, karanaEnd: kEnd.time,
    nextNak: (base.nakshatra + 1) % 27, nextYoga: (base.yoga + 1) % 27, karanaIdx,
    sam: samvat(at, lm.idx),
    mu: muhurtas(dt),
  };
}

/** Format a Date in the location's time zone as 12-hour clock. dayRef = local midnight of the shown date. */
export function clock(date, tz, dayRef) {
  if (!date) return '-';
  const l = new Date(date.getTime() + tz * HOUR);
  let h = l.getUTCHours();
  const mi = String(l.getUTCMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  let s = `${String(h).padStart(2, '0')}:${mi} ${ap}`;
  if (dayRef) {
    const diff = Math.floor((date.getTime() - dayRef.getTime()) / DAY);
    if (diff >= 1) s += ' (+1)';
    if (diff < 0) s += ' (-1)';
  }
  return s;
}
export const range = (r, tz, ref) => `${clock(r[0], tz, ref)} – ${clock(r[1], tz, ref)}`;
export { WEEKDAY_LORD, nakshatraOf };
