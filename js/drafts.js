// What people type into forms is kept only while they are on that page.
// A refresh, or moving to another page, starts blank. (Saved kundlis, city, language and theme are still remembered.)
const KEYS = new Set(['kundli', 'finder', 'milan_a', 'milan_b', 'milan_shown', 'report_shown', 'numer', 'names', 'autokundli']);
const mem = new Map();
let keep = false;

// remove details that older versions stored in the browser
try { KEYS.forEach((k) => localStorage.removeItem('sp_' + k)); } catch (e) { /* ignore */ }

export const isDraft = (key) => KEYS.has(key);
export function draft(key, val) {
  if (val === undefined) return mem.has(key) ? mem.get(key) : null;
  mem.set(key, val);
  return null;
}
export const clearDrafts = () => mem.clear();
/** Call before jumping to another page that should receive the details (e.g. "Open kundli"). */
export const keepDraftsOnce = () => { keep = true; };
/** Called by the router when the visitor moves to a different page. */
export function pageChanged(name) {
  if (keep) { keep = false; return; }
  if (name !== 'saved') mem.clear();
}
