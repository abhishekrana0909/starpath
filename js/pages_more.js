// Panchang, Calendar, Muhurat, Numerology, Baby names, Saved kundlis, Tools hub.
import { T, L, locale, isHi } from './i18n.js';
import { RASHI, PLANETS, NAKSHATRA, WEEKDAY, YOGA, KARANA_FIXED, KARANA_REPEAT, NAK_SYLLABLES } from './data.js';
import { panchangDay, clock, range, tithiInfo, MONTHS } from './panchang.js';
import { buildYear } from './festivals.js';
import { findMuhurat, TYPES } from './muhurat.js';
import { numbers, PLANET_OF, FRIENDLY, TRAITS } from './numerology.js';
import { namesFor } from './babynames.js';
import { rashiOfPada } from './names.js';
import { myCity, cityBarHtml, mountCityBar } from './city.js';
import { placeHtml, mountPlace, readPlace, parseDT, datalist } from './pages_tools.js';
import { getProfiles, saveProfile, removeProfile, profileKundli } from './profiles.js';
import { keepDraftsOnce } from './drafts.js';
import { moonDetails, fmtDeg } from './astro.js';
import { ashtakoota } from './guna.js';
import { mangalDosh, kaalSarp, yogas } from './yogas.js';
import { esc, $, $$, rashiName, store, todayISO, pad2 } from './ui.js';
import { observeReveals } from './fx.js';

const HOUR = 3600000;
const iso = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
const parseISO = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
const addDays = (p, n) => { const t = new Date(Date.UTC(p.y, p.m - 1, p.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const todayIn = (c) => { const l = new Date(Date.now() + c.tz * HOUR); return { y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate() }; };
const longDate = (p) => new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthName = (y, m) => new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDay = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' });
const dur = (ms) => `${Math.floor(ms / HOUR)}${T('h', ' घं')} ${Math.round((ms % HOUR) / 60000)}${T('m', ' मि')}`;
const karanaName = (i) => (KARANA_FIXED[i] ? KARANA_FIXED[i] : KARANA_REPEAT[(i - 1) % 7]);
const tzLabel = (tz) => `UTC${tz >= 0 ? '+' : ''}${tz}`;

// =====================================================================
// PANCHANG
// =====================================================================
const row = (k, v) => `<div class="pn-row"><span>${k}</span><b>${v}</b></div>`;

export function panchangHtml(dateStr) {
  const city = myCity();
  const p = parseISO(dateStr) || todayIn(city);
  const tz = city.tz;
  const P = panchangDay(p.y, p.m, p.d, city);
  const ref = P.dt.mid, B = P.base;
  const events = buildYear(p.y, city).list.filter((e) => e.y === p.y && e.m === p.m && e.d === p.d);
  const prev = addDays(p, -1), next = addDays(p, 1);
  const paksha = P.ti.paksha === 'shukla' ? T('Shukla', 'शुक्ल') : T('Krishna', 'कृष्ण');
  const hindu = `${P.lm.adhik ? T('Adhik ', 'अधिक ') : ''}${L(MONTHS[P.lm.idx])} ${paksha} ${L(P.ti.name)}`;
  const t = (d) => clock(d, tz, ref);
  const now = Date.now();
  const isToday = iso(p.y, p.m, p.d) === iso(todayIn(city).y, todayIn(city).m, todayIn(city).d);
  const slots = (arr) => arr.map((c) => `<div class="slot ${c.kind} ${isToday && now >= c.start && now < c.end ? 'now' : ''}"><b>${L(c.name)}</b><span>${clock(c.start, tz, ref)} – ${clock(c.end, tz, ref)}</span></div>`).join('');
  const mu = P.mu;
  const nextTi = L(P.nextTithi.name), nextNak = L(NAKSHATRA[P.nextNak]), nextYo = L(YOGA[P.nextYoga]);
  return `
  <section class="page-sec" data-theme="teal"><div class="wrap">
    <header class="page-head reveal"><p class="eyebrow teal"><i></i>${T('Panchang', 'पंचांग')}</p>
      <h1>${T('Daily <em>panchang</em>', 'दैनिक <em>पंचांग</em>')}</h1>
      <p class="mute">${T('Tithi, nakshatra, Rahu Kaal, Choghadiya and more, for any date and city.', 'तिथि, नक्षत्र, राहु काल, चौघड़िया और बहुत कुछ, किसी भी तारीख़ और शहर के लिए।')}</p></header>
    <div class="datenav reveal">
      <a class="btn mini" href="#/panchang/${iso(prev.y, prev.m, prev.d)}" aria-label="previous day">‹</a>
      <input type="date" id="pn-date" value="${iso(p.y, p.m, p.d)}" aria-label="date">
      <a class="btn mini" href="#/panchang/${iso(next.y, next.m, next.d)}" aria-label="next day">›</a>
      ${isToday ? '' : `<a class="btn mini" href="#/panchang">${T('Today', 'आज')}</a>`}
    </div>
    ${cityBarHtml()}
    ${P.dt.sunrise ? `
    <div class="glass pn-top reveal"><h2>${longDate(p)}</h2>
      <p class="big">${hindu} · ${T('Vikram Samvat', 'विक्रम संवत')} ${P.sam.vikram} · ${T('Shaka', 'शक')} ${P.sam.shaka}</p>
      ${events.length ? `<div class="chips">${events.map((e) => `<span class="chip ${e.big ? 'good' : ''}">${L(e.n)}</span>`).join('')}</div>` : ''}</div>
    <div class="pn-cols">
      <div class="glass pn-card reveal"><h3>${T('Sun and Moon', 'सूर्य और चंद्र')}</h3>
        ${row(T('Sunrise', 'सूर्योदय'), t(P.dt.sunrise))}${row(T('Sunset', 'सूर्यास्त'), t(P.dt.sunset))}
        ${row(T('Moonrise', 'चंद्रोदय'), t(P.dt.moonrise))}${row(T('Moonset', 'चंद्रास्त'), t(P.dt.moonset))}
        ${row(T('Day length', 'दिनमान'), dur(P.dt.sunset - P.dt.sunrise))}</div>
      <div class="glass pn-card reveal" style="--d:.06s"><h3>${T('Five limbs (at sunrise)', 'पंचांग के पाँच अंग (सूर्योदय पर)')}</h3>
        ${row(T('Tithi', 'तिथि'), `${paksha} ${L(P.ti.name)}<small>${T('until', 'तक')} ${t(P.tithiEnd)}, ${T('then', 'फिर')} ${nextTi}</small>`)}
        ${row(T('Nakshatra', 'नक्षत्र'), `${L(NAKSHATRA[B.nakshatra])} · ${T('pada', 'चरण')} ${B.pada}<small>${T('until', 'तक')} ${t(P.nakEnd)}, ${T('then', 'फिर')} ${nextNak}</small>`)}
        ${row(T('Yoga', 'योग'), `${L(YOGA[B.yoga])}<small>${T('until', 'तक')} ${t(P.yogaEnd)}, ${T('then', 'फिर')} ${nextYo}</small>`)}
        ${row(T('Karana', 'करण'), `${L(karanaName(P.karanaIdx))}<small>${T('until', 'तक')} ${t(P.karanaEnd)}</small>`)}
        ${row(T('Vara', 'वार'), L(WEEKDAY[P.dt.weekday]))}
        ${row(T('Moon rashi', 'चंद्र राशि'), `${RASHI[B.moonRashi].sym} ${rashiName(B.moonRashi)}`)}
        ${row(T('Sun rashi', 'सूर्य राशि'), `${RASHI[B.sunRashi].sym} ${rashiName(B.sunRashi)}`)}</div>
      <div class="glass pn-card good reveal" style="--d:.12s"><h3>${T('Shubh samay', 'शुभ समय')}</h3>
        ${row(T('Abhijit Muhurat', 'अभिजित मुहूर्त'), range(mu.abhijit, tz, ref))}
        ${row(T('Brahma Muhurta', 'ब्रह्म मुहूर्त'), range(mu.brahma, tz, ref))}
        <p class="fine">${T('Abhijit is not used on Wednesday.', 'बुधवार को अभिजित मुहूर्त नहीं माना जाता।')}</p></div>
      <div class="glass pn-card bad reveal" style="--d:.18s"><h3>${T('Ashubh samay (avoid)', 'अशुभ समय (बचें)')}</h3>
        ${row(T('Rahu Kaal', 'राहु काल'), range(mu.rahu, tz, ref))}
        ${row(T('Yamaganda', 'यमगंड'), range(mu.yama, tz, ref))}
        ${row(T('Gulika Kaal', 'गुलिक काल'), range(mu.gulika, tz, ref))}</div>
    </div>
    <div class="two">
      <div class="glass reveal"><h3>${T('Choghadiya · Day', 'चौघड़िया · दिन')}</h3><div class="cho">${slots(mu.choDay)}</div></div>
      <div class="glass reveal" style="--d:.08s"><h3>${T('Choghadiya · Night', 'चौघड़िया · रात')}</h3><div class="cho">${slots(mu.choNight)}</div></div>
    </div>
    <p class="fine">${T(`Times are for ${esc(city.name)} (${tzLabel(tz)}). Tithi, nakshatra, yoga and karana are shown as they stand at sunrise. Amrit, Shubh, Labh and Char are good; Udveg, Kaal and Rog are to be avoided for important work.`, `समय ${esc(city.name)} (${tzLabel(tz)}) के हैं। तिथि, नक्षत्र, योग और करण सूर्योदय के अनुसार दिखाए हैं। अमृत, शुभ, लाभ और चर अच्छे हैं; उद्वेग, काल और रोग में महत्वपूर्ण काम से बचें।`)}</p>`
    : `<div class="note warn">${T('The Sun does not rise or set on this date at this place.', 'इस जगह इस तारीख़ को सूर्योदय/सूर्यास्त नहीं होता।')}</div>`}
  </div></section>`;
}

export function mountPanchang(root, rerender) {
  $('#pn-date', root).addEventListener('change', (e) => { if (e.target.value) location.hash = '#/panchang/' + e.target.value; });
  mountCityBar(root, rerender);
}

// =====================================================================
// CALENDAR
// =====================================================================
const TYPE_LABEL = { fest: ['Festival', 'त्योहार'], vrat: ['Vrat', 'व्रत'], moon: ['Moon day', 'चंद्र तिथि'], sank: ['Sankranti', 'संक्रांति'] };
const FILTERS = [['all', ['All', 'सभी']], ['fest', ['Festivals', 'त्योहार']], ['ek', ['Ekadashi', 'एकादशी']], ['moon', ['Purnima / Amavasya', 'पूर्णिमा / अमावस्या']], ['vrat', ['Other vrat', 'अन्य व्रत']]];
const GRAHA_ID = { Mars: 'Mars', Mercury: 'Mercury', Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu' };

export function calendarHtml(tab, yearStr, extra) {
  const city = myCity();
  const td = todayIn(city);
  const year = +yearStr >= 2000 && +yearStr <= 2100 ? +yearStr : td.y;
  const Y = buildYear(year, city);
  const tz = city.tz;
  const tabs = [['festivals', T('Festivals & vrat', 'त्योहार और व्रत')], ['month', T('Month view', 'महीना')], ['sankranti', T('Sankranti', 'संक्रांति')], ['graha', T('Graha gochar', 'ग्रह गोचर')], ['grahan', T('Eclipses', 'ग्रहण')]];
  if (!tabs.some((x) => x[0] === tab)) tab = 'festivals';
  let body = '';
  if (tab === 'festivals') body = festivalsBody(Y, year, extra, td);
  else if (tab === 'month') body = monthBody(Y, year, +extra, td);
  else if (tab === 'sankranti') body = sankBody(Y, tz);
  else if (tab === 'graha') body = grahaBody(Y, tz);
  else body = eclipseBody(Y, tz, city);
  return `
  <section class="page-sec" data-theme="gold"><div class="wrap">
    <header class="page-head reveal"><p class="eyebrow gold"><i></i>${T('Calendar', 'कैलेंडर')}</p>
      <h1>${T('Hindu <em>calendar</em>', 'हिंदू <em>कैलेंडर</em>')} ${year}</h1>
      <p class="mute">${T('Festivals, Ekadashi, Purnima, Amavasya, Sankranti, planet changes and eclipses.', 'त्योहार, एकादशी, पूर्णिमा, अमावस्या, संक्रांति, ग्रहों का बदलाव और ग्रहण।')}</p></header>
    <div class="datenav reveal"><a class="btn mini" href="#/calendar/${tab}/${year - 1}">‹ ${year - 1}</a><b class="yr">${year}</b><a class="btn mini" href="#/calendar/${tab}/${year + 1}">${year + 1} ›</a></div>
    ${cityBarHtml()}
    <div class="tabs reveal">${tabs.map(([k, n]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/calendar/${k}/${year}">${n}</a>`).join('')}</div>
    ${body}
    <p class="fine">${T(`Dates are worked out for ${esc(city.name)} using sunrise-based rules. Regional panchangs and different traditions can differ by a day for some festivals, so confirm with your local panchang for important events.`, `तारीख़ें ${esc(city.name)} के लिए सूर्योदय आधारित नियमों से निकाली गई हैं। कुछ त्योहारों में क्षेत्रीय पंचांग और परंपराओं के कारण एक दिन का अंतर हो सकता है, इसलिए ज़रूरी आयोजनों से पहले अपने स्थानीय पंचांग से पुष्टि कर लें।`)}</p>
  </div></section>`;
}

function evMatches(e, f) {
  if (f === 'all') return true;
  if (f === 'fest') return e.type === 'fest' || e.type === 'sank';
  if (f === 'ek') return e.k === 'ek';
  if (f === 'moon') return e.type === 'moon';
  if (f === 'vrat') return e.type === 'vrat' && e.k !== 'ek';
  return true;
}

function festivalsBody(Y, year, filter, td) {
  const f = FILTERS.some((x) => x[0] === filter) ? filter : 'all';
  const list = Y.list.filter((e) => evMatches(e, f));
  const nowKey = Date.UTC(td.y, td.m - 1, td.d);
  let nextMarked = false, lastMonth = '', html = '';
  for (const e of list) {
    const key = Date.UTC(e.y, e.m - 1, e.d), past = year === td.y && key < nowKey;
    const mh = monthName(e.y, e.m);
    if (mh !== lastMonth) { html += `<h3 class="sub month-h">${mh}</h3>`; lastMonth = mh; }
    const isNext = !past && year === td.y && !nextMarked && (nextMarked = true);
    html += `<a class="ev ${past ? 'past' : ''} ${e.big ? 'big' : ''}" ${isNext ? 'id="ev-next"' : ''} href="#/panchang/${iso(e.y, e.m, e.d)}">
      <span class="ev-d"><b>${e.d}</b><small>${shortDay(e.y, e.m, e.d)}</small></span>
      <span class="ev-n">${L(e.n)}</span><span class="chip t-${e.type}">${L(TYPE_LABEL[e.type])}</span>${isNext ? `<span class="chip good">${T('Next', 'अगला')}</span>` : ''}</a>`;
  }
  return `<div class="chips reveal">${FILTERS.map(([k, n]) => `<a class="chip rchip ${k === f ? 'on' : ''}" href="#/calendar/festivals/${year}/${k}">${L(n)}</a>`).join('')}</div>
    <div class="evlist">${html || `<p class="mute">${T('Nothing found.', 'कुछ नहीं मिला।')}</p>`}</div>`;
}

function monthBody(Y, year, m, td) {
  const month = m >= 1 && m <= 12 ? m : (year === td.y ? td.m : 1);
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const dim = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const evBy = {};
  for (const e of Y.list) if (e.y === year && e.m === month) (evBy[e.d] ||= []).push(e);
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<div class="mc empty"></div>';
  for (let d = 1; d <= dim; d++) {
    const info = Y.dayInfo(year, month, d);
    const ti = info ? tithiInfo(info.tithiSR) : null;
    const ev = evBy[d] || [];
    const isToday = year === td.y && month === td.m && d === td.d;
    const dots = ev.map((e) => `<i class="dot t-${e.type}${e.big ? ' big' : ''}"></i>`).join('');
    cells += `<a class="mc ${isToday ? 'today' : ''} ${ev.some((e) => e.big) ? 'hasbig' : ''}" href="#/panchang/${iso(year, month, d)}">
      <b>${d}</b><span class="mt">${ti ? `${ti.paksha === 'shukla' ? T('S', 'शु') : T('K', 'कृ')} ${L(ti.name)}` : ''}</span>
      <span class="me">${ev.slice(0, 2).map((e) => L(e.n).split(' · ')[0]).join('<br>')}</span><span class="dots">${dots}</span></a>`;
  }
  const dnames = WEEKDAY.map((w) => `<div class="mh">${L(w).slice(0, isHi() ? 3 : 3)}</div>`).join('');
  const prev = month === 1 ? [year - 1, 12] : [year, month - 1], next = month === 12 ? [year + 1, 1] : [year, month + 1];
  return `<div class="datenav reveal"><a class="btn mini" href="#/calendar/month/${prev[0]}/${prev[1]}">‹</a><b class="yr">${monthName(year, month)}</b><a class="btn mini" href="#/calendar/month/${next[0]}/${next[1]}">›</a></div>
    <div class="glass mgrid reveal">${dnames}${cells}</div>
    <p class="fine">${T('Each box shows the tithi at sunrise (S = Shukla, K = Krishna). Tap a day for its full panchang.', 'हर डिब्बे में सूर्योदय की तिथि दिखती है (शु = शुक्ल, कृ = कृष्ण)। पूरा पंचांग देखने के लिए तारीख़ दबाएँ।')}</p>`;
}

const fullTime = (d, tz) => { const l = new Date(d.getTime() + tz * HOUR); return `${l.getUTCDate()} ${l.toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' })} ${l.getUTCFullYear()}, ${clock(d, tz)}`; };

function sankBody(Y, tz) {
  const rows = Y.sank.map((s) => `<tr><td>${RASHI[s.rashi].sym} ${L(s.name)}</td><td>${fullTime(s.time, tz)}</td>
    <td>${s.day ? `<a href="#/panchang/${iso(s.day.y, s.day.m, s.day.d)}">${s.day.d} ${monthName(s.day.y, s.day.m).split(' ')[0]}</a>` : '-'}</td></tr>`).join('');
  return `<div class="glass reveal"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${T('Sankranti', 'संक्रांति')}</th><th>${T('Sun enters (exact time)', 'सूर्य प्रवेश (सटीक समय)')}</th><th>${T('Observed on', 'मनाई जाती है')}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="fine">${T('If the Sun enters a rashi after sunset, the sankranti is observed the next day.', 'यदि सूर्य सूर्यास्त के बाद राशि बदले तो संक्रांति अगले दिन मनाई जाती है।')}</p></div>`;
}

function grahaBody(Y, tz) {
  const ing = Y.ingress.slice().sort((a, b) => a.time - b.time).map((x) => {
    const p = PLANETS[x.id]; const back = (x.from - x.to + 12) % 12 === 1;
    return `<div class="ev static"><span class="ev-d"><b>${new Date(x.time.getTime() + tz * HOUR).getUTCDate()}</b><small>${new Date(x.time.getTime() + tz * HOUR).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' })}</small></span>
      <span class="ev-n"><span class="gdot" style="--c:${p.color}">${p.sym}</span> ${L(p.n)}: ${RASHI[x.from].sym} ${rashiName(x.from)} → ${RASHI[x.to].sym} ${rashiName(x.to)}${back ? ` <em class="retro">${T('(retrograde)', '(वक्री)')}</em>` : ''}</span><span class="chip">${clock(x.time, tz)}</span></div>`;
  }).join('');
  const vak = Y.vakri.slice().sort((a, b) => a.time - b.time).map((x) => {
    const p = PLANETS[x.id]; const l = new Date(x.time.getTime() + tz * HOUR);
    return `<div class="ev static ${x.retro ? 'past' : ''}"><span class="ev-d"><b>${l.getUTCDate()}</b><small>${l.toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' })}</small></span>
      <span class="ev-n"><span class="gdot" style="--c:${p.color}">${p.sym}</span> ${L(p.n)} ${x.retro ? T('turns retrograde (Vakri)', 'वक्री होता है') : T('turns direct (Margi)', 'मार्गी होता है')} · ${RASHI[x.rashi].sym} ${rashiName(x.rashi)}</span></div>`;
  }).join('');
  return `<h3 class="sub">${T('Planets changing rashi', 'ग्रहों का राशि परिवर्तन')}</h3><div class="evlist">${ing || '<p class="mute">-</p>'}</div>
    <h3 class="sub">${T('Retrograde (Vakri) and direct (Margi)', 'वक्री और मार्गी')}</h3><div class="evlist">${vak || '<p class="mute">-</p>'}</div>
    <p class="fine">${T('Sidereal (Lahiri). Rahu and Ketu move backwards and use the mean node. The Sun is under Sankranti and the Moon changes rashi every 2 to 3 days.', 'निरयन (लाहिरी)। राहु-केतु उल्टी चाल चलते हैं और मध्यम नोड लिया है। सूर्य संक्रांति में है और चंद्र हर 2-3 दिन में राशि बदलता है।')}</p>`;
}

function eclipseBody(Y, tz, city) {
  if (!Y.eclipses.length) return `<p class="mute">${T('No eclipse this year.', 'इस वर्ष कोई ग्रहण नहीं।')}</p>`;
  const kind = { total: ['Total', 'पूर्ण'], partial: ['Partial', 'आंशिक'], annular: ['Annular', 'वलयाकार'] };
  return `<div class="ecl">${Y.eclipses.map((e) => {
    const lunar = e.type === 'lunar';
    return `<div class="glass ecard reveal ${e.visible ? 'vis' : ''}"><div class="ec-sym">${lunar ? '☾' : '☉'}</div>
      <div><h3>${lunar ? T('Chandra Grahan', 'चंद्र ग्रहण') : T('Surya Grahan', 'सूर्य ग्रहण')} · ${L(kind[e.kind] || [e.kind, e.kind])}</h3>
      <p>${T('Peak', 'चरम')}: ${fullTime(e.time, tz)}</p>
      <p class="${e.visible ? 'warnt' : 'mute'}">${e.visible
        ? T(`Visible from ${esc(city.name)}. Sutak is observed (about ${lunar ? 9 : 12} hours before the eclipse begins).`, `${esc(city.name)} से दिखाई देगा। सूतक माना जाएगा (ग्रहण शुरू होने से लगभग ${lunar ? 9 : 12} घंटे पहले)।`)
        : T(`Not visible from ${esc(city.name)}, so no Sutak here.`, `${esc(city.name)} से दिखाई नहीं देगा, इसलिए यहाँ सूतक नहीं।`)}</p></div></div>`;
  }).join('')}</div>`;
}

export function mountCalendar(root, rerender) {
  mountCityBar(root, rerender);
  const nx = $('#ev-next', root);
  if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 400);
}

// =====================================================================
// MUHURAT
// =====================================================================
let mState = { type: 'vivah', days: 180, start: null };
export function muhuratHtml(typeArg, daysArg) {
  const city = myCity();
  if (TYPES[typeArg]) mState.type = typeArg;
  if ([30, 90, 180, 365].includes(+daysArg)) mState.days = +daysArg;
  const td = todayIn(city);
  const start = mState.start || iso(td.y, td.m, td.d);
  const sp = parseISO(start) || td;
  const { list, skipped } = findMuhurat(mState.type, sp.y, sp.m, sp.d, mState.days, city);
  const tz = city.tz;
  let lastM = '', cards = '';
  for (const x of list) {
    const mh = monthName(x.y, x.m);
    if (mh !== lastM) { cards += `<h3 class="sub month-h">${mh}</h3>`; lastM = mh; }
    cards += `<a class="mu-card glass" href="#/panchang/${iso(x.y, x.m, x.d)}"><div class="ev-d big"><b>${x.d}</b><small>${shortDay(x.y, x.m, x.d)}</small></div>
      <div><b class="mu-t">${clock(x.window[0], tz)} – ${clock(x.window[1], tz)}</b> <span class="mute">${L(x.windowName)}</span>
      <p>${L(x.tithi.name)} (${x.tithi.paksha === 'shukla' ? T('Shukla', 'शुक्ल') : T('Krishna', 'कृष्ण')}) · ${L(NAKSHATRA[x.nak])} · ${x.adhik ? T('Adhik ', 'अधिक ') : ''}${L(x.month)}</p></div></a>`;
  }
  const why = [];
  if (skipped.kharmas) why.push(T(`${skipped.kharmas} days skipped for Kharmas`, `खरमास के कारण ${skipped.kharmas} दिन छोड़े`));
  if (skipped.chaturmas) why.push(T(`${skipped.chaturmas} days in Chaturmas`, `चातुर्मास के ${skipped.chaturmas} दिन छोड़े`));
  if (skipped.asta) why.push(T(`${skipped.asta} days with Guru or Shukra asta`, `गुरु या शुक्र अस्त के ${skipped.asta} दिन छोड़े`));
  return `
  <section class="page-sec" data-theme="gold"><div class="wrap">
    <header class="page-head reveal"><p class="eyebrow gold"><i></i>${T('Shubh muhurat', 'शुभ मुहूर्त')}</p>
      <h1>${T('Find a <em>muhurat</em>', '<em>मुहूर्त</em> खोजिए')}</h1>
      <p class="mute">${T('Pick what you are planning. StarPath lists auspicious dates with the best time window.', 'आप क्या करने जा रहे हैं चुनिए। स्टारपाथ शुभ तारीख़ें और सबसे अच्छा समय बताएगा।')}</p></header>
    ${cityBarHtml()}
    <div class="chips reveal">${Object.entries(TYPES).map(([k, v]) => `<a class="chip rchip ${k === mState.type ? 'on' : ''}" href="#/muhurat/${k}/${mState.days}">${L(v.n)}</a>`).join('')}</div>
    <div class="datenav reveal"><span class="mute">${T('Show next', 'अगले')}</span>${[30, 90, 180, 365].map((n) => `<a class="chip rchip ${n === mState.days ? 'on' : ''}" href="#/muhurat/${mState.type}/${n}">${n} ${T('days', 'दिन')}</a>`).join('')}
      <input type="date" id="mu-start" value="${start}" min="${todayISO()}" aria-label="start date"></div>
    <div class="mu-list">${cards || `<div class="note warn">${T('No date found in this period with all the rules satisfied. Try a longer period.', 'इस अवधि में सभी नियम पूरे करने वाली कोई तारीख़ नहीं मिली। लंबी अवधि चुनकर देखें।')}</div>`}</div>
    ${why.length ? `<p class="fine">${T('Also skipped:', 'इसके अलावा छोड़े गए:')} ${why.join(' · ')}.</p>` : ''}
    <div class="note">${T('This list uses common classical rules (tithi, nakshatra, weekday, Rahu Kaal, Kharmas, Chaturmas, Guru/Shukra asta). It does not match your personal kundli. For marriage and other big events, please confirm the final date with a pandit.', 'ये सूची आम शास्त्रीय नियमों (तिथि, नक्षत्र, वार, राहु काल, खरमास, चातुर्मास, गुरु/शुक्र अस्त) से बनी है। इसमें आपकी निजी कुंडली नहीं देखी गई। विवाह जैसे बड़े काम के लिए अंतिम तारीख़ पंडित जी से पक्की करवा लें।')}</div>
  </div></section>`;
}
export function mountMuhurat(root, rerender) {
  mountCityBar(root, rerender);
  $('#mu-start', root).addEventListener('change', (e) => { mState.start = e.target.value || null; rerender(); });
}

// =====================================================================
// NUMEROLOGY
// =====================================================================
export function numerologyHtml() {
  const f = store('numer') || {};
  return `
  <section class="page-sec" data-theme="rose"><div class="wrap narrow">
    <header class="page-head reveal"><p class="eyebrow rose"><i></i>${T('Numerology', 'अंक ज्योतिष')}</p>
      <h1>${T('Your <em>lucky numbers</em>', 'आपके <em>शुभ अंक</em>')}</h1>
      <p class="mute">${T('Mulank, Bhagyank and name number, with the ruling planet of each.', 'मूलांक, भाग्यांक और नामांक, हर एक के स्वामी ग्रह के साथ।')}</p></header>
    <form id="nu-form" class="glass form reveal">
      <label class="fld"><span>${T('Name (in English letters)', 'नाम (अंग्रेज़ी अक्षरों में)')}</span><input name="n" value="${esc(f.n || '')}" autocomplete="off" placeholder="Abhishek Rana"></label>
      <label class="fld"><span>${T('Date of birth', 'जन्म तिथि')}</span><input type="date" name="d" required max="${todayISO()}" value="${f.d || ''}"></label>
      <button class="btn primary magnetic" type="submit">${T('Show my numbers', 'मेरे अंक दिखाएँ')}</button></form>
    <div id="nu-out"></div>
  </div></section>`;
}
function numCard(title, sub, n, extraNote = '') {
  const pid = PLANET_OF[n], pl = PLANETS[pid];
  const tr = TRAITS[n];
  return `<div class="glass ncard reveal"><div class="nc-n" style="--c:${pl.color}">${n}</div>
    <div><small class="mute">${sub}</small><h3>${title}</h3>
    <p><span class="gdot" style="--c:${pl.color}">${pl.sym}</span> ${T('Ruled by', 'स्वामी')} <b>${L(pl.n)}</b></p>
    <p class="good">+ ${L(tr[0]).split(',').length ? L([tr[0][0], tr[1][0]]) : ''}</p>
    <p class="care">− ${L([tr[0][1], tr[1][1]])}</p>
    <p class="mute">${T('Lucky day', 'शुभ दिन')}: ${L(pl.day)} · ${T('Colour', 'रंग')}: ${L(pl.col)} · ${T('Gem', 'रत्न')}: ${L(pl.gem)}</p>
    <p class="mute">${T('Goes well with', 'इनके साथ तालमेल')}: ${FRIENDLY[n].join(', ')}</p>${extraNote}</div></div>`;
}
export function mountNumerology(root) {
  $('#nu-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target); const p = parseISO(fd.get('d')); if (!p) return;
    store('numer', { n: fd.get('n'), d: fd.get('d') });
    const r = numbers(fd.get('n'), p.y, p.m, p.d);
    const out = $('#nu-out', root);
    out.innerHTML = `<div class="ncards">
      ${numCard(T('Mulank (Psychic number)', 'मूलांक'), T('From your birth day', 'जन्म दिन से') + ` (${p.d})`, r.mulank, `<p class="fine">${T('Describes your nature and how others see you.', 'आपका स्वभाव और लोग आपको कैसे देखते हैं।')}</p>`)}
      ${numCard(T('Bhagyank (Destiny number)', 'भाग्यांक'), T('From your full date of birth', 'पूरी जन्म तारीख़ से'), r.bhag, `<p class="fine">${T('Describes your life path and luck.', 'आपका जीवन-पथ और भाग्य।')}</p>`)}
      ${r.hasName ? numCard(T('Naamank (Name number)', 'नामांक'), `${T('Chaldean total', 'कैल्डियन योग')} ${r.nameTotal}`, r.nameNum, `<p class="fine">${T('Describes how your name influences you.', 'आपका नाम आप पर कैसे असर डालता है।')}</p>`) : `<div class="note">${T('Add your name in English letters to see the name number.', 'नामांक देखने के लिए नाम अंग्रेज़ी अक्षरों में लिखें।')}</div>`}
    </div><p class="fine">${T('Numerology is a popular belief system and not a science. Enjoy it as a guide for reflection.', 'अंक ज्योतिष एक प्रचलित मान्यता है, विज्ञान नहीं। इसे चिंतन के लिए मार्गदर्शन की तरह लें।')}</p>`;
    observeReveals(out);
  });
  if ((store('numer') || {}).d) $('#nu-form', root).requestSubmit();
}

// =====================================================================
// BABY NAMES
// =====================================================================
function sylDev(nak, pada) {
  const g = nak * 4 + pada - 1, r = Math.floor(g / 9), pos = g % 9;
  return RASHI[r].letters[0].split(' ')[pos] || '';
}
function rashiSyllables(r) {
  const out = [];
  for (let pos = 0; pos < 9; pos++) { const g = r * 9 + pos; const nak = Math.floor(g / 4), pada = (g % 4) + 1; out.push({ syl: NAK_SYLLABLES[nak][pada - 1], dev: RASHI[r].letters[0].split(' ')[pos], nak, pada }); }
  return out;
}
export function namesHtml(tab = 'birth') {
  const f = store('names') || {};
  const tabs = [['birth', T('From birth details', 'जन्म विवरण से')], ['pick', T('Pick nakshatra', 'नक्षत्र चुनें')]];
  const nakOpts = NAKSHATRA.map((n, i) => `<option value="${i}" ${+f.nak === i ? 'selected' : ''}>${i + 1}. ${L(n)}</option>`).join('');
  const form = tab === 'birth'
    ? `<form id="bn-form" class="glass form reveal"><div class="row2"><label class="fld"><span>${T("Baby's date of birth", 'शिशु की जन्म तिथि')}</span><input type="date" name="d" required value="${f.d || ''}"></label>
        <label class="fld"><span>${T('Time of birth', 'जन्म समय')}</span><input type="time" name="t" value="${f.t || '12:00'}"></label></div>
        ${placeHtml('n', f.city || 'Delhi', f)}<button class="btn primary magnetic" type="submit">${T('Suggest names', 'नाम सुझाइए')}</button></form>${datalist()}`
    : `<form id="bn-form" class="glass form reveal"><div class="row2"><label class="fld"><span>${T('Nakshatra', 'नक्षत्र')}</span><select name="nak">${nakOpts}</select></label>
        <label class="fld"><span>${T('Pada (charan)', 'चरण')}</span><select name="pada">${[1, 2, 3, 4].map((x) => `<option value="${x}" ${+f.pada === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
        <button class="btn primary magnetic" type="submit">${T('Suggest names', 'नाम सुझाइए')}</button></form>`;
  return `
  <section class="page-sec" data-theme="rose"><div class="wrap narrow">
    <header class="page-head reveal"><p class="eyebrow rose"><i></i>${T('Naamkaran', 'नामकरण')}</p>
      <h1>${T('Baby <em>name</em> ideas', 'शिशु के <em>नाम</em> के सुझाव')}</h1>
      <p class="mute">${T("In Hindu tradition a baby's name starts with the syllable of the birth nakshatra pada. Enter the birth details and get name ideas.", 'हिंदू परंपरा में शिशु का नाम जन्म-नक्षत्र के चरण के अक्षर से शुरू होता है। जन्म विवरण भरिए और नाम के सुझाव पाइए।')}</p></header>
    <div class="tabs reveal">${tabs.map(([k, n]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/names/${k}">${n}</a>`).join('')}</div>
    ${form}<div id="bn-out"></div>
  </div></section>`;
}
function showNames(out, nak, pada, moonDeg) {
  const syl = NAK_SYLLABLES[nak][pada - 1], r = rashiOfPada(nak, pada);
  const render = (s, dev, nk, pd) => {
    const n = namesFor(s);
    const chip = (x) => `<span class="chip good">${isHi() ? x[1] : x[0]}</span>`;
    return `<div class="bn-names"><h4>${T('Boys', 'लड़के')}</h4><div class="chips">${n.boys.length ? n.boys.map(chip).join('') : `<span class="mute">${T('No common names for this syllable. Try another syllable below.', 'इस अक्षर के आम नाम कम हैं। नीचे दूसरा अक्षर चुनें।')}</span>`}</div>
      <h4>${T('Girls', 'लड़कियाँ')}</h4><div class="chips">${n.girls.length ? n.girls.map(chip).join('') : `<span class="mute">${T('No common names for this syllable. Try another syllable below.', 'इस अक्षर के आम नाम कम हैं। नीचे दूसरा अक्षर चुनें।')}</span>`}</div></div>`;
  };
  const chips = rashiSyllables(r).map((x) => `<button type="button" class="chip rchip ${x.syl === syl && x.nak === nak && x.pada === pada ? 'on' : ''}" data-syl="${x.syl}" data-nak="${x.nak}" data-pada="${x.pada}"><b>${x.dev}</b> ${x.syl.toUpperCase()}</button>`).join('');
  out.innerHTML = `<div class="glass result reveal"><div class="res-orb"><b class="syl">${sylDev(nak, pada)}</b><span class="rc-orbit"></span><span class="rc-orbit o2"></span></div>
    <div class="res-body"><p class="eyebrow rose"><i></i>${T('Naming syllable', 'नामाक्षर')}</p><h2>${syl.toUpperCase()} <small>${sylDev(nak, pada)}</small></h2>
      <p>${RASHI[r].sym} ${rashiName(r)} · ${L(NAKSHATRA[nak])} ${T('pada', 'चरण')} ${pada}${moonDeg != null ? ` · ${fmtDeg(moonDeg)}` : ''}</p><div id="bn-list">${render(syl)}</div></div></div>
    <h3 class="sub reveal">${T('Other syllables of the same rashi', 'इसी राशि के दूसरे अक्षर')}</h3><div class="chips reveal" id="bn-chips">${chips}</div>
    <p class="fine">${T('The best fit is the syllable of the exact pada. Other syllables of the same rashi are also commonly used.', 'सबसे उपयुक्त उसी चरण का अक्षर है। इसी राशि के दूसरे अक्षर भी आम तौर पर लिए जाते हैं।')}</p>`;
  $$('#bn-chips .chip', out).forEach((b) => b.addEventListener('click', () => {
    $$('#bn-chips .chip', out).forEach((x) => x.classList.toggle('on', x === b));
    $('#bn-list', out).innerHTML = render(b.dataset.syl);
    $('.res-body h2', out).innerHTML = `${b.dataset.syl.toUpperCase()} <small>${sylDev(+b.dataset.nak, +b.dataset.pada)}</small>`;
    $('.syl', out).textContent = sylDev(+b.dataset.nak, +b.dataset.pada);
  }));
  observeReveals(out);
}
export function mountNames(root, tab) {
  mountPlace(root);
  const out = $('#bn-out', root);
  $('#bn-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (tab === 'birth') {
      const pl = readPlace($('.place', root)); if (!pl) return;
      const m = moonDetails(parseDT(fd.get('d'), fd.get('t'), pl.tz));
      store('names', { d: fd.get('d'), t: fd.get('t'), city: pl.name, lat: pl.lat, lon: pl.lon, tz: pl.tz });
      showNames(out, m.nak, m.pada, m.deg);
    } else {
      store('names', { ...(store('names') || {}), nak: fd.get('nak'), pada: fd.get('pada') });
      showNames(out, +fd.get('nak'), +fd.get('pada'), null);
    }
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// =====================================================================
// SAVED KUNDLIS + COMPARE
// =====================================================================
export function savedHtml() {
  const list = getProfiles();
  const cards = list.map((p) => {
    let sub = '';
    try { const k = profileKundli(p); sub = `${T('Lagna', 'लग्न')} ${RASHI[k.lagna.rashi].sym} ${rashiName(k.lagna.rashi)} · ${T('Moon', 'चंद्र')} ${RASHI[k.grahas.Moon.rashi].sym} ${rashiName(k.grahas.Moon.rashi)} · ${L(NAKSHATRA[k.grahas.Moon.nak])}`; } catch (e) { sub = ''; }
    return `<div class="glass pcard reveal" data-id="${p.id}"><label class="pc-check"><input type="checkbox" class="cmp" value="${p.id}"></label>
      <div class="pc-main"><h3>${esc(p.n)}</h3><p class="mute">${esc(p.d)} ${esc(p.t || '')} · ${esc(p.city || '')}</p><p>${sub}</p>
      <div class="btns"><button class="btn mini" data-act="open">${T('Open kundli', 'कुंडली खोलें')}</button><button class="btn mini" data-act="rashifal">${T('Rashifal', 'राशिफल')}</button>
        <button class="btn mini" data-act="bride">${T('Use as bride', 'वधू बनाएँ')}</button><button class="btn mini" data-act="groom">${T('Use as groom', 'वर बनाएँ')}</button>
        <button class="btn mini danger" data-act="del">${T('Delete', 'हटाएँ')}</button></div></div></div>`;
  }).join('');
  return `
  <section class="page-sec" data-theme="rose"><div class="wrap">
    <header class="page-head reveal"><p class="eyebrow rose"><i></i>${T('Saved kundlis', 'सेव की हुई कुंडलियाँ')}</p>
      <h1>${T('Your <em>family</em> charts', 'आपके <em>परिवार</em> की कुंडलियाँ')}</h1>
      <p class="mute">${T('Saved on this device only. Nothing is uploaded anywhere.', 'सिर्फ़ इसी डिवाइस पर सेव होती हैं। कुछ भी कहीं अपलोड नहीं होता।')}</p></header>
    <div class="glass reveal"><h3>${T('Add a person', 'किसी को जोड़ें')}</h3>
      <form id="sv-form" class="form"><label class="fld"><span>${T('Name', 'नाम')}</span><input name="n" required autocomplete="off"></label>
        <div class="row2"><label class="fld"><span>${T('Date of birth', 'जन्म तिथि')}</span><input type="date" name="d" required max="${todayISO()}"></label>
        <label class="fld"><span>${T('Time of birth', 'जन्म समय')}</span><input type="time" name="t" value="12:00"></label></div>
        ${placeHtml('s', 'Delhi')}<button class="btn primary" type="submit">${T('Save', 'सेव करें')}</button></form>${datalist()}</div>
    <div class="cmp-bar reveal"><h3 class="sub">${T('People', 'लोग')} (${list.length})</h3><button class="btn mini primary" id="cmp-go" disabled>${T('Compare 2 selected', 'चुने हुए 2 की तुलना')}</button></div>
    <div class="pcards">${cards || `<p class="mute">${T('No saved kundli yet. Add one above, or press "Save this kundli" on the Kundli page.', 'अभी कोई कुंडली सेव नहीं है। ऊपर जोड़ें, या कुंडली पेज पर "ये कुंडली सेव करें" दबाएँ।')}</p>`}</div>
    <div id="cmp-out"></div>
  </div></section>`;
}

function profileOf(id) { return getProfiles().find((x) => x.id === id); }
function compareHtml(a, b) {
  const ka = profileKundli(a), kb = profileKundli(b);
  const now = Date.now();
  const dasha = (k) => { const c = k.dasha.find((d) => now >= d.start.getTime() && now < d.end.getTime()); return c ? `${PLANETS[c.lord].sym} ${L(PLANETS[c.lord].n)}` : '-'; };
  const md = (k) => { const m = mangalDosh(k); return m.level === 'none' ? T('No', 'नहीं') : `${T('Yes', 'हाँ')} (${{ strong: T('strong', 'प्रबल'), present: T('present', 'है'), mild: T('mild', 'हल्का') }[m.level]}${m.reduced ? ', ' + T('reduced', 'कम') : ''})`; };
  const ks = (k) => { const c = kaalSarp(k); return c.kind === 'none' ? T('No', 'नहीं') : c.kind === 'full' ? T('Yes', 'हाँ') : T('Partial', 'आंशिक'); };
  const yg = (k) => yogas(k).filter((y) => y.present && y.good).map((y) => L(y.n)).join(', ') || '-';
  const sun = (k) => `${RASHI[k.grahas.Sun.rashi].sym} ${rashiName(k.grahas.Sun.rashi)}`;
  const rows = [
    [T('Lagna', 'लग्न'), (k) => `${RASHI[k.lagna.rashi].sym} ${rashiName(k.lagna.rashi)}`],
    [T('Moon rashi', 'चंद्र राशि'), (k) => `${RASHI[k.grahas.Moon.rashi].sym} ${rashiName(k.grahas.Moon.rashi)}`],
    [T('Nakshatra', 'नक्षत्र'), (k) => `${L(NAKSHATRA[k.grahas.Moon.nak])} · ${k.grahas.Moon.pada}`],
    [T('Sun rashi', 'सूर्य राशि'), sun], [T('Current dasha', 'वर्तमान दशा'), dasha],
    [T('Mangal Dosh', 'मंगल दोष'), md], [T('Kaal Sarp', 'काल सर्प'), ks], [T('Good yogas', 'शुभ योग'), yg],
  ].map(([n, f]) => `<tr><th>${n}</th><td>${f(ka)}</td><td>${f(kb)}</td></tr>`).join('');
  const m1 = ashtakoota({ rashi: ka.grahas.Moon.rashi, deg: ka.grahas.Moon.deg, nak: ka.grahas.Moon.nak }, { rashi: kb.grahas.Moon.rashi, deg: kb.grahas.Moon.deg, nak: kb.grahas.Moon.nak });
  return `<div class="glass reveal"><h3>${T('Side by side', 'आमने-सामने')}</h3><div class="tbl-wrap"><table class="tbl cmp"><thead><tr><th></th><th>${esc(a.n)}</th><th>${esc(b.n)}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="note">${T(`Guna Milan (first as bride, second as groom): <b>${m1.total} / 36</b>.`, `गुण मिलान (पहला वधू, दूसरा वर): <b>${m1.total} / 36</b>।`)}
      <button class="btn mini" id="cmp-milan">${T('Open full Guna Milan', 'पूरा गुण मिलान खोलें')}</button> <button class="btn mini" id="cmp-swap">${T('Swap bride and groom', 'वधू-वर बदलें')}</button></div></div>`;
}

export function mountSaved(root, rerender) {
  mountPlace(root);
  $('#sv-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), pl = readPlace($('.place', root)); if (!pl) return;
    saveProfile({ n: fd.get('n'), d: fd.get('d'), t: fd.get('t'), city: pl.name, lat: pl.lat, lon: pl.lon, tz: pl.tz });
    rerender();
  });
  const go = $('#cmp-go', root);
  const picked = () => $$('.cmp:checked', root).map((x) => x.value);
  $$('.cmp', root).forEach((c) => c.addEventListener('change', () => {
    const p = picked(); if (p.length > 2) { c.checked = false; return; }
    go.disabled = picked().length !== 2;
  }));
  let pair = null;
  const showCompare = () => {
    const out = $('#cmp-out', root); const [a, b] = pair.map(profileOf);
    out.innerHTML = compareHtml(a, b); observeReveals(out);
    $('#cmp-milan', out).addEventListener('click', () => { store('milan_a', a); store('milan_b', b); keepDraftsOnce(); location.hash = '#/milan'; });
    $('#cmp-swap', out).addEventListener('click', () => { pair = [pair[1], pair[0]]; showCompare(); });
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  go.addEventListener('click', () => { pair = picked(); showCompare(); });
  $$('.pcard', root).forEach((card) => card.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]'); if (!act) return;
    const p = profileOf(card.dataset.id); if (!p) return;
    if (act.dataset.act === 'del') { removeProfile(p.id); rerender(); }
    else if (act.dataset.act === 'open') { store('kundli', p); store('autokundli', true); keepDraftsOnce(); location.hash = '#/kundli'; }
    else if (act.dataset.act === 'rashifal') { const k = profileKundli(p); location.hash = '#/rashifal/' + RASHI[k.grahas.Moon.rashi].key; }
    else { store(act.dataset.act === 'bride' ? 'milan_a' : 'milan_b', p); keepDraftsOnce(); location.hash = '#/milan'; }
  }));
}

// =====================================================================
// TOOLS HUB (one page that lists everything, with search)
// =====================================================================
const TOOLS = [
  ['daily', ['Every day', 'रोज़ के लिए'], [
    ['#/rashifal', '✦', ['Rashifal', 'राशिफल'], ['Daily, weekly, monthly', 'दैनिक, साप्ताहिक, मासिक'], 'horoscope daily weekly monthly sitare audio listen share image'],
    ['#/panchang', '☽', ['Panchang', 'पंचांग'], ['Tithi, nakshatra, yoga', 'तिथि, नक्षत्र, योग'], 'tithi nakshatra yoga karana sunrise sunset moonrise'],
    ['#/panchang', '⌛', ['Rahu Kaal & Choghadiya', 'राहु काल और चौघड़िया'], ['Good and bad time of the day', 'दिन का शुभ-अशुभ समय'], 'rahu kaal yamaganda gulika choghadiya abhijit muhurat brahma'],
    ['#/rashifal', '♫', ['Listen to rashifal', 'राशिफल सुनिए'], ['Read aloud in Hindi or English', 'हिंदी या अंग्रेज़ी में सुनें'], 'audio listen voice sun bolkar'],
    ['#/rashifal', '▣', ['Rashifal share card', 'राशिफल शेयर कार्ड'], ['Image for WhatsApp', 'व्हाट्सऐप के लिए इमेज'], 'share whatsapp image card picture'],
  ]],
  ['cal', ['Calendar', 'कैलेंडर'], [
    ['#/calendar/festivals', '☀', ['Festivals', 'त्योहार'], ['Diwali, Holi, Navratri and more', 'दीवाली, होली, नवरात्रि और भी'], 'tyohaar festival diwali holi navratri dussehra raksha bandhan janmashtami'],
    ['#/calendar/festivals/0/ek', '◐', ['Ekadashi', 'एकादशी'], ['All Ekadashi dates with names', 'नाम के साथ सभी एकादशी'], 'ekadashi vrat fast'],
    ['#/calendar/festivals/0/moon', '○', ['Purnima & Amavasya', 'पूर्णिमा और अमावस्या'], ['Full and new moon days', 'पूर्णिमा और अमावस्या के दिन'], 'purnima amavasya full moon new moon'],
    ['#/calendar/month', '▦', ['Month calendar', 'महीने का कैलेंडर'], ['Tithi on every date', 'हर तारीख़ की तिथि'], 'month calendar tithi date'],
    ['#/calendar/sankranti', '⇄', ['Sankranti', 'संक्रांति'], ['Makar Sankranti, Baisakhi and all 12', 'मकर संक्रांति, बैसाखी और सभी 12'], 'sankranti makar baisakhi pongal lohri'],
    ['#/calendar/graha', '♃', ['Graha gochar & Vakri', 'ग्रह गोचर और वक्री'], ['When planets change rashi', 'ग्रह कब राशि बदलते हैं'], 'gochar transit vakri margi retrograde jupiter saturn rahu'],
    ['#/calendar/grahan', '☾', ['Eclipses', 'ग्रहण'], ['Chandra and Surya Grahan, Sutak', 'चंद्र-सूर्य ग्रहण, सूतक'], 'grahan eclipse sutak lunar solar'],
  ]],
  ['kundli', ['Kundli & matching', 'कुंडली और मिलान'], [
    ['#/report', '★', ['My Life Report', 'मेरी जीवन रिपोर्ट'], ['Dasha, problems and remedies', 'दशा, दिक्कत और हल'], 'report jeevan life dasha mahadasha antardasha problem upay remedy future career money marriage health kya chal raha'],
    ['#/kundli', '☉', ['Kundli', 'कुंडली'], ['Birth chart, dasha, navamsa', 'जन्म कुंडली, दशा, नवांश'], 'kundli birth chart janam patri lagna dasha navamsa janm'],
    ['#/kundli', '⚠', ['Dosh check', 'दोष जाँच'], ['Mangal, Kaal Sarp, Sade Sati', 'मंगल, काल सर्प, साढ़ेसाती'], 'dosh mangal manglik kaal sarp sade sati dhaiya'],
    ['#/kundli', '✺', ['Yogas', 'योग'], ['Gaja Kesari, Budhaditya and more', 'गज केसरी, बुधादित्य और भी'], 'yoga gaja kesari raj yoga mahapurusha'],
    ['#/kundli', '◆', ['Gemstone & mantra', 'रत्न और मंत्र'], ['For your lagna and dasha', 'आपके लग्न और दशा के लिए'], 'ratna gem gemstone mantra ruby pearl neelam pukhraj'],
    ['#/kundli', '⎙', ['Kundli PDF', 'कुंडली PDF'], ['Print or save as PDF', 'प्रिंट या PDF सेव'], 'pdf print download save'],
    ['#/milan', '♡', ['Guna Milan', 'गुण मिलान'], ['36-guna matching', '36 गुण मिलान'], 'guna milan matching marriage shaadi vivah ashtakoot'],
    ['#/saved', '❖', ['Saved kundlis & compare', 'सेव कुंडलियाँ और तुलना'], ['Family charts, side by side', 'परिवार की कुंडलियाँ आमने-सामने'], 'saved profile family compare tulna'],
  ]],
  ['more', ['Muhurat, names & numbers', 'मुहूर्त, नाम और अंक'], [
    ['#/muhurat', '✧', ['Shubh muhurat', 'शुभ मुहूर्त'], ['Marriage, griha pravesh, vehicle', 'विवाह, गृह प्रवेश, वाहन'], 'muhurat shubh vivah marriage griha pravesh vehicle gaadi shop dukan naamkaran'],
    ['#/names', '✎', ['Baby name ideas', 'शिशु के नाम'], ['From birth nakshatra', 'जन्म नक्षत्र से'], 'naamkaran baby name akshar letter nakshatra'],
    ['#/numerology', '№', ['Numerology', 'अंक ज्योतिष'], ['Mulank, bhagyank, name number', 'मूलांक, भाग्यांक, नामांक'], 'numerology mulank bhagyank ank lucky number'],
    ['#/finder', '☽', ['Find my rashi', 'मेरी राशि'], ['Birth details, name or date', 'जन्म विवरण, नाम या तारीख़'], 'rashi finder moon sign name'],
    ['#/rashi/mesh', '♈', ['All 12 rashis', 'सभी 12 राशियाँ'], ['Traits, lucky things, matches', 'स्वभाव, शुभ चीज़ें, तालमेल'], 'rashi aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'],
  ]],
];
export function toolsHtml() {
  const groups = TOOLS.map(([id, title, items]) => `<section class="tg reveal" data-g="${id}"><h3 class="sub">${L(title)}</h3><div class="tool-tiles">${items.map(([href, glyph, n, d, kw]) =>
    `<a class="ttile glass tilt" href="${href}" data-kw="${esc((n[0] + ' ' + n[1] + ' ' + d[0] + ' ' + d[1] + ' ' + kw).toLowerCase())}"><span class="tt-g">${glyph}</span><b>${L(n)}</b><small>${L(d)}</small></a>`).join('')}</div></section>`).join('');
  return `
  <section class="page-sec" data-theme="blue"><div class="wrap">
    <header class="page-head reveal"><p class="eyebrow blue"><i></i>${T('All tools', 'सारे टूल')}</p>
      <h1>${T('Find what you <em>need</em>', 'जो चाहिए, <em>यहाँ</em> मिलेगा')}</h1>
      <p class="mute">${T('Everything on StarPath in one place. Type to search.', 'स्टारपाथ पर सब कुछ एक जगह। खोजने के लिए लिखिए।')}</p></header>
    <div class="searchbar glass reveal"><span>⌕</span><input id="tl-q" type="search" placeholder="${T('Search: rahu kaal, kundli, muhurat, ekadashi…', 'खोजें: राहु काल, कुंडली, मुहूर्त, एकादशी…')}" autocomplete="off" aria-label="search tools"></div>
    <div id="tl-groups">${groups}</div><p id="tl-none" class="mute" hidden>${T('Nothing matches. Try another word.', 'कुछ नहीं मिला। दूसरा शब्द आज़माएँ।')}</p>
  </div></section>`;
}
export function mountTools(root) {
  const q = $('#tl-q', root);
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase(); let any = false;
    $$('.ttile', root).forEach((t) => { const hit = !v || t.dataset.kw.includes(v); t.hidden = !hit; if (hit) any = true; });
    $$('.tg', root).forEach((g) => { g.hidden = !$$('.ttile:not([hidden])', g).length; });
    $('#tl-none', root).hidden = any;
  });
}
