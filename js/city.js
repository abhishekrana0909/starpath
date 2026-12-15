// "My city" bar shared by Panchang, Calendar and Muhurat pages. Stored in the browser.
import { T } from './i18n.js';
import { store, esc, $ } from './ui.js';
import { placeHtml, mountPlace, readPlace, datalist } from './pages_tools.js';

export const DEFAULT_CITY = { name: 'Delhi', lat: 28.6139, lon: 77.2090, tz: 5.5 };
export const myCity = () => { const c = store('city'); return c && c.lat != null ? c : DEFAULT_CITY; };

export function cityBarHtml() {
  const c = myCity();
  return `<div class="citybar glass" id="citybar">
    <span class="cb-pin">⌖</span><span class="cb-lbl">${T('City', 'शहर')}:</span> <b id="cb-name">${esc(c.name)}</b>
    <button type="button" class="btn mini" id="cb-edit">${T('Change city', 'शहर बदलें')}</button>
    <div class="cb-form" id="cb-form" hidden>${placeHtml('c', c.name, { city: c.name, lat: c.lat, lon: c.lon, tz: c.tz })}
      <button type="button" class="btn primary mini" id="cb-save">${T('Use this city', 'यही शहर रखें')}</button></div>${datalist()}
  </div>`;
}

export function mountCityBar(root, onChange) {
  const bar = $('#citybar', root); if (!bar) return;
  mountPlace(bar);
  $('#cb-edit', bar).addEventListener('click', () => { const f = $('#cb-form', bar); f.hidden = !f.hidden; });
  $('#cb-save', bar).addEventListener('click', () => {
    const pl = readPlace($('.place', bar)); if (!pl) return;
    store('city', { name: pl.name || 'My city', lat: pl.lat, lon: pl.lon, tz: pl.tz });
    onChange && onChange();
  });
}
