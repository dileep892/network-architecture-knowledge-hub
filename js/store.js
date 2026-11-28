/*! (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. */
// localStorage wrapper; every access is guarded so the site works with storage blocked.
const KEY = "nakh:v1";
const blank = () => ({ bm: {}, done: {}, notes: {}, srs: {}, last: null, days: {}, theme: null });
let mem = blank();
try { const raw = localStorage.getItem(KEY); if (raw) mem = Object.assign(blank(), JSON.parse(raw)); } catch (_) {}
const listeners = new Set();
export const state = () => mem;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (_) {} listeners.forEach((f) => f()); }
export const onChange = (f) => listeners.add(f);
export function toggle(map, key) { if (mem[map][key]) delete mem[map][key]; else mem[map][key] = 1; save(); return !!mem[map][key]; }
export function today() { return new Date().toISOString().slice(0, 10); }
export function touchDay() { mem.days[today()] = (mem.days[today()] || 0) + 1; save(); }
export function streak() {
  let n = 0; const d = new Date();
  for (;;) { const k = d.toISOString().slice(0, 10); if (mem.days[k]) { n++; d.setDate(d.getDate() - 1); } else if (n === 0 && k === today()) { d.setDate(d.getDate() - 1); } else break; }
  return n;
}
export function exportJSON() { return JSON.stringify(mem, null, 1); }
export function importJSON(txt) { const o = JSON.parse(txt); mem = Object.assign(blank(), o); save(); }
export function reset() { mem = blank(); save(); }
// Leitner boxes: 1..5 with review gaps in days
const GAP = [0, 1, 2, 4, 9, 21];
export function grade(key, g) { // g: 0 again, 1 hard, 2 good, 3 easy
  const cur = mem.srs[key] || { box: 0 };
  let box = g === 0 ? 1 : g === 1 ? Math.max(1, cur.box) : g === 2 ? Math.min(5, cur.box + 1) : Math.min(5, cur.box + 2);
  const due = new Date(); due.setDate(due.getDate() + GAP[box]);
  mem.srs[key] = { box, due: due.toISOString().slice(0, 10) };
  if (box >= 4) mem.done[key] = 1; else if (g === 0) delete mem.done[key];
  save();
}
export const isDue = (key) => { const s = mem.srs[key]; return !s || s.due <= today(); };
