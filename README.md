# StarPath

Free Vedic astrology site (Hindi + English, dark theme with an optional light theme): live 3D solar system, daily/weekly/monthly rashifal (with share image and read-aloud), daily panchang (Rahu Kaal, Choghadiya, tithi end times), festival/Ekadashi/Sankranti/eclipse calendar, rashi finder, kundli (North/South chart, navamsa, dasha, doshas, yogas, gemstone and mantra, PDF), 36-guna matching, shubh muhurat finder, numerology, baby-name ideas, saved kundlis and compare.

## Run locally
Needs any static server (ES modules do not work from `file://`):

```bash
python -m http.server 8765
```
Then open http://127.0.0.1:8765

No build step. Everything (Three.js, astronomy-engine) is vendored in `vendor/`, so it can be hosted on any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Structure
- `js/astro.js` planet positions (astronomy-engine), Lahiri ayanamsa, lagna, nakshatra, dasha, panchang
- `js/rashifal.js` gochar based daily/weekly/monthly scores, Sade Sati / Dhaiya
- `js/guna.js` Ashtakoota tables
- `js/panchang.js`, `js/festivals.js`, `js/muhurat.js` panchang, calendar and muhurat engines
- `js/yogas.js`, `js/numerology.js`, `js/babynames.js`, `js/share.js`, `js/profiles.js`, `js/city.js` kundli extras, numerology, names, share card, saved profiles, shared city
- `js/pages_more.js` Panchang, Calendar, Muhurat, Numerology, Names, Saved and Tools pages
- `js/solar.js` 3D solar system (Earth-centred and Sun-centred)
- `js/bg.js` smoke background shader, `js/fx.js` cursor/tilt/reveal effects
- `js/pages_*.js`, `js/main.js` pages and router
- `tests/` run with `node tests/accuracy.mjs`, `logic.mjs`, `panchang.mjs`, `festivals.mjs`, `more.mjs`

## Accuracy notes
- Sun sankranti times match published panchangs to ~10 minutes (about 0.004 deg).
- Rahu/Ketu use the mean node. Houses are whole-sign.
- A few Ashtakoota cells (Vashya, Gana) differ between traditions; the commonly published set is used.
- Rashifal stars are computed from real transits; wording comes from phrase banks. Not a guarantee.
