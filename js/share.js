// Rashifal share card (PNG made in the browser) and read-aloud (Web Speech).
import { L, isHi } from './i18n.js';
import { RASHI } from './data.js';

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
const hasFonts = async () => {
  try {
    await Promise.all(['700 60px "Cinzel"', '700 60px "Tiro Devanagari Hindi"', '500 34px "Poppins"', '500 34px "Noto Sans Devanagari"', '400 90px "Noto Sans Symbols"'].map((f) => document.fonts.load(f, 'Aअ♈')));
  } catch (e) { /* fonts are optional */ }
};

/**
 * @param {{rashi:number, stars:number, text:[string,string], cats:Object, lucky:{num:number,color:[string,string]}, date:Date, title:string}} p
 */
export async function shareCard(p) {
  await hasFonts();
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // background
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#120a2e'); bg.addColorStop(0.55, '#2a0f45'); bg.addColorStop(1, '#0a1230');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (const [x, y, r, col] of [[900, 180, 420, 'rgba(255,170,90,.28)'], [120, 1150, 460, 'rgba(120,90,255,.30)']]) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, rnd() * 2 + 0.4, 0, 6.3); g.fill(); }
  // frame
  g.strokeStyle = 'rgba(255,210,122,.5)'; g.lineWidth = 3; g.strokeRect(36, 36, W - 72, H - 72);
  g.textAlign = 'center';
  // brand
  g.fillStyle = '#ffd27a'; g.font = '700 40px "Cinzel","Tiro Devanagari Hindi",serif'; g.fillText('✦ StarPath', W / 2, 120);
  // symbol
  const r = RASHI[p.rashi];
  g.shadowColor = 'rgba(255,210,122,.9)'; g.shadowBlur = 50;
  g.fillStyle = '#ffd27a'; g.font = '260px "Noto Sans Symbols","Segoe UI Symbol",sans-serif'; g.fillText(r.sym, W / 2, 400);
  g.shadowBlur = 0;
  g.fillStyle = '#fff'; g.font = '700 84px "Cinzel","Tiro Devanagari Hindi",serif'; g.fillText(isHi() ? r.n[1] : r.n[0], W / 2, 520);
  g.fillStyle = 'rgba(255,255,255,.65)'; g.font = '500 32px "Poppins","Noto Sans Devanagari",sans-serif';
  g.fillText(`${p.title} · ${p.date.toLocaleDateString(isHi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, W / 2, 575);
  // stars
  g.font = '70px "Noto Sans Symbols","Segoe UI Symbol",sans-serif';
  const sx = W / 2 - 2.5 * 80 + 40;
  for (let i = 0; i < 5; i++) { g.fillStyle = i < p.stars ? '#ffd27a' : 'rgba(255,255,255,.2)'; g.fillText('★', sx + i * 80, 665); }
  // text
  g.fillStyle = '#f3f1ff'; g.font = '600 44px "Poppins","Noto Sans Devanagari",sans-serif';
  const lines = wrap(g, L(p.text), W - 220).slice(0, 5);
  lines.forEach((ln, i) => g.fillText(ln, W / 2, 760 + i * 66));
  // categories
  const cats = [['love', 'Love', 'प्रेम', '#ff7ab8'], ['career', 'Career', 'करियर', '#ffd27a'], ['money', 'Money', 'धन', '#5be3a0'], ['health', 'Health', 'स्वास्थ्य', '#6fc0ff']];
  const y0 = 1060;
  cats.forEach(([k, en, hi, col], i) => {
    const x = 120 + i * 220; const v = p.cats[k].stars;
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(x, y0, 190, 14, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.roundRect(x, y0, 190 * v / 5, 14, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '500 28px "Poppins","Noto Sans Devanagari",sans-serif'; g.textAlign = 'left'; g.fillText(isHi() ? hi : en, x, y0 - 18); g.textAlign = 'center';
  });
  // lucky
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(120, 1130, W - 240, 96, 20); g.fill();
  g.fillStyle = '#ffd27a'; g.font = '600 34px "Poppins","Noto Sans Devanagari",sans-serif';
  g.fillText(`${isHi() ? 'शुभ अंक' : 'Lucky number'}: ${p.lucky.num}    ·    ${isHi() ? 'शुभ रंग' : 'Lucky colour'}: ${L(p.lucky.color)}`, W / 2, 1190);
  // footer
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 28px "Poppins",sans-serif'; g.fillText('abhishekrana0909.github.io/starpath', W / 2, 1290);
  return c;
}

export async function canvasToBlob(canvas) { return new Promise((res) => canvas.toBlob(res, 'image/png')); }
export async function downloadCard(canvas, name = 'starpath-rashifal.png') {
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
/** Native share sheet with the image, when the device supports it. Returns false if not supported. */
export async function shareCardNative(canvas, text) {
  try {
    const blob = await canvasToBlob(canvas);
    const file = new File([blob], 'starpath-rashifal.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return true; }
  } catch (e) { /* cancelled or unsupported */ }
  return false;
}

// ---------- read aloud ----------
export const speechSupported = () => 'speechSynthesis' in window;
export function speak(text, onend) {
  const synth = window.speechSynthesis; synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();
  const want = isHi() ? 'hi' : 'en-IN';
  const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(want.toLowerCase())) || (isHi() ? null : voices.find((x) => x.lang && x.lang.toLowerCase().startsWith('en')));
  if (v) u.voice = v;
  u.lang = isHi() ? 'hi-IN' : 'en-IN'; u.rate = 0.92;
  u.onend = onend; u.onerror = onend;
  synth.speak(u);
  return !!v || !isHi();
}
export const stopSpeech = () => { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } };
