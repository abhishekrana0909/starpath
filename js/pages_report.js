// "Meri Jeevan Report" page: one form, one complete plain-language report.
import { T, L, fmtDate, locale } from './i18n.js';
import { RASHI, PLANETS, NAKSHATRA } from './data.js';
import { kundli } from './astro.js';
import { periods, describeLord, lifeAreas, problems, timeline, UPAY, mantraOf } from './report.js';
import { placeHtml, mountPlace, readPlace, parseDT, datalist } from './pages_tools.js';
import { getProfiles, saveProfile } from './profiles.js';
import { esc, $, rashiName, store, todayISO } from './ui.js';
import { observeReveals } from './fx.js';
import { speak, stopSpeech, speechSupported } from './share.js';

const LEVEL = { good: ['Good', 'अच्छा'], mid: ['Average', 'ठीक-ठाक'], bad: ['Take care', 'संभलकर'] };
const ym = (d) => fmtDate(d, { month: 'short', year: 'numeric' });
const gdot = (id) => `<span class="gdot" style="--c:${PLANETS[id].color}">${PLANETS[id].sym}</span>`;
const pn = (id) => L(PLANETS[id].n);

export function reportHtml() {
  const f = store('kundli') || {};
  const saved = getProfiles();
  return `
  <section class="page-sec" data-theme="rose"><div class="wrap narrow">
    <header class="page-head reveal"><p class="eyebrow rose"><i></i>${T('My Life Report', 'मेरी जीवन रिपोर्ट')}</p>
      <h1>${T('Your life <em>right now</em>', 'आपका जीवन, <em>अभी</em>')}</h1>
      <p class="mute">${T('Enter your birth details once. See which dasha is running, how each part of life looks, what needs care and what you can do about it.', 'जन्म विवरण एक बार भरिए। देखिए कौन सी दशा चल रही है, जीवन का हर हिस्सा कैसा है, कहाँ ध्यान चाहिए और उसका हल क्या है।')}</p></header>
    <form id="r-form" class="glass form narrow-form reveal">
      ${saved.length ? `<label class="fld"><span>${T('Pick a saved person', 'सेव किया हुआ व्यक्ति चुनें')}</span><select id="r-saved"><option value="">-</option>${saved.map((p) => `<option value="${p.id}">${esc(p.n)}</option>`).join('')}</select></label>` : ''}
      <label class="fld"><span>${T('Name', 'नाम')}</span><input name="n" value="${esc(f.n || '')}" autocomplete="off"></label>
      <div class="row2"><label class="fld"><span>${T('Date of birth', 'जन्म तिथि')}</span><input type="date" name="d" required max="${todayISO()}" value="${f.d || ''}"></label>
      <label class="fld"><span>${T('Time of birth', 'जन्म समय')}</span><input type="time" name="t" value="${f.t || '12:00'}"></label></div>
      <label class="check"><input type="checkbox" name="unk"> ${T("I don't know the exact time", 'सही समय नहीं पता')}</label>
      ${placeHtml('r', f.city || 'Delhi', f)}
      <button class="btn primary magnetic" type="submit">${T('Show my report', 'मेरी रिपोर्ट दिखाएँ')}</button>
    </form>${datalist()}
    <div id="r-out"></div>
  </div></section>`;
}

function periodCard(k, id, label, start, end) {
  const d = describeLord(k, id);
  const pct = Math.max(0, Math.min(100, ((Date.now() - start) / (end - start)) * 100));
  return `<div class="glass rp-period reveal">
    <div class="rp-ph">${gdot(id)}<div><small>${label}</small><h3>${pn(id)}</h3></div><span class="rp-dates">${ym(start)} – ${ym(end)}</span></div>
    <span class="bar"><b style="--w:${pct.toFixed(0)}%"></b></span>
    <p>${L(d.theme)}</p><p>${L(d.where)}${d.rules ? ' ' + L(d.rules) : ''}</p>
    <p class="rp-verdict">${L(d.verdict)}</p></div>`;
}

function remedyHtml(planet, extra) {
  const u = UPAY[planet], m = mantraOf(planet);
  return `<ul class="rp-upay">
    <li><b>${T('Mantra', 'मंत्र')}:</b> ${L(m)} <small>${T('(11 or 108 times a day)', '(रोज़ 11 या 108 बार)')}</small></li>
    <li><b>${T('Donate', 'दान')}:</b> ${L(u.daan)} · ${L(u.vrat)}</li>
    <li><b>${T('Daily habit', 'रोज़ की आदत')}:</b> ${L(u.habit)}</li>
    ${extra ? `<li><b>${T('Also', 'साथ में')}:</b> ${L(extra)}</li>` : ''}</ul>`;
}

function reportResult(k, name, hasTime) {
  const { md, ad, pd } = periods(k);
  const areas = lifeAreas(k), probs = problems(k), months = timeline(k);
  const good = areas.filter((a) => a.level === 'good').map((a) => L(a.n));
  const care = areas.filter((a) => a.level === 'bad').map((a) => L(a.n));
  const moon = k.grahas.Moon;

  const areaCards = areas.map((a) => `<div class="glass rp-area ${a.level} reveal">
    <div class="rp-ah"><span class="rp-ico">${a.ico}</span><h4>${L(a.n)}</h4><span class="rp-tag ${a.level}">${L(LEVEL[a.level])}</span></div>
    <p class="rp-tip">${L(a.tip)}</p>
    <details><summary>${T('Why?', 'ऐसा क्यों?')}</summary><ul>${a.plus.map((x) => `<li class="good">+ ${L(x)}</li>`).join('')}${a.minus.map((x) => `<li class="care">− ${L(x)}</li>`).join('')}${!a.plus.length && !a.minus.length ? `<li>${T('No strong factor either way.', 'किसी ओर कोई ख़ास कारण नहीं।')}</li>` : ''}</ul></details></div>`).join('');

  const probCards = probs.length ? probs.map((p) => `<div class="glass rp-prob reveal">
    <h4>${gdot(p.planet)} ${L(p.title)}</h4>
    <p><b>${T('What it is', 'क्या है')}:</b> ${L(p.what)}</p>
    <p><b>${T('Possible effect', 'क्या असर हो सकता है')}:</b> ${L(p.effect)}</p>
    <p class="rp-h">${T('What you can do', 'हल / उपाय')}</p>${remedyHtml(p.planet, p.extra)}</div>`).join('')
    : `<div class="note">${T('No major problem from our list is active for you right now. Keep up good habits.', 'हमारी सूची की कोई बड़ी दिक्कत अभी आप पर सक्रिय नहीं है। अच्छी आदतें बनाए रखें।')}</div>`;

  const monthRows = months.map((m) => `<div class="rp-month ${m.level}">
    <div class="rp-mn"><b>${m.date.toLocaleDateString(locale(), { month: 'short' })}</b><small>${m.date.getFullYear()}</small></div>
    <div class="rp-mt"><span class="rp-tag ${m.level}">${L(LEVEL[m.level])}</span> ${T('Focus', 'ध्यान का विषय')}: ${L(m.focus)}
      <small>${pn(m.md)} · ${pn(m.ad)} · ${pn(m.pd)}</small></div></div>`).join('');

  const antars = md.antar.filter((a) => a.end.getTime() > Date.now()).slice(1, 4);
  const next = antars.map((a) => `<span class="chip">${gdot(a.lord)} ${pn(a.lord)} <small>${ym(a.start)} – ${ym(a.end)}</small></span>`).join('');

  return `
  <div class="rp">
    <div class="print-head"><h2>${esc(name || T('My Life Report', 'मेरी जीवन रिपोर्ट'))}</h2></div>
    <div class="glass rp-head reveal">
      <h2>${name ? esc(name) : T('Your report', 'आपकी रिपोर्ट')}</h2>
      <p>${T('Lagna', 'लग्न')} <b>${rashiName(k.lagna.rashi)}</b> · ${T('Moon sign', 'चंद्र राशि')} <b>${rashiName(moon.rashi)}</b> · ${T('Nakshatra', 'नक्षत्र')} <b>${L(NAKSHATRA[moon.nak])}</b></p>
      <p class="rp-sum">${T(`Right now you are in the <b>${pn(md.lord)}</b> mahadasha and <b>${pn(ad.lord)}</b> antardasha.`, `अभी आपकी <b>${pn(md.lord)}</b> की महादशा में <b>${pn(ad.lord)}</b> की अंतर्दशा चल रही है।`)}
        ${good.length ? T(`Going well: <b>${good.join(', ')}</b>.`, `अच्छा चल रहा है: <b>${good.join(', ')}</b>।`) : ''}
        ${care.length ? T(`Needs care: <b>${care.join(', ')}</b>.`, `ध्यान चाहिए: <b>${care.join(', ')}</b>।`) : T('No area is in the take-care zone.', 'कोई भी क्षेत्र चिंता वाली श्रेणी में नहीं है।')}</p>
      <div class="k-actions"><button type="button" class="btn mini" id="r-listen">♫ ${T('Listen', 'सुनिए')}</button><button type="button" class="btn mini" id="r-print">${T('Print / Save as PDF', 'प्रिंट / PDF सेव करें')}</button><button type="button" class="btn mini" id="r-save">${T('Save', 'सेव करें')}</button><span class="mute" id="r-msg"></span></div>
    </div>
    ${hasTime ? '' : `<div class="note warn">${T('Without the exact birth time the lagna and life areas may be wrong. Please confirm your birth time.', 'सही जन्म समय के बिना लग्न और जीवन के क्षेत्र गलत हो सकते हैं। जन्म समय पक्का कर लें।')}</div>`}

    <h3 class="sub reveal">${T('1. Your running dasha', '1. अभी कौन सी दशा चल रही है')}</h3>
    ${periodCard(k, md.lord, T('Mahadasha (the big period)', 'महादशा (बड़ा दौर)'), md.start, md.end)}
    ${periodCard(k, ad.lord, T('Antardasha (the period inside it)', 'अंतर्दशा (उसके अंदर का दौर)'), ad.start, ad.end)}
    ${pd ? `<div class="note reveal">${T(`This month's small period is <b>${pn(pd.lord)}</b> (${fmtDate(pd.start)} to ${fmtDate(pd.end)}).`, `अभी का छोटा दौर (प्रत्यंतर) <b>${pn(pd.lord)}</b> का है (${fmtDate(pd.start)} से ${fmtDate(pd.end)})।`)}</div>` : ''}
    ${next ? `<p class="mute reveal">${T('Coming next:', 'आगे आने वाले दौर:')}</p><div class="chips reveal">${next}</div>` : ''}

    <h3 class="sub reveal">${T('2. How your life looks now', '2. जीवन का हाल')}</h3>
    <div class="rp-areas">${areaCards}</div>

    <h3 class="sub reveal">${T('3. What needs care, and the remedy', '3. कहाँ दिक्कत है और उसका हल')}</h3>
    ${probCards}

    <h3 class="sub reveal">${T('4. The next 12 months', '4. अगले 12 महीने')}</h3>
    <div class="glass reveal rp-months">${monthRows}</div>

    <div class="note warn reveal">${T('This report follows traditional Jyotish rules. It shows tendencies, not certain events, and cannot be proven. For health, money and legal matters, please consult a qualified professional. Wear a gemstone only after an astrologer checks your full chart.', 'ये रिपोर्ट पारंपरिक ज्योतिष के नियमों पर बनी है। ये रुझान बताती है, पक्की घटनाएँ नहीं, और इसे सिद्ध नहीं किया जा सकता। सेहत, पैसे और कानून के मामलों में योग्य विशेषज्ञ की सलाह लें। रत्न ज्योतिषी से पूरी कुंडली दिखाकर ही पहनें।')}</div>
    <div class="btns center"><a class="btn ghost" href="#/kundli">${T('Full kundli', 'पूरी कुंडली')}</a><a class="btn ghost" href="#/milan">${T('Guna Milan', 'गुण मिलान')}</a></div>
  </div>`;
}

export function mountReport(root) {
  mountPlace(root);
  const form = $('#r-form', root), out = $('#r-out', root);
  let restoring = false;
  const pick = $('#r-saved', root);
  if (pick) pick.addEventListener('change', () => {
    const p = getProfiles().find((x) => x.id === pick.value); if (!p) return;
    form.n.value = p.n; form.d.value = p.d; form.t.value = p.t || '12:00';
    $('.pc', form).value = p.city || ''; $('.plat', form).value = p.lat; $('.plon', form).value = p.lon; $('.ptz', form).value = p.tz;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); stopSpeech();
    const fd = new FormData(form), pl = readPlace($('.place', form));
    if (!pl) return;
    const unk = !!fd.get('unk');
    const prof = { n: fd.get('n'), d: fd.get('d'), t: unk ? '12:00' : fd.get('t'), city: pl.name, lat: pl.lat, lon: pl.lon, tz: pl.tz };
    store('kundli', { ...prof, t: fd.get('t') });
    store('report_shown', true);
    const k = kundli(parseDT(fd.get('d'), fd.get('t'), pl.tz, unk), pl.lat, pl.lon);
    out.innerHTML = reportResult(k, prof.n, !unk);
    observeReveals(out);
    if (!restoring) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    restoring = false;
    const msg = $('#r-msg', out), listen = $('#r-listen', out);
    let talking = false;
    const reset = () => { talking = false; listen.textContent = '♫ ' + T('Listen', 'सुनिए'); };
    listen.addEventListener('click', () => {
      if (talking) { stopSpeech(); reset(); return; }
      if (!speechSupported()) { msg.textContent = T('This browser cannot read aloud.', 'ये ब्राउज़र बोलकर नहीं सुना सकता।'); return; }
      const text = [$('.rp-sum', out).textContent, ...[...out.querySelectorAll('.rp-area')].map((c) => `${c.querySelector('h4').textContent}: ${c.querySelector('.rp-tip').textContent}`)].join(' ');
      if (!speak(text, reset)) msg.textContent = T('No Hindi voice found on this device.', 'इस डिवाइस में हिंदी आवाज़ नहीं मिली।');
      talking = true; listen.textContent = '■ ' + T('Stop', 'रोकें');
    });
    $('#r-print', out).addEventListener('click', () => { out.querySelectorAll('details').forEach((d) => { d.open = true; }); window.print(); });
    $('#r-save', out).addEventListener('click', () => { saveProfile({ ...prof, n: prof.n || T('My kundli', 'मेरी कुंडली') }); msg.textContent = T('Saved.', 'सेव हो गई।'); });
  });
  // bring the report back after a language change or when returning to the page
  if (store('report_shown') && (store('kundli') || {}).d) { restoring = true; form.requestSubmit(); }
}
export { RASHI };
