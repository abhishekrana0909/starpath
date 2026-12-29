import { initBackground } from './bg.js';
import { initFX, observeReveals } from './fx.js';
import { T, getLang, setLang } from './i18n.js';
import { homeHtml, mountHome, disposeHome } from './pages_home.js';
import { rashifalHtml, mountRashifal, rashiPageHtml } from './pages_rashifal.js';
import { finderHtml, mountFinder, kundliHtml, mountKundli, milanHtml, mountMilan, aboutHtml } from './pages_tools.js';
import { panchangHtml, mountPanchang, calendarHtml, mountCalendar, muhuratHtml, mountMuhurat, numerologyHtml, mountNumerology, namesHtml, mountNames, savedHtml, mountSaved, toolsHtml, mountTools } from './pages_more.js';
import { reportHtml, mountReport } from './pages_report.js';
import { runCounters } from './ui.js';
import { clearDrafts, keepDraftsOnce, pageChanged, draft } from './drafts.js';
import { stopSpeech } from './share.js';

const app = document.getElementById('app');
const bg = initBackground(document.getElementById('bg'));
initFX();

// Main menu: kept short on purpose. Everything else lives under "All tools".
const NAV = [
  ['home', '#/', 'Home', 'होम', '⌂'], ['rashifal', '#/rashifal', 'Rashifal', 'राशिफल', '✦'], ['panchang', '#/panchang', 'Panchang', 'पंचांग', '☽'],
  ['kundli', '#/kundli', 'Kundli', 'कुंडली', '☉'], ['milan', '#/milan', 'Guna Milan', 'गुण मिलान', '♡'], ['tools', '#/tools', 'All Tools', 'सारे टूल', '⊞'],
];
const GROUP = { rashi: 'rashifal', finder: 'tools', panchang: 'panchang', calendar: 'panchang', muhurat: 'panchang', saved: 'kundli', report: 'kundli', numerology: 'tools', names: 'tools', about: 'tools' };

function buildChrome(active) {
  const hi = getLang() === 'hi';
  document.getElementById('nav-links').innerHTML = NAV.map(([k, h, en, hin]) => `<a href="${h}" class="${k === active ? 'on' : ''}">${hi ? hin : en}</a>`).join('');
  document.getElementById('lang-btn').innerHTML = `<b class="${hi ? 'on' : ''}">हिं</b><b class="${hi ? '' : 'on'}">EN</b>`;
  document.getElementById('bottom-nav').innerHTML = NAV.filter((n) => n[0] !== 'milan').map(([k, h, en, hin, ico]) => `<a href="${h}" class="${k === active ? 'on' : ''}"><i>${ico}</i><span>${hi ? hin : en}</span></a>`).join('');
  document.getElementById('foot-text').textContent = T('StarPath is guidance, not a guarantee. Planet positions: astronomy-engine · Lahiri ayanamsa.', 'स्टारपाथ मार्गदर्शन है, गारंटी नहीं। ग्रह स्थिति: astronomy-engine · लाहिरी अयनांश।');
  document.getElementById('foot-links').innerHTML = [...NAV.slice(1), ['about', '#/about', 'About', 'परिचय']].map(([k, h, en, hin]) => `<a href="${h}">${hi ? hin : en}</a>`).join('');
}

function parse() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { name: parts[0] || 'home', args: parts.slice(1) };
}

let lastKey = '';
let lastPage = null;

// every form gets a button that empties it
function addClearButtons() {
  app.querySelectorAll('form').forEach((form) => {
    if (form.closest('.citybar') || form.querySelector('.f-clear')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn mini f-clear';
    b.textContent = '\u21BA ' + T('Clear details', 'साफ़ करें (नया भरें)');
    b.addEventListener('click', () => { clearDrafts(); render(); window.scrollTo(0, 0); });
    form.appendChild(b);
  });
}
// links that should carry the filled details to the next page
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('[data-keep]')) { keepDraftsOnce(); draft('report_shown', true); }
});
function render() {
  disposeHome(); stopSpeech();
  const { name, args } = parse();
  const key = location.hash;
  const sameRoute = key === lastKey;
  lastKey = key;
  if (lastPage !== null && lastPage !== name) pageChanged(name);
  lastPage = name;
  document.body.dataset.route = name;
  let title = 'StarPath';
  switch (name) {
    case 'rashifal': {
      const tab = ['daily', 'weekly', 'monthly'].includes(args[1]) ? args[1] : 'daily';
      const draw = (off = 0) => { app.innerHTML = rashifalHtml(args[0], tab, off); mountRashifal(app, args[0], tab, draw); observeReveals(app); };
      draw(0); title = T('Rashifal', 'राशिफल'); break;
    }
    case 'rashi': app.innerHTML = rashiPageHtml(args[0]); title = T('Rashi', 'राशि'); break;
    case 'finder': { const tab = ['birth', 'name', 'date'].includes(args[0]) ? args[0] : 'birth'; app.innerHTML = finderHtml(tab); mountFinder(app, tab); title = T('Find my rashi', 'मेरी राशि'); break; }
    case 'kundli': app.innerHTML = kundliHtml(); mountKundli(app); title = T('Kundli', 'कुंडली'); break;
    case 'milan': app.innerHTML = milanHtml(); mountMilan(app); title = T('Guna Milan', 'गुण मिलान'); break;
    case 'panchang': app.innerHTML = panchangHtml(args[0]); mountPanchang(app, render); title = T('Panchang', 'पंचांग'); break;
    case 'calendar': app.innerHTML = calendarHtml(args[0], args[1], args[2]); mountCalendar(app, render); title = T('Hindu Calendar', 'हिंदू कैलेंडर'); break;
    case 'muhurat': app.innerHTML = muhuratHtml(args[0], args[1]); mountMuhurat(app, render); title = T('Shubh Muhurat', 'शुभ मुहूर्त'); break;
    case 'numerology': app.innerHTML = numerologyHtml(); mountNumerology(app); title = T('Numerology', 'अंक ज्योतिष'); break;
    case 'names': { const tab = args[0] === 'pick' ? 'pick' : 'birth'; app.innerHTML = namesHtml(tab); mountNames(app, tab); title = T('Baby names', 'शिशु के नाम'); break; }
    case 'saved': app.innerHTML = savedHtml(); mountSaved(app, render); title = T('Saved kundlis', 'सेव कुंडलियाँ'); break;
    case 'report': app.innerHTML = reportHtml(); mountReport(app); title = T('My Life Report', 'मेरी जीवन रिपोर्ट'); break;
    case 'tools': app.innerHTML = toolsHtml(); mountTools(app); title = T('All tools', 'सारे टूल'); break;
    case 'about': app.innerHTML = aboutHtml(); title = T('About', 'परिचय'); break;
    default: app.innerHTML = homeHtml(); mountHome(app); break;
  }
  document.title = (title === 'StarPath' ? 'StarPath · ' + T('Rashifal, Kundli, Guna Milan', 'राशिफल, कुंडली, गुण मिलान') : title + ' · StarPath');
  const active = NAV.some((n) => n[0] === name) ? name : (GROUP[name] || 'home');
  buildChrome(active);
  document.getElementById('nav').classList.remove('open');
  if (!sameRoute) window.scrollTo(0, 0);
  addClearButtons();
  observeReveals(app);
  runCounters(app);
  watchThemes();
}

// colour the smoke by the section in view
let themeRaf = 0;
function watchThemes() {
  const apply = () => {
    themeRaf = 0;
    const secs = [...app.querySelectorAll('[data-theme]')];
    if (!secs.length) { bg.setTheme('hero'); return; }
    const mid = innerHeight * 0.45;
    let pick = secs[0];
    for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= mid) pick = s; }
    bg.setTheme(pick.dataset.theme);
    document.getElementById('nav').classList.toggle('solid', scrollY > 30);
  };
  if (!watchThemes.bound) {
    addEventListener('scroll', () => { if (!themeRaf) themeRaf = requestAnimationFrame(apply); }, { passive: true });
    watchThemes.bound = true;
  }
  apply();
}

// light / dark
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  document.getElementById('theme-btn').textContent = light ? '☾' : '☀';
  try { localStorage.setItem('sp_theme', light ? 'light' : 'dark'); } catch (e) { /* ignore */ }
}
let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('sp_theme') || 'dark'; } catch (e) { /* ignore */ }
applyTheme(savedTheme === 'light');
document.getElementById('theme-btn').addEventListener('click', () => applyTheme(!document.documentElement.classList.contains('light')));

addEventListener('hashchange', render);
addEventListener('langchange', () => { lastKey = location.hash; render(); });
document.getElementById('lang-btn').addEventListener('click', () => setLang(getLang() === 'hi' ? 'en' : 'hi'));
document.getElementById('burger').addEventListener('click', () => document.getElementById('nav').classList.toggle('open'));
render();
