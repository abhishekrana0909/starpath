import { T, L, fmtDate } from './i18n.js';
import { RASHI, PLANETS, GRAHA_ORDER, NAKSHATRA, TITHI, AMAVASYA, YOGA, WEEKDAY, WEEKDAY_LORD } from './data.js';
import { grahas, panchang, fmtDeg } from './astro.js';
import { daily } from './rashifal.js';
import { createSolar } from './solar.js';
import { moonPhaseSvg, nakshatraWheel, orbitRings } from './charts.js';
import { starsHtml, rashiName, nakList, esc, $ } from './ui.js';
import { panchangDay, clock, range } from './panchang.js';
import { myCity } from './city.js';

let solar = null;
export function disposeHome() { if (solar) { solar.dispose(); solar = null; } }

const SUN_DATES = [['14 Apr', '14 May'], ['15 May', '14 Jun'], ['15 Jun', '15 Jul'], ['16 Jul', '16 Aug'], ['17 Aug', '16 Sep'], ['17 Sep', '16 Oct'],
  ['17 Oct', '15 Nov'], ['16 Nov', '15 Dec'], ['16 Dec', '13 Jan'], ['14 Jan', '12 Feb'], ['13 Feb', '13 Mar'], ['14 Mar', '13 Apr']];

export function homeHtml() {
  const now = new Date();
  const pc = panchang(now);
  const gr = grahas(now);
  const tithiName = pc.isAmavasya ? AMAVASYA : TITHI[pc.tithiInPaksha - 1];
  const paksha = pc.paksha === 'shukla' ? T('Shukla Paksha', 'शुक्ल पक्ष') : T('Krishna Paksha', 'कृष्ण पक्ष');
  const wd = WEEKDAY[pc.weekday];
  const city = myCity();
  const lt = new Date(now.getTime() + city.tz * 3600000);
  const dayP = panchangDay(lt.getUTCFullYear(), lt.getUTCMonth() + 1, lt.getUTCDate(), city);

  const cards = RASHI.map((r, i) => {
    const d = daily(i, now);
    return `<a class="rashi-card glass tilt reveal" href="#/rashifal/${r.key}" style="--d:${i * 0.05}s;--el:${['#ff6a3d', '#62d26f', '#f2d15a', '#4aa8ff'][r.el]}">
      <div class="rc-sym"><span class="rc-orbit"></span><span class="rc-orbit o2"></span><b>${r.sym}</b></div>
      <h3>${L(r.n)}</h3>
      <p class="rc-sub">${r.n[2]} · ${L(PLANETS[['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'][i]].n)}</p>
      ${starsHtml(d.stars)}
      <p class="rc-line">${L(d.text)}</p>
      <span class="rc-go">${T('Read today →', 'आज का राशिफल →')}</span>
    </a>`;
  }).join('');

  const grahaRows = GRAHA_ORDER.map((id) => {
    const g = gr[id];
    return `<tr class="grow" data-id="${id}"><td><span class="gdot" style="--c:${PLANETS[id].color}">${PLANETS[id].sym}</span> ${L(PLANETS[id].n)}${g.retro && id !== 'Rahu' && id !== 'Ketu' ? ' <em class="retro">℞</em>' : ''}</td>
      <td>${RASHI[g.rashi].sym} ${rashiName(g.rashi)}</td><td class="num">${fmtDeg(g.deg)}</td><td>${L(NAKSHATRA[g.nak])}</td></tr>`;
  }).join('');

  return `
  <section class="hero" data-theme="hero" id="top">
    <div id="solar" class="solar" aria-label="3D solar system"></div>
    <div class="hero-text">
      <p class="eyebrow reveal"><i></i>${T('Vedic astrology · live sky', 'वैदिक ज्योतिष · जीवंत आकाश')}</p>
      <h1 class="reveal" style="--d:.08s">${T('Know your <em>rashi</em>.<br>Know your <em>day</em>.', 'अपनी <em>राशि</em> जानिए।<br>अपना <em>दिन</em> जानिए।')}</h1>
      <p class="lead reveal" style="--d:.16s">${T('Real planetary positions from NASA-grade data. Daily rashifal, kundli, rashi finder and Guna Milan, free, in Hindi and English.', 'असली ग्रह-स्थिति पर आधारित। रोज़ का राशिफल, कुंडली, राशि खोज और गुण मिलान, मुफ़्त, हिंदी और अंग्रेज़ी में।')}</p>
      <div class="btns reveal" style="--d:.24s">
        <a class="btn primary magnetic" href="#/report">${T('My Life Report', 'मेरी जीवन रिपोर्ट')}</a>
        <a class="btn ghost magnetic" href="#/rashifal">${T("Today's rashifal", 'आज का राशिफल')}</a>
        <a class="btn ghost magnetic" href="#/finder">${T('Which is my rashi?', 'मेरी राशि कौन सी है?')}</a>
      </div>
      <div class="quick reveal" style="--d:.28s"><span>${T('Quick:', 'जल्दी:')}</span>
        <a href="#/panchang">${T('Panchang', 'पंचांग')}</a><a href="#/panchang">${T('Rahu Kaal', 'राहु काल')}</a><a href="#/kundli">${T('Kundli', 'कुंडली')}</a><a href="#/milan">${T('Guna Milan', 'गुण मिलान')}</a><a href="#/muhurat">${T('Muhurat', 'मुहूर्त')}</a><a href="#/calendar/festivals">${T('Festivals', 'त्योहार')}</a><a href="#/tools" class="all">${T('All tools →', 'सारे टूल →')}</a></div>
      <div class="live-pill reveal" style="--d:.32s"><span class="pulse"></span>${T('Sky right now', 'अभी का आसमान')}: ${T('Moon in', 'चंद्र')} <b>${rashiName(pc.moonRashi)}</b> · ${L(NAKSHATRA[pc.nakshatra])}</div>
    </div>
    <div class="solar-ui">
      <div class="seg" id="sol-mode"><button class="on" data-m="0">${T('Earth-centred (Jyotish)', 'पृथ्वी केंद्र (ज्योतिष)')}</button><button data-m="1">${T('Sun-centred', 'सूर्य केंद्र')}</button></div>
      <div class="timebar">
        <button id="sol-play" class="ico" title="Play/Pause" aria-label="Play or pause">❚❚</button>
        <input id="sol-speed" type="range" min="-30" max="30" step="1" value="3" aria-label="Speed (days per second)">
        <span id="sol-spd">+3 ${T('d/s', 'दिन/से')}</span>
        <span id="sol-date" class="sdate"></span>
        <button id="sol-live" class="btn mini">${T('Live', 'अभी')}</button>
      </div>
    </div>
    <div id="solar-tip" class="solar-tip glass"></div>
    <div class="scroll-hint"><span></span>${T('Drag to rotate · hover a planet or rashi', 'घुमाइए · ग्रह या राशि पर कर्सर ले जाइए')}</div>
  </section>

  <section class="sec sec-gold" data-theme="gold" id="rashis">
    <svg class="mandala" viewBox="0 0 400 400" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 200 200)"><ellipse cx="200" cy="70" rx="22" ry="62" fill="none" stroke="rgba(255,210,122,.25)"/><circle cx="200" cy="30" r="3" fill="rgba(255,210,122,.6)"/></g>`).join('')}<circle cx="200" cy="200" r="120" fill="none" stroke="rgba(255,210,122,.2)" stroke-dasharray="3 9"/></svg>
    <div class="wrap">
      <header class="sec-head reveal"><p class="eyebrow gold"><i></i>${T('The 12 rashis', '१२ राशियाँ')}</p>
        <h2>${T('Choose your <em>rashi chakra</em>', 'अपना <em>राशि चक्र</em> चुनिए')}</h2>
        <p>${T("Each card shows today's mood for that rashi, computed from the Moon's and planets' real transit.", 'हर कार्ड आज के चंद्र और ग्रहों के असली गोचर से निकला उस राशि का हाल दिखाता है।')}</p></header>
      <div class="rashi-grid">${cards}</div>
      <p class="fine reveal">${T('Rashi here means the Moon sign (Chandra rashi), the one Vedic astrology uses. Not sure of yours?', 'यहाँ राशि का मतलब चंद्र राशि है, जो वैदिक ज्योतिष में चलती है। अपनी राशि नहीं पता?')} <a href="#/finder">${T('Find it here', 'यहाँ पता करें')}</a></p>
    </div>
  </section>

  <section class="sec sec-teal" data-theme="teal" id="panchang">
    <div class="wrap">
      <header class="sec-head reveal"><p class="eyebrow teal"><i></i>${T("Today's panchang", 'आज का पंचांग')}</p>
        <h2>${T('The sky <em>right now</em>', 'आसमान <em>अभी</em> कैसा है')}</h2>
        <p>${fmtDate(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></header>
      <div class="pan-grid">
        <div class="glass pan-moon reveal">
          <div class="moon-wrap">${moonPhaseSvg(pc.elong)}<span class="halo"></span><span class="halo h2"></span></div>
          <h3>${L(tithiName)}</h3><p class="mute">${paksha} · ${Math.round(pc.illumination * 100)}% ${T('lit', 'प्रकाशित')}</p>
          <dl class="kv">
            <div><dt>${T('Vara', 'वार')}</dt><dd>${L(wd)}</dd></div>
            <div><dt>${T('Nakshatra', 'नक्षत्र')}</dt><dd>${L(NAKSHATRA[pc.nakshatra])} · ${T('pada', 'चरण')} ${pc.pada}</dd></div>
            <div><dt>${T('Yoga', 'योग')}</dt><dd>${L(YOGA[pc.yoga])}</dd></div>
            <div><dt>${T('Karana', 'करण')}</dt><dd>${L(pc.karana)}</dd></div>
            <div><dt>${T('Moon rashi', 'चंद्र राशि')}</dt><dd>${RASHI[pc.moonRashi].sym} ${rashiName(pc.moonRashi)}</dd></div>
            <div><dt>${T('Sun rashi', 'सूर्य राशि')}</dt><dd>${RASHI[pc.sunRashi].sym} ${rashiName(pc.sunRashi)}</dd></div>
          </dl>
        </div>
        <div class="glass pan-wheel reveal" style="--d:.1s">${nakshatraWheel(pc.nakshatra, NAKSHATRA)}</div>
        <div class="glass pan-times reveal" style="--d:.15s">
          <h3>${T("Today's timings", 'आज का समय')} <small class="mute">${esc(city.name)}</small><a class="more" href="#/panchang">${T('Full panchang →', 'पूरा पंचांग →')}</a></h3>
          ${dayP.dt.sunrise ? `<div class="pt-grid">
            <div><small>${T('Sunrise', 'सूर्योदय')}</small><b>${clock(dayP.dt.sunrise, city.tz)}</b></div>
            <div><small>${T('Sunset', 'सूर्यास्त')}</small><b>${clock(dayP.dt.sunset, city.tz)}</b></div>
            <div class="good"><small>${T('Abhijit Muhurat', 'अभिजित मुहूर्त')}</small><b>${range(dayP.mu.abhijit, city.tz)}</b></div>
            <div class="bad"><small>${T('Rahu Kaal', 'राहु काल')}</small><b>${range(dayP.mu.rahu, city.tz)}</b></div></div>` : ''}
        </div>
        <div class="glass pan-table reveal" style="--d:.2s">
          <h3>${T('Where are the grahas?', 'ग्रह कहाँ हैं?')}<span class="live-dot"></span></h3>
          <table class="tbl"><thead><tr><th>${T('Graha', 'ग्रह')}</th><th>${T('Rashi', 'राशि')}</th><th>${T('Degree', 'अंश')}</th><th>${T('Nakshatra', 'नक्षत्र')}</th></tr></thead><tbody>${grahaRows}</tbody></table>
          <p class="fine">${T('Sidereal (Lahiri) positions, geocentric. ℞ = retrograde.', 'निरयन (लाहिरी) स्थिति, भू-केंद्रित। ℞ = वक्री।')}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec-rose" data-theme="rose" id="tools">
    <div class="wrap">
      <header class="sec-head reveal"><p class="eyebrow rose"><i></i>${T('Tools', 'उपकरण')}</p>
        <h2>${T('Everything in <em>one place</em>', 'सब कुछ <em>एक जगह</em>')}</h2></header>
      <a class="glass r-cta reveal" href="#/report" style="margin-bottom:20px"><div><h3>${T('★ My Life Report', '★ मेरी जीवन रिपोर्ट')}</h3><p>${T('Running dasha, life areas, problems with remedies and the next 12 months.', 'चल रही दशा, जीवन का हाल, दिक्कत और हल, और अगले 12 महीने।')}</p></div><span class="btn primary mini">${T('See my report →', 'मेरी रिपोर्ट देखें →')}</span></a>
      <div class="tool-grid">
        <a class="tool glass tilt reveal" href="#/panchang" style="--d:0.00s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>☽</b></div><h3>${T('Panchang & Rahu Kaal', 'पंचांग और राहु काल')}</h3><p>${T('Tithi, Choghadiya, sunrise for any city', 'तिथि, चौघड़िया, किसी भी शहर का सूर्योदय')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/kundli" style="--d:0.06s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>☉</b></div><h3>${T('Kundli', 'कुंडली')}</h3><p>${T('Birth chart, doshas, yogas, gemstone, PDF', 'जन्म कुंडली, दोष, योग, रत्न, PDF')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/milan" style="--d:0.12s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>♡</b></div><h3>${T('Guna Milan', 'गुण मिलान')}</h3><p>${T('36-guna matching, every koota explained', '36 गुण मिलान, हर कूट की व्याख्या')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/muhurat" style="--d:0.18s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>✧</b></div><h3>${T('Shubh Muhurat', 'शुभ मुहूर्त')}</h3><p>${T('Marriage, griha pravesh, vehicle, shop', 'विवाह, गृह प्रवेश, वाहन, दुकान')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/calendar/festivals" style="--d:0.24s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>☀</b></div><h3>${T('Festivals & Vrat', 'त्योहार और व्रत')}</h3><p>${T('Diwali, Ekadashi, Sankranti, eclipses', 'दीवाली, एकादशी, संक्रांति, ग्रहण')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/names" style="--d:0.30s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>✎</b></div><h3>${T('Baby names', 'शिशु के नाम')}</h3><p>${T('Names from the birth nakshatra', 'जन्म नक्षत्र से नाम')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/numerology" style="--d:0.36s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>№</b></div><h3>${T('Numerology', 'अंक ज्योतिष')}</h3><p>${T('Mulank, bhagyank, name number', 'मूलांक, भाग्यांक, नामांक')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
        <a class="tool glass tilt reveal" href="#/tools" style="--d:0.42s"><div class="t-ico"><i class="o1"></i><i class="o2"></i><b>⊞</b></div><h3>${T('All tools', 'सारे टूल')}</h3><p>${T('Search everything in one place', 'सब कुछ एक जगह खोजें')}</p><span class="rc-go">${T('Open →', 'खोलें →')}</span></a>
      </div>
    </div>
  </section>

  <section class="sec sec-blue" data-theme="blue" id="how">
    <div class="wrap">
      <header class="sec-head reveal"><p class="eyebrow blue"><i></i>${T('Why trust it', 'भरोसा क्यों')}</p>
        <h2>${T('Real <em>astronomy</em>, classical <em>jyotish</em>', 'असली <em>खगोल विज्ञान</em>, शास्त्रीय <em>ज्योतिष</em>')}</h2></header>
      <div class="how-grid">
        <div class="glass how reveal"><b>01</b><h3>${T('Real sky data', 'असली आकाश डेटा')}</h3><p>${T('Planet positions come from the astronomy-engine library (JPL-based), accurate to arc-minutes.', 'ग्रहों की स्थिति astronomy-engine (JPL आधारित) से आती है, जो कला-मिनट तक सही है।')}</p></div>
        <div class="glass how reveal" style="--d:.08s"><b>02</b><h3>${T('Lahiri ayanamsa', 'लाहिरी अयनांश')}</h3><p>${T('Sidereal zodiac with the Indian government standard (Chitrapaksha) ayanamsa, as used by most panchangs.', 'भारत सरकार के मानक (चित्रपक्ष) अयनांश के साथ निरयन राशि चक्र, जो अधिकांश पंचांग में उपयोग होता है।')}</p></div>
        <div class="glass how reveal" style="--d:.16s"><b>03</b><h3>${T('Gochar-based rashifal', 'गोचर आधारित राशिफल')}</h3><p>${T("Stars are computed from where the planets are today relative to your Moon sign. Words are picked to match.", 'सितारे आपकी चंद्र राशि से आज ग्रह कहाँ हैं, इससे निकलते हैं। शब्द उसी के अनुसार चुने जाते हैं।')}</p></div>
      </div>
      <p class="disclaimer reveal">${T('Astrology is guidance, not a guarantee. Predictions cannot be measured or proven. Please use them for reflection and entertainment, and take medical, legal and financial decisions with qualified professionals.', 'ज्योतिष मार्गदर्शन है, गारंटी नहीं। भविष्यवाणियों को मापा या सिद्ध नहीं किया जा सकता। इन्हें चिंतन और मनोरंजन के लिए लें, और चिकित्सा, क़ानून व वित्त के फ़ैसले योग्य विशेषज्ञों से लें।')}</p>
    </div>
  </section>`;
}

export function mountHome(root) {
  const el = $('#solar', root);
  const tip = $('#solar-tip', root);
  const dateEl = $('#sol-date', root);
  const fmt = (d) => d.toLocaleDateString(L(['en-IN', 'hi-IN']), { day: 'numeric', month: 'short', year: 'numeric' });
  solar = createSolar(el, {
    onTime: (d) => { dateEl.textContent = fmt(d); },
    onHover: (info, x, y) => {
      if (!info) { tip.classList.remove('show'); return; }
      const rect = el.getBoundingClientRect();
      tip.style.left = Math.min(rect.right - 250, Math.max(rect.left + 10, x + 18)) - rect.left + 'px';
      tip.style.top = Math.max(10, y - rect.top - 20) + 'px';
      if (info.kind === 'graha') {
        tip.innerHTML = `<div class="tip-h" style="--c:${info.color}"><b>${info.sym}</b> ${L(info.name)}</div>
          <div>${info.rashi.sym} ${L(info.rashi.n)} · ${fmtDeg(info.deg)}</div><div class="mute">${L(info.nak)}</div>`;
      } else {
        const names = info.planets.map((p) => `<span style="color:${PLANETS[p].color}">${PLANETS[p].sym} ${L(PLANETS[p].n)}</span>`).join(' · ');
        tip.innerHTML = `<div class="tip-h"><b>${info.rashi.sym}</b> ${L(info.rashi.n)}</div>
          <div class="mute">${nakList(info.rashi.nak)}</div>
          <div>${names || T('No graha here now', 'अभी कोई ग्रह नहीं')}</div>`;
      }
      tip.classList.add('show');
    },
  });
  const speed = $('#sol-speed', root), spd = $('#sol-spd', root), play = $('#sol-play', root);
  speed.addEventListener('input', () => { const v = +speed.value; solar.setSpeed(v); spd.textContent = (v > 0 ? '+' : '') + v + ' ' + T('d/s', 'दिन/से'); });
  play.addEventListener('click', () => { solar.setPaused(!solar.isPaused()); play.textContent = solar.isPaused() ? '▶' : '❚❚'; });
  $('#sol-live', root).addEventListener('click', () => { solar.live(); speed.value = 0; spd.textContent = T('Live', 'लाइव'); play.textContent = '❚❚'; });
  root.querySelectorAll('#sol-mode button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('#sol-mode button').forEach((x) => x.classList.toggle('on', x === b));
    solar.setMode(b.dataset.m === '1');
  }));
  // graha table <-> hover feedback
  root.querySelectorAll('.grow').forEach((r) => {
    r.addEventListener('pointerenter', () => r.classList.add('hl'));
    r.addEventListener('pointerleave', () => r.classList.remove('hl'));
  });
}
