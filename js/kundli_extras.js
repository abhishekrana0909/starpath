// Extra kundli sections: doshas, yogas, Sade Sati, gems and mantras.
import { T, L, fmtDate } from './i18n.js';
import { RASHI, PLANETS } from './data.js';
import { mangalDosh, kaalSarp, yogas, sadeSatiPeriods, remedies, GEM } from './yogas.js';
import { transit, sadeSati } from './rashifal.js';
import { rashiName } from './ui.js';

const REASON = {
  sign: ['Mars sits in a sign where the dosha is classically cancelled', 'मंगल ऐसी राशि में है जहाँ शास्त्रों में दोष का परिहार माना गया है'],
  own: ['Mars is in its own or exalted sign', 'मंगल स्वराशि या उच्च राशि में है'],
  'jupiter-conj': ['Jupiter is with Mars', 'गुरु मंगल के साथ है'],
  'jupiter-aspect': ['Jupiter looks at Mars', 'गुरु की दृष्टि मंगल पर है'],
};
const card = (cls, title, body, tag) => `<div class="dcard glass reveal ${cls}"><div class="dc-h"><h4>${title}</h4>${tag ? `<span class="dc-tag ${cls}">${tag}</span>` : ''}</div>${body}</div>`;

function mangalCard(k) {
  const m = mangalDosh(k);
  if (m.level === 'none') return card('ok', T('Mangal Dosh', 'मंगल दोष'), `<p>${T('Mars is not in the 1st, 2nd, 4th, 7th, 8th or 12th house from the Lagna or the Moon. No Mangal Dosh.', 'मंगल लग्न या चंद्र से 1, 2, 4, 7, 8 या 12वें भाव में नहीं है। मंगल दोष नहीं है।')}</p>`, T('Not present', 'नहीं है'));
  const lv = { strong: T('Strong', 'प्रबल'), present: T('Present', 'है'), mild: T('Mild', 'हल्का') }[m.level];
  let body = `<p>${m.fromLagna ? T(`Mars is in the ${m.hLagna}th house from the Lagna. `, `मंगल लग्न से ${m.hLagna}वें भाव में है। `) : ''}${m.fromMoon ? T(`It is in the ${m.hMoon}th house from the Moon. `, `चंद्र से ${m.hMoon}वें भाव में है। `) : ''}${m.fromVenus && !m.fromLagna ? T(`It is in the ${m.hVenus}th house from Venus. `, `शुक्र से ${m.hVenus}वें भाव में है। `) : ''}</p>`;
  body += `<p class="mute">${T('It matters mostly for marriage matching. Ideally match with a person who also has it, or a chart where it is cancelled. Traditional remedies: Hanuman puja, Tuesday fasting.', 'इसका असर मुख्य रूप से विवाह मिलान में देखा जाता है। अच्छा है कि साथी की कुंडली में भी हो या उसका परिहार हो। परंपरागत उपाय: हनुमान पूजा, मंगलवार का व्रत।')}</p>`;
  if (m.reduced) body += `<p class="good">${T('Effect is reduced because:', 'असर कम है क्योंकि:')} ${m.reasons.map((r) => L(REASON[r])).join('; ')}.</p>`;
  return card(m.reduced ? 'mid' : 'bad', T('Mangal Dosh', 'मंगल दोष'), body, `${lv}${m.reduced ? ' · ' + T('reduced', 'कम') : ''}`);
}

function kaalCard(k) {
  const c = kaalSarp(k);
  if (c.kind === 'none') return card('ok', T('Kaal Sarp Dosh', 'काल सर्प दोष'), `<p>${T('The seven planets are on both sides of the Rahu-Ketu axis. No Kaal Sarp Dosh.', 'सातों ग्रह राहु-केतु की दोनों ओर हैं। काल सर्प दोष नहीं है।')}</p>`, T('Not present', 'नहीं है'));
  const full = c.kind === 'full';
  const body = `<p>${full ? T(`All seven planets lie between Rahu and Ketu. This is ${L(c.name)} Kaal Sarp Dosh (Rahu in the ${c.rahuHouse}th house).`, `सातों ग्रह राहु और केतु के बीच हैं। यह ${L(c.name)} काल सर्प दोष है (राहु ${c.rahuHouse}वें भाव में)।`)
    : T(`Six planets lie on one side of the Rahu-Ketu axis. This is a partial Kaal Sarp pattern.`, `छह ग्रह राहु-केतु की एक ओर हैं। यह आंशिक काल सर्प स्थिति है।`)}</p>
    <p class="mute">${T('Astrologers differ on how strong this is. Often seen as early struggle and later success. Common remedies: Shiva worship, Nag Panchami puja.', 'इसके असर पर ज्योतिषियों में मतभेद है। अक्सर शुरुआती संघर्ष के बाद सफलता मानी जाती है। सामान्य उपाय: शिव पूजा, नाग पंचमी पूजन।')}</p>`;
  return card(full ? 'bad' : 'mid', T('Kaal Sarp Dosh', 'काल सर्प दोष'), body, full ? T('Present', 'है') : T('Partial', 'आंशिक'));
}

function sadeCard(k) {
  const mr = k.grahas.Moon.rashi;
  const s = sadeSati(mr, transit(new Date()));
  const p = sadeSatiPeriods(mr);
  const fmt = (d) => fmtDate(d, { month: 'short', year: 'numeric' });
  let status;
  if (s && s.kind === 'sade') status = T(`Sade Sati is running (phase ${s.phase} of 3).`, `साढ़ेसाती चल रही है (चरण ${s.phase}/3)।`);
  else if (s) status = T('Shani Dhaiya is running.', 'शनि ढैया चल रही है।');
  else status = T('Neither Sade Sati nor Dhaiya is running now.', 'अभी साढ़ेसाती या ढैया नहीं चल रही।');
  let when = '';
  if (p.current) when = T(`Current period: ${fmt(p.current.start)} to ${fmt(p.current.end)}.`, `वर्तमान अवधि: ${fmt(p.current.start)} से ${fmt(p.current.end)}।`);
  else if (p.next) when = T(`Next Sade Sati: ${fmt(p.next.start)} to ${fmt(p.next.end)}.`, `अगली साढ़ेसाती: ${fmt(p.next.start)} से ${fmt(p.next.end)}।`);
  const body = `<p>${status}</p>${when ? `<p>${when}</p>` : ''}<p class="mute">${T(`Counted from your Moon sign, ${rashiName(mr)}. It is a period of discipline and slow, steady growth, not only difficulty.`, `आपकी चंद्र राशि ${rashiName(mr)} से गिना गया। ये अनुशासन और धीमी पर पक्की प्रगति का समय है, सिर्फ़ कठिनाई का नहीं।`)}</p>`;
  return card(s ? 'mid' : 'ok', T('Sade Sati / Dhaiya', 'साढ़ेसाती / ढैया'), body, s ? T('Running', 'चल रही है') : T('Not now', 'अभी नहीं'));
}

function yogaCards(k) {
  const all = yogas(k);
  const here = all.filter((y) => y.present);
  if (!here.length) return `<p class="mute">${T('No major classical yoga or dosha from this list was found.', 'इस सूची का कोई प्रमुख शास्त्रीय योग या दोष नहीं मिला।')}</p>`;
  return `<div class="ycards">${here.map((y) => `<div class="ycard glass reveal ${y.good ? 'good' : 'care'}"><h4>${L(y.n)}</h4><p>${L(y.meaning)}</p></div>`).join('')}</div>`;
}

function gemTable(k) {
  const rows = remedies(k).map((r) => {
    const g = GEM[r.id], pl = PLANETS[r.id];
    return `<tr><td>${L(r.role)}</td><td><span class="gdot" style="--c:${pl.color}">${pl.sym}</span> ${L(pl.n)}</td>
      <td>${r.gem ? `<b>${L(g.gem)}</b><br><small>${L(g.metal)} · ${L(g.finger)} · ${L(g.day)}</small>` : '<span class="mute">-</span>'}</td>
      <td class="mantra">${L(g.mantra)}<br><small>${T('chant', 'जप')} ${g.count.toLocaleString('en-IN')}</small></td></tr>`;
  }).join('');
  return `<div class="tbl-wrap"><table class="tbl gem"><thead><tr><th>${T('For', 'किसके लिए')}</th><th>${T('Graha', 'ग्रह')}</th><th>${T('Gemstone', 'रत्न')}</th><th>${T('Mantra', 'मंत्र')}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="fine">${T('A gemstone should be worn only after a qualified astrologer checks the full chart. A wrong stone can do harm. Mantras are safe for anyone to chant.', 'रत्न तभी पहनें जब कोई योग्य ज्योतिषी पूरी कुंडली देख ले। गलत रत्न नुकसान कर सकता है। मंत्र जप कोई भी कर सकता है।')}</p>`;
}

export function extrasHtml(k) {
  return `
  <section class="k-extra">
    <h3 class="sub reveal">${T('Doshas', 'दोष')}</h3>
    <div class="dcards">${mangalCard(k)}${kaalCard(k)}${sadeCard(k)}</div>
    <h3 class="sub reveal">${T('Yogas in your chart', 'आपकी कुंडली के योग')}</h3>
    ${yogaCards(k)}
    <h3 class="sub reveal">${T('Gemstone and mantra', 'रत्न और मंत्र')}</h3>
    <div class="glass reveal">${gemTable(k)}</div>
  </section>`;
}
