// Shubh muhurat finder: classical, simplified rules (tithi, nakshatra, weekday, Chaturmas, Kharmas, Venus/Jupiter asta, Rahu Kaal).
import { Astronomy, siderealLon, norm, nakshatraOf } from './astro.js';
import { localMidnight, muhurtas, tithiInfo, MONTHS } from './panchang.js';
import { monthTable, monthAt, tithiAt, sunDay } from './festivals.js';

const HOUR = 3600000, DAY = 86400000;
const RIKTA = [4, 9, 14, 19, 24, 29], NOT_TITHI = [30, 15];
// Nakshatra indexes: 0 Ashwini 1 Bharani 2 Krittika 3 Rohini 4 Mrigashira 5 Ardra 6 Punarvasu 7 Pushya 8 Ashlesha 9 Magha 10 P.Phalguni 11 U.Phalguni 12 Hasta 13 Chitra 14 Swati 15 Vishakha 16 Anuradha 17 Jyeshtha 18 Mula 19 P.Ashadha 20 U.Ashadha 21 Shravana 22 Dhanishta 23 Shatabhisha 24 P.Bhadrapada 25 U.Bhadrapada 26 Revati
const GOOD_TITHI = [2, 3, 5, 7, 10, 11, 12, 13, 17, 18, 20];
const ALLOK = (t) => !RIKTA.includes(t) && !NOT_TITHI.includes(t) && t !== 8 && t !== 23;

export const TYPES = {
  vivah: { n: ['Marriage (Vivah)', 'विवाह'], nak: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], tithi: (t) => GOOD_TITHI.includes(t), wd: [1, 3, 4, 5], chaturmas: true, kharmas: true, asta: true },
  griha: { n: ['House warming (Griha Pravesh)', 'गृह प्रवेश'], nak: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], tithi: (t) => GOOD_TITHI.includes(t), wd: [1, 3, 4, 5], chaturmas: true, kharmas: true, asta: true },
  vahan: { n: ['New vehicle / property', 'नया वाहन / संपत्ति'], nak: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 26], tithi: ALLOK, wd: [1, 3, 4, 5], chaturmas: false, kharmas: false, asta: false },
  naam: { n: ['Naamkaran (naming)', 'नामकरण'], nak: [0, 3, 4, 6, 7, 11, 12, 13, 16, 21, 22, 23, 26], tithi: ALLOK, wd: [1, 3, 4, 5], chaturmas: false, kharmas: true, asta: false },
  dukan: { n: ['Shop / business start', 'दुकान / व्यापार आरंभ'], nak: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 26], tithi: ALLOK, wd: [1, 3, 4, 5], chaturmas: false, kharmas: false, asta: false },
};

function sep(a, b) { const d = Math.abs(norm(a - b)); return d > 180 ? 360 - d : d; }

/** Is this moment in Chaturmas (Ashadha Shukla 11 .. Kartika Shukla 11)? */
function inChaturmas(mo, tithi) {
  if (mo.adhik) return false;
  if ([4, 5, 6].includes(mo.idx)) return true;
  if (mo.idx === 3) return tithi >= 11; // Ashadha: Shukla 11 onwards (incl. Krishna)
  if (mo.idx === 7) return tithi < 11;   // Kartika: until Shukla 11
  return false;
}

/**
 * @returns {{list:Array, skipped:Object}}
 */
export function findMuhurat(typeKey, startY, startM, startD, days, loc) {
  const cfg = TYPES[typeKey];
  const obs = new Astronomy.Observer(loc.lat, loc.lon, 0);
  const t0 = localMidnight(startY, startM, startD, loc.tz);
  const tbl = monthTable(t0, new Date(t0.getTime() + (days + 40) * DAY));
  const list = [], skipped = { weekday: 0, kharmas: 0, chaturmas: 0, asta: 0, tithi: 0, nakshatra: 0, nowindow: 0 };
  for (let i = 0; i < days; i++) {
    const dd = new Date(Date.UTC(startY, startM - 1, startD + i));
    const y = dd.getUTCFullYear(), m = dd.getUTCMonth() + 1, d = dd.getUTCDate(), wd = dd.getUTCDay();
    if (!cfg.wd.includes(wd)) { skipped.weekday++; continue; }
    const day = sunDay(y, m, d, loc, obs);
    if (!day.sr || !day.ss || !day.nsr) continue;
    const noon = new Date(day.sr.getTime() + (day.ss - day.sr) / 2);
    if (cfg.kharmas) { const sr = Math.floor(siderealLon('Sun', noon) / 30); if (sr === 8 || sr === 11) { skipped.kharmas++; continue; } }
    const mo = monthAt(tbl, noon);
    if (cfg.chaturmas && inChaturmas(mo, tithiAt(noon))) { skipped.chaturmas++; continue; }
    if (cfg.asta) {
      const sun = siderealLon('Sun', noon);
      if (sep(siderealLon('Venus', noon), sun) < 10 || sep(siderealLon('Jupiter', noon), sun) < 11) { skipped.asta++; continue; }
    }
    // candidate windows: Abhijit (not on Wednesday), then good Choghadiya, all clear of Rahu Kaal / Yamaganda
    const mu = muhurtas({ sunrise: day.sr, sunset: day.ss, nextSunrise: day.nsr, weekday: wd });
    const bad = [mu.rahu, mu.yama, mu.gulika];
    const clear = (w) => !bad.some((b) => w[0] < b[1] && w[1] > b[0]);
    const cands = [];
    if (wd !== 3 && clear(mu.abhijit)) cands.push({ w: mu.abhijit, n: ['Abhijit Muhurat', 'अभिजित मुहूर्त'] });
    for (const c of mu.choDay) if (['Amrit', 'Shubh', 'Labh'].includes(c.name[0]) && clear([c.start, c.end])) cands.push({ w: [c.start, c.end], n: [c.name[0] + ' Choghadiya', c.name[1] + ' चौघड़िया'] });
    let chosen = null, why = null;
    for (const c of cands) {
      const mid = new Date((c.w[0].getTime() + c.w[1].getTime()) / 2);
      const t = tithiAt(mid), nk = nakshatraOf(siderealLon('Moon', mid));
      if (!cfg.tithi(t)) { why = 'tithi'; continue; }
      if (!cfg.nak.includes(nk)) { why = 'nakshatra'; continue; }
      chosen = { ...c, tithi: t, nak: nk, mid }; break;
    }
    if (!chosen) { if (why) skipped[why]++; else skipped.nowindow++; continue; }
    list.push({ y, m, d, wd, window: chosen.w, windowName: chosen.n, tithi: tithiInfo(chosen.tithi), nak: chosen.nak, month: MONTHS[mo.idx], adhik: mo.adhik });
  }
  return { list, skipped };
}
