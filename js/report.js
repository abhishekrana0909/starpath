// "Meri Jeevan Report": dasha, life areas, problems with remedies and a 12-month outlook,
// all worked out from the kundli. Every text is [English, Hindi]. Traditional guidance, not prediction.
import { RASHI_LORD, PLANETS } from './data.js';
import { transit, sadeSati, houseFrom } from './rashifal.js';
import { mangalDosh, kaalSarp, yogas, GEM } from './yogas.js';

const YEAR = 365.25 * 86400000;
const ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const YRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const KENDRA_TRIKONA = [1, 4, 5, 7, 9, 10, 11];
const DUSTHANA = [6, 8, 12];
const UPACHAYA = [3, 6, 10, 11];
const BENEFIC = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
const NODES = ['Rahu', 'Ketu'];
const fromTo = (a, b) => ((b - a + 12) % 12) + 1;
const P = (id) => PLANETS[id].n;

// What each house stands for
export const HOUSE_THEME = [null,
  ['yourself, health and confidence', 'स्वयं, शरीर और आत्मविश्वास'], ['money, family and speech', 'धन, परिवार और वाणी'], ['courage, effort and siblings', 'साहस, मेहनत और भाई-बहन'],
  ['home, mother, property and peace', 'घर, माता, संपत्ति और सुख'], ['intelligence, studies and children', 'बुद्धि, पढ़ाई और संतान'], ['work pressure, debts, rivals and illness', 'काम का दबाव, कर्ज़, विरोधी और रोग'],
  ['marriage and partnership', 'विवाह और साझेदारी'], ['sudden changes and research', 'अचानक बदलाव और शोध'], ['luck, father, faith and travel', 'भाग्य, पिता, धर्म और यात्रा'],
  ['career, name and responsibility', 'करियर, नाम और ज़िम्मेदारी'], ['income, gains and friends', 'आय, लाभ और मित्र'], ['expenses, sleep and foreign places', 'खर्च, नींद और विदेश']];

// What a dasha of each graha usually brings
const DASHA_THEME = {
  Sun: ['A time of authority, identity and government or senior-related matters. Confidence rises; ego clashes need care.', 'अधिकार, पहचान और सरकार या बड़ों से जुड़े काम का समय। आत्मविश्वास बढ़ता है, अहंकार के टकराव से बचें।'],
  Moon: ['A time of feelings, mother, home and public dealings. The mind changes quickly, so keep a routine.', 'भावनाओं, माँ, घर और जनता से जुड़े कामों का समय। मन जल्दी बदलता है, इसलिए दिनचर्या रखें।'],
  Mars: ['A time of energy, action, property and competition. Good for bold work; avoid anger and haste.', 'ऊर्जा, साहस, ज़मीन-जायदाद और मुकाबले का समय। मेहनत के काम अच्छे, गुस्सा और जल्दबाज़ी न करें।'],
  Mercury: ['A time of learning, business, writing and communication. Good for skills and trade; check details.', 'पढ़ाई, व्यापार, लेखन और बातचीत का समय। हुनर और कारोबार के लिए अच्छा, बारीकियाँ जाँचें।'],
  Jupiter: ['A time of growth, wisdom, family and blessings. Often good for studies, marriage and children.', 'तरक्की, ज्ञान, परिवार और आशीर्वाद का समय। पढ़ाई, विवाह और संतान के लिए अक्सर अच्छा।'],
  Venus: ['A time of comfort, love, vehicles, art and money. Good for relationships; avoid overspending.', 'सुख, प्रेम, वाहन, कला और धन का समय। रिश्तों के लिए अच्छा, फ़िज़ूलखर्ची से बचें।'],
  Saturn: ['A time of hard work, discipline and responsibility. Results come slowly but last.', 'कड़ी मेहनत, अनुशासन और ज़िम्मेदारी का समय। फल धीरे मिलते हैं पर टिकते हैं।'],
  Rahu: ['A time of ambition, sudden turns, technology and foreign links. Big chances and also confusion.', 'महत्वाकांक्षा, अचानक मोड़, तकनीक और विदेश से जुड़ाव का समय। बड़े मौके भी, उलझन भी।'],
  Ketu: ['A time of letting go, inner search and focus. Worldly things may feel less exciting; good for spirituality.', 'छोड़ने, भीतर झाँकने और एकाग्रता का समय। दुनियादारी फीकी लग सकती है, अध्यात्म के लिए अच्छा।'],
};

// Safe remedies: mantra (from GEM), giving, fasting day, daily habit
export const UPAY = {
  Sun: { daan: ['Wheat, jaggery or copper', 'गेहूँ, गुड़ या तांबा'], vrat: ['Sunday', 'रविवार'], habit: ['Rise before sunrise, offer water to the Sun, respect your father.', 'सूर्योदय से पहले उठें, सूर्य को जल दें, पिता का आदर करें।'] },
  Moon: { daan: ['Rice, milk or white cloth', 'चावल, दूध या सफ़ेद कपड़ा'], vrat: ['Monday', 'सोमवार'], habit: ['Meditate for 10 minutes, respect your mother, sleep on time.', 'रोज़ 10 मिनट ध्यान करें, माँ का आदर करें, समय पर सोएँ।'] },
  Mars: { daan: ['Red lentils (masoor) or red cloth', 'मसूर दाल या लाल कपड़ा'], vrat: ['Tuesday', 'मंगलवार'], habit: ['Exercise daily, read Hanuman Chalisa, pause before reacting.', 'रोज़ व्यायाम करें, हनुमान चालीसा पढ़ें, गुस्से में रुककर बोलें।'] },
  Mercury: { daan: ['Green moong, or green fodder to a cow', 'हरी मूंग, या गाय को हरा चारा'], vrat: ['Wednesday', 'बुधवार'], habit: ['Write down plans, speak carefully, read papers before signing.', 'योजना लिखें, सोचकर बोलें, दस्तख़त से पहले काग़ज़ पढ़ें।'] },
  Jupiter: { daan: ['Chana dal, turmeric or yellow cloth', 'चना दाल, हल्दी या पीला कपड़ा'], vrat: ['Thursday', 'गुरुवार'], habit: ['Respect teachers and elders, read something good daily.', 'गुरु और बड़ों का आदर करें, रोज़ कुछ अच्छा पढ़ें।'] },
  Venus: { daan: ['White sweets, curd or white cloth', 'सफ़ेद मिठाई, दही या सफ़ेद कपड़ा'], vrat: ['Friday', 'शुक्रवार'], habit: ['Keep yourself and your home clean, respect your partner.', 'साफ़-सफ़ाई रखें, जीवनसाथी का सम्मान करें।'] },
  Saturn: { daan: ['Black sesame, mustard oil, or help a labourer', 'काले तिल, सरसों का तेल, या किसी मज़दूर की मदद'], vrat: ['Saturday', 'शनिवार'], habit: ['Be punctual, finish what you start, help the elderly and workers.', 'समय के पाबंद रहें, शुरू किया काम पूरा करें, बुज़ुर्गों और मज़दूरों की मदद करें।'] },
  Rahu: { daan: ['A blanket or mustard to someone in need', 'किसी ज़रूरतमंद को कंबल या सरसों'], vrat: ['Saturday', 'शनिवार'], habit: ['Avoid shortcuts and intoxicants, reduce phone time at night.', 'शॉर्टकट और नशे से बचें, रात को फ़ोन कम चलाएँ।'] },
  Ketu: { daan: ['A blanket, or feed street dogs', 'कंबल, या कुत्तों को रोटी'], vrat: ['Tuesday', 'मंगलवार'], habit: ['Keep life simple, worship Ganesha, sit quietly every day.', 'सादा जीवन रखें, गणेश पूजा करें, रोज़ कुछ देर शांत बैठें।'] },
};
export const mantraOf = (id) => GEM[id].mantra;

const dignityBad = (g) => g.dignity === 'debilitated';
const dignityGood = (g) => g.dignity === 'own' || g.dignity === 'exalted';

/** Simple strength of a graha as a period lord: -2 .. +2 */
export function lordQuality(k, id) {
  const g = k.grahas[id];
  let q = 0;
  if (dignityGood(g)) q += 1; else if (dignityBad(g)) q -= 1;
  if (KENDRA_TRIKONA.includes(g.house)) q += 1; else if (DUSTHANA.includes(g.house)) q -= 1;
  return q;
}

// ---------------- current periods ----------------
export function periods(k, now = new Date()) {
  const t = now.getTime();
  const md = k.dasha.find((d) => t >= d.start.getTime() && t < d.end.getTime()) || k.dasha[0];
  const ad = md.antar.find((a) => t >= a.start.getTime() && t < a.end.getTime()) || md.antar[0];
  return { md, ad, pd: pratyantars(md, ad).find((p) => t >= p.start.getTime() && t < p.end.getTime()) || null };
}
/** Sub-sub periods inside an antardasha. */
export function pratyantars(md, ad) {
  const len = (YRS[md.lord] * YRS[ad.lord] / 120) * YEAR;
  let cur = ad.end.getTime() - len;
  const at = ORDER.indexOf(ad.lord);
  const out = [];
  for (let i = 0; i < 9; i++) {
    const lord = ORDER[(at + i) % 9];
    const l = len * YRS[lord] / 120;
    out.push({ lord, start: new Date(cur), end: new Date(cur + l) });
    cur += l;
  }
  return out;
}
/** Plain-language lines about a period lord in this chart. */
export function describeLord(k, id) {
  const g = k.grahas[id], h = g.house, q = lordQuality(k, id);
  const owns = [];
  for (let i = 1; i <= 12; i++) if (RASHI_LORD[(k.lagna.rashi + i - 1) % 12] === id) owns.push(i);
  return {
    theme: DASHA_THEME[id], house: h, owns, quality: q,
    where: [`In your chart ${P(id)[0]} sits in house ${h}: ${HOUSE_THEME[h][0]}.`, `आपकी कुंडली में ${P(id)[1]} ${h}वें भाव में है: ${HOUSE_THEME[h][1]}।`],
    rules: owns.length ? [`It rules house ${owns.join(' and ')}: ${owns.map((o) => HOUSE_THEME[o][0]).join('; ')}. These matters become active now.`, `ये ${owns.join(' और ')}वें भाव का स्वामी है: ${owns.map((o) => HOUSE_THEME[o][1]).join('; ')}। ये बातें अभी सक्रिय रहती हैं।`] : null,
    verdict: q >= 1 ? ['Overall a supportive period for you.', 'कुल मिलाकर ये आपके लिए सहायक समय है।'] : q <= -1 ? ['This period asks for patience and care. The remedy below helps you stay steady.', 'ये समय धैर्य और सावधानी माँगता है। नीचे दिया उपाय संतुलन रखने में मदद करेगा।'] : ['A mixed period: effort decides the result.', 'मिला-जुला समय: नतीजा आपकी मेहनत तय करेगी।'],
  };
}

// ---------------- life areas ----------------
const AREAS = [
  { key: 'career', ico: '⚑', n: ['Career and work', 'करियर और काम'], houses: [10, 6],
    tip: { good: ['Take on responsibility and show your work. A good time to move up.', 'ज़िम्मेदारी लें और अपना काम दिखाएँ। आगे बढ़ने का अच्छा समय।'], mid: ['Stay regular and add one skill. Do not quit without a plan.', 'नियमित रहें और एक नया हुनर जोड़ें। बिना योजना के काम न छोड़ें।'], bad: ['Keep your current work safe, avoid fights with seniors and prepare quietly.', 'अभी का काम संभालें, वरिष्ठों से टकराव से बचें और चुपचाप तैयारी करें।'] } },
  { key: 'money', ico: '₹', n: ['Money', 'पैसा'], houses: [2, 11],
    tip: { good: ['Save a fixed part of income first. Good time to clear dues.', 'आय का तय हिस्सा पहले बचाएँ। बकाया चुकाने का अच्छा समय।'], mid: ['Make a monthly budget and keep an emergency fund.', 'महीने का बजट बनाएँ और आपातकाल के लिए पैसा रखें।'], bad: ['Do not lend or gamble. Take investment decisions only with an expert.', 'उधार न दें, सट्टा न लगाएँ। निवेश का फ़ैसला जानकार से पूछकर लें।'] } },
  { key: 'love', ico: '♡', n: ['Marriage and relationship', 'शादी और रिश्ते'], houses: [7],
    tip: { good: ['A warm period for bonding, proposals and family talks.', 'रिश्ते मज़बूत करने, रिश्ते की बात और परिवार से चर्चा का अच्छा समय।'], mid: ['Give time and listen. Small gestures matter.', 'समय दें और सुनें। छोटी-छोटी बातें मायने रखती हैं।'], bad: ['Do not decide in anger. Talk calmly, and seek counsel from someone you trust.', 'गुस्से में फ़ैसला न लें। शांति से बात करें और किसी भरोसेमंद की सलाह लें।'] } },
  { key: 'health', ico: '✚', n: ['Health', 'सेहत'], houses: [1],
    tip: { good: ['Use the energy to build a fitness habit.', 'इस ऊर्जा से कसरत की आदत बनाएँ।'], mid: ['Sleep on time, eat simple food and walk daily.', 'समय पर सोएँ, सादा खाएँ और रोज़ टहलें।'], bad: ['Do not ignore symptoms. See a doctor and get a routine check-up.', 'किसी तकलीफ़ को न टालें। डॉक्टर को दिखाएँ और जाँच कराएँ।'] } },
  { key: 'family', ico: '⌂', n: ['Home and family', 'घर और परिवार'], houses: [4, 2],
    tip: { good: ['Good for home work, property papers and time with family.', 'घर के काम, संपत्ति के काग़ज़ और परिवार के साथ समय के लिए अच्छा।'], mid: ['Share duties and keep speech soft.', 'ज़िम्मेदारियाँ बाँटें और वाणी मीठी रखें।'], bad: ['Avoid property disputes and harsh words. Patience keeps peace.', 'संपत्ति के झगड़े और कड़वे शब्दों से बचें। धैर्य से शांति रहेगी।'] } },
  { key: 'study', ico: '✎', n: ['Studies, children and luck', 'पढ़ाई, संतान और भाग्य'], houses: [5, 9],
    tip: { good: ['Start a course, an exam preparation or a new idea.', 'कोई कोर्स, परीक्षा की तैयारी या नया विचार शुरू करें।'], mid: ['Study at a fixed hour every day.', 'रोज़ एक तय समय पर पढ़ें।'], bad: ['Revise more and do not rely on luck. Ask a teacher for guidance.', 'ज़्यादा दोहराएँ, सिर्फ़ भाग्य पर न रहें। गुरु से मार्गदर्शन लें।'] } },
];

function aspectsHouse(planet, pRashi, hRashi) {
  const d = fromTo(pRashi, hRashi);
  if (planet === 'Jupiter') return [1, 5, 7, 9].includes(d);
  if (planet === 'Saturn') return [1, 3, 7, 10].includes(d);
  return d === 1;
}

export function lifeAreas(k, now = new Date()) {
  const { md, ad } = periods(k, now);
  const tr = transit(now);
  const lag = k.lagna.rashi;
  return AREAS.map((a) => {
    let score = 0;
    const plus = [], minus = [];
    const add = (v, en, hi) => { score += v; (v > 0 ? plus : minus).push([en, hi]); };
    a.houses.forEach((h, i) => {
      const w = i === 0 ? 1 : 0.5;
      const sign = (lag + h - 1) % 12, lord = RASHI_LORD[sign], lg = k.grahas[lord];
      if (KENDRA_TRIKONA.includes(lg.house)) add(1.5 * w, `The lord of house ${h} (${P(lord)[0]}) is well placed in house ${lg.house}.`, `${h}वें भाव का स्वामी ${P(lord)[1]} अच्छे ${lg.house}वें भाव में है।`);
      else if (DUSTHANA.includes(lg.house) && lg.house !== h) add(-1.5 * w, `The lord of house ${h} (${P(lord)[0]}) is in the difficult house ${lg.house}.`, `${h}वें भाव का स्वामी ${P(lord)[1]} कठिन ${lg.house}वें भाव में है।`);
      if (dignityGood(lg)) add(1.5 * w, `${P(lord)[0]} is strong (own or exalted sign).`, `${P(lord)[1]} मज़बूत है (स्वराशि या उच्च)।`);
      if (dignityBad(lg)) add(-1.5 * w, `${P(lord)[0]} is weak (debilitated).`, `${P(lord)[1]} कमज़ोर (नीच) है।`);
      for (const [id, g] of Object.entries(k.grahas)) {
        if (g.house !== h) continue;
        if (BENEFIC.includes(id)) add(0.75 * w, `${P(id)[0]} in house ${h} helps.`, `${h}वें भाव में ${P(id)[1]} सहायक है।`);
        else if (UPACHAYA.includes(h)) add(0.5 * w, `${P(id)[0]} in house ${h} gives fighting strength.`, `${h}वें भाव में ${P(id)[1]} संघर्ष की ताक़त देता है।`);
        else add(-0.75 * w, `${P(id)[0]} in house ${h} brings pressure.`, `${h}वें भाव में ${P(id)[1]} दबाव लाता है।`);
      }
      if (w === 1) {
        if (k.grahas.Jupiter.house !== h && aspectsHouse('Jupiter', k.grahas.Jupiter.rashi, sign)) add(1, `Jupiter's blessing falls on house ${h}.`, `${h}वें भाव पर गुरु की शुभ दृष्टि है।`);
        if (k.grahas.Saturn.house !== h && aspectsHouse('Saturn', k.grahas.Saturn.rashi, sign)) add(-0.75, `Saturn looks at house ${h}: results come with delay.`, `${h}वें भाव पर शनि की दृष्टि है: फल देर से मिलता है।`);
        if (aspectsHouse('Jupiter', tr.Jupiter, sign)) add(1, 'Jupiter is currently supporting this area.', 'अभी गोचर का गुरु इस क्षेत्र को सहारा दे रहा है।');
        if (aspectsHouse('Saturn', tr.Saturn, sign) && !UPACHAYA.includes(h)) add(-1, 'Saturn is currently testing this area.', 'अभी गोचर का शनि इस क्षेत्र की परीक्षा ले रहा है।');
      }
      for (const [id, tag] of [[md.lord, ['Mahadasha', 'महादशा']], [ad.lord, ['Antardasha', 'अंतर्दशा']]]) {
        if (lord !== id && k.grahas[id].house !== h) continue;
        const q = lordQuality(k, id);
        if (q >= 0) add(0.75 * w, `Your running ${tag[0]} (${P(id)[0]}) activates this area favourably.`, `चल रही ${tag[1]} (${P(id)[1]}) इस क्षेत्र को अच्छे से जगा रही है।`);
        else add(-0.75 * w, `Your running ${tag[0]} (${P(id)[0]}) puts strain here.`, `चल रही ${tag[1]} (${P(id)[1]}) यहाँ तनाव देती है।`);
      }
    });
    if (a.key === 'health') {
      for (const id of new Set([md.lord, ad.lord])) {
        const h = k.grahas[id].house;
        if (h === 6 || h === 8) add(-0.75, `The running period lord ${P(id)[0]} is in house ${h}: take care of health.`, `चल रही दशा का ग्रह ${P(id)[1]} ${h}वें भाव में है: सेहत का ध्यान रखें।`);
      }
    }
    const level = score >= 2.5 ? 'good' : score <= -0.5 ? 'bad' : 'mid';
    const uniq = (arr) => arr.filter((x, i) => arr.findIndex((y) => y[0] === x[0]) === i);
    return { key: a.key, ico: a.ico, n: a.n, score, level, plus: uniq(plus).slice(0, 3), minus: uniq(minus).slice(0, 3), tip: a.tip[level] };
  });
}

// ---------------- problems and remedies ----------------
export function problems(k, now = new Date()) {
  const out = [];
  const g = k.grahas, tr = transit(now), moon = g.Moon.rashi;
  const { md, ad } = periods(k, now);
  const add = (key, title, what, effect, planet, extra) => out.push({ key, title, what, effect, planet, extra });

  const s = sadeSati(moon, tr);
  if (s && s.kind === 'sade') add('sade', ['Sade Sati', 'साढ़ेसाती'], [`Saturn is moving near your Moon sign (phase ${s.phase} of 3).`, `शनि आपकी चंद्र राशि के पास चल रहे हैं (चरण ${s.phase}/3)।`], ['Extra responsibility, delays and mental pressure are possible. It also builds maturity.', 'ज़िम्मेदारी, देरी और मानसिक दबाव बढ़ सकता है। यही समय परिपक्व भी बनाता है।'], 'Saturn', ['Hanuman Chalisa on Saturdays.', 'शनिवार को हनुमान चालीसा पढ़ें।']);
  else if (s) add('dhaiya', ['Shani Dhaiya', 'शनि ढैया'], [`Saturn is in house ${s.h} from your Moon.`, `शनि आपकी चंद्र राशि से ${s.h}वें भाव में हैं।`], ['Home matters or sudden changes may need patience.', 'घर के मामले या अचानक बदलाव धैर्य माँग सकते हैं।'], 'Saturn');

  const m = mangalDosh(k);
  if (m.level !== 'none' && !(m.level === 'mild' && m.reduced)) add('mangal', ['Mangal Dosh', 'मंगल दोष'], [`Mars is in a Mangal position${m.reduced ? ', though its effect is reduced in your chart' : ''}.`, `मंगल मांगलिक स्थान पर है${m.reduced ? ', पर आपकी कुंडली में असर कम है' : ''}।`], ['Matters mainly for marriage: tempers can rise in a relationship. Match kundlis before marriage.', 'असर मुख्यतः विवाह पर: रिश्ते में गुस्सा बढ़ सकता है। शादी से पहले कुंडली मिलाएँ।'], 'Mars');

  const ks = kaalSarp(k);
  if (ks.kind !== 'none') add('kaal', ks.kind === 'full' ? ['Kaal Sarp Dosh', 'काल सर्प दोष'] : ['Partial Kaal Sarp', 'आंशिक काल सर्प'], ['Planets are gathered on one side of Rahu and Ketu.', 'ग्रह राहु-केतु के एक ओर हैं।'], ['Often seen as ups and downs early on, with success coming later. Astrologers differ on its strength.', 'अक्सर शुरू में उतार-चढ़ाव और बाद में सफलता मानी जाती है। इसके असर पर मतभेद है।'], 'Rahu', ['Offer water to a Shivling on Mondays.', 'सोमवार को शिवलिंग पर जल चढ़ाएँ।']);

  const yg = yogas(k);
  const cancelled = new Set(yg.filter((y) => y.key.startsWith('nb-') && y.present).map((y) => y.key.slice(3)));
  for (const id of Object.keys(g)) {
    if (NODES.includes(id) || g[id].dignity !== 'debilitated' || cancelled.has(id)) continue;
    add('deb-' + id, [`Weak ${P(id)[0]}`, `कमज़ोर ${P(id)[1]}`], [`${P(id)[0]} is debilitated in house ${g[id].house}.`, `${P(id)[1]} ${g[id].house}वें भाव में नीच का है।`], [`Care is needed in ${HOUSE_THEME[g[id].house][0]}.`, `${HOUSE_THEME[g[id].house][1]} में सावधानी रखें।`], id);
  }
  for (const y of yg) {
    const map = { gurucandal: 'Jupiter', angarak: 'Mars', grahan: 'Rahu', vish: 'Saturn', kemdrum: 'Moon' };
    if (y.present && map[y.key]) add(y.key, y.n, ['This combination is in your birth chart.', 'ये योग आपकी जन्म कुंडली में है।'], y.meaning, map[y.key]);
  }
  for (const [lord, tag] of [[md.lord, ['Mahadasha', 'महादशा']], [ad.lord, ['Antardasha', 'अंतर्दशा']]]) {
    if (lordQuality(k, lord) > -1 || out.some((o) => o.planet === lord)) continue;
    add('dasha-' + lord, [`${P(lord)[0]} ${tag[0]} needs care`, `${P(lord)[1]} ${tag[1]} में सावधानी`], [`${P(lord)[0]} is not well placed in your chart (house ${g[lord].house}).`, `${P(lord)[1]} कुंडली में अनुकूल जगह पर नहीं है (${g[lord].house}वाँ भाव)।`], [`While it runs, take care of ${HOUSE_THEME[g[lord].house][0]}.`, `जब तक ये चले, ${HOUSE_THEME[g[lord].house][1]} का ध्यान रखें।`], lord);
  }
  const rh = houseFrom(moon, tr.Rahu);
  if ([1, 8, 12].includes(rh)) add('rahu-tr', ['Rahu transit', 'राहु का गोचर'], [`Rahu is now in house ${rh} from your Moon.`, `राहु अभी आपकी चंद्र राशि से ${rh}वें भाव में हैं।`], ['Restless mind or confusion is possible. Check facts before big steps.', 'मन बेचैन या उलझा रह सकता है। बड़े कदम से पहले तथ्य जाँचें।'], 'Rahu');
  return out;
}

// ---------------- next 12 months ----------------
const GOOD_H = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Jupiter: [2, 5, 7, 9, 11], Saturn: [3, 6, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mercury: [2, 4, 6, 8, 10, 11], Rahu: [3, 6, 10, 11] };
const WEIGHT = { Jupiter: 2.5, Saturn: 2, Sun: 1, Mars: 1, Venus: 0.75, Mercury: 0.75, Rahu: 1 };
const FOCUS = {
  Sun: ['work recognition, papers and seniors', 'काम में पहचान, सरकारी काग़ज़ और बड़े लोग'], Moon: ['home, mother and peace of mind', 'घर, माँ और मन की शांति'], Mars: ['effort, property and competition', 'मेहनत, ज़मीन-जायदाद और मुकाबला'],
  Mercury: ['study, business and agreements', 'पढ़ाई, कारोबार और समझौते'], Jupiter: ['growth, family and good advice', 'तरक्की, परिवार और अच्छी सलाह'], Venus: ['relationships, comfort and purchases', 'रिश्ते, सुख-सुविधा और ख़रीद'],
  Saturn: ['duty, patience and long-term work', 'कर्तव्य, धैर्य और लंबे काम'], Rahu: ['new chances, travel and caution', 'नए मौके, यात्रा और सावधानी'], Ketu: ['reflection and finishing old matters', 'आत्मचिंतन और पुराने काम निपटाना'],
};

export function timeline(k, now = new Date()) {
  const moon = k.grahas.Moon.rashi;
  const rows = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() + i, 15, 12);
    const tr = transit(date);
    let got = 0, tot = 0;
    for (const [id, w] of Object.entries(WEIGHT)) { tot += w; if (GOOD_H[id].includes(houseFrom(moon, tr[id]))) got += w; }
    const { md, ad, pd } = periods(k, date);
    const sub = pd ? pd.lord : ad.lord;
    const score = got / tot + 0.06 * lordQuality(k, ad.lord) + 0.05 * lordQuality(k, sub);
    const level = score >= 0.52 ? 'good' : score >= 0.32 ? 'mid' : 'bad';
    rows.push({ date, score, level, md: md.lord, ad: ad.lord, pd: sub, focus: FOCUS[sub] });
  }
  return rows;
}
