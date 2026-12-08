/*! (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. */
import { render, esc } from "./md.js";
import * as S from "./store.js";
import { D, load, search, related, topicAffinity, keyTerms } from "./engine.js";

const $ = (s, r = document) => r.querySelector(s);
const view = $("#view"), nav = $("#nav"), tocEl = $("#toc");
const st = S.state;
let toastT;
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1600); };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const doneIn = (t) => t.qs.filter((q) => st().done[q.key]).length;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hi = (s, terms) => { let o = esc(s); terms.forEach((t) => { if (t.length > 1) o = o.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>"); }); return o; };
const catOf = (t) => D.man.categories.find((c) => c.id === t.category);

// ---------- navigation ----------
function buildNav(active) {
  const link = (h, label, extra = "") => `<a href="${h}" class="${active === h ? "on" : ""}">${label}${extra}</a>`;
  let h = link("#/about", "<span>ⓘ</span> About &amp; Summary");
  for (const c of D.man.categories) {
    h += `<h4>${c.title}</h4>`;
    for (const t of D.topics.filter((x) => x.category === c.id)) {
      const p = pct(doneIn(t), t.qs.length);
      h += link("#/topic/" + t.slug, `<i class="dot" style="background:${t.color}"></i>${esc(t.title)}`, `<span class="n">${t.qs.length}</span>`) + `<div class="pb"><i style="width:${p}%"></i></div>`;
    }
  }
  h += `<h4>Study</h4>` + link("#/practice", "<span>▶</span> Practice &amp; Mock Interview") + link("#/saved", "<span>★</span> My Study", `<span class="n">${Object.keys(st().bm).length}</span>`) + link("#/map", "<span>◎</span> Knowledge Map") + link("#/copyright", "<span>©</span> Copyright &amp; Usage");
  nav.innerHTML = h;
}

function route() {
  const raw = location.hash || "#/about";
  const [path, qs] = raw.split("?"); const parts = path.replace(/^#\//, "").split("/");
  const params = new URLSearchParams(qs || "");
  document.body.classList.remove("nav"); tocEl.innerHTML = "";
  let active = path;
  if (parts[0] === "topic") active = "#/topic/" + parts[1];
  buildNav(active);
  const fn = { about: vAbout, topic: vTopic, practice: vPractice, saved: vSaved, map: vMap, copyright: vCopyright }[parts[0]] || vAbout;
  fn(parts, params);
  if (!params.get("q")) window.scrollTo(0, 0);
  const tp = D.bySlug[parts[1]];
  document.title = (parts[0] === "topic" && tp ? tp.title + " Interview Questions | " : "") + "Network Architecture Knowledge Hub";
  if (parts[0] === "topic") { st().last = parts[1]; S.save(); }
}

// ---------- question rendering ----------
function qHTML(q, terms = []) {
  const s = st();
  return `<article class="q" id="q-${q.id}" data-key="${q.key}"><header><button class="q-head" aria-expanded="false"><span class="qid">${q.id}</span><span class="qt">${terms.length ? hi(q.q, terms) : esc(q.q)}</span>${q.isNew ? '<span class="pill new">new</span>' : ""}</button><div class="qact"><button class="bm ${s.bm[q.key] ? "on" : ""}" title="Bookmark" aria-label="Bookmark">${s.bm[q.key] ? "★" : "☆"}</button><button class="ok ${s.done[q.key] ? "on" : ""}" title="Mark as mastered" aria-label="Mastered">✓</button></div></header><div class="q-body" hidden></div></article>`;
}
function fillBody(art) {
  const q = D.byKey[art.dataset.key]; const b = $(".q-body", art);
  if (b.dataset.f) return; b.dataset.f = 1;
  const rel = related(q);
  b.innerHTML = render(q.md) +
    (q.tags.length ? `<div class="tags">${q.tags.map((t) => `<span class="pill" data-tag="${t}">#${t}</span>`).join("")}</div>` : "") +
    (rel.length ? `<div class="rel"><b class="mut">Related questions</b>${rel.map((r) => `<a href="#/topic/${r.topic}?q=${r.id}">${esc(r.q)} <span class="mut">· ${esc(D.bySlug[r.topic].short)}</span></a>`).join("")}</div>` : "") +
    `<details><summary class="mut">My notes</summary><textarea class="note" placeholder="Your own experience, commands, numbers…" aria-label="Notes">${esc(st().notes[q.key] || "")}</textarea></details>
     <div class="row" style="margin-top:8px"><button class="btn sm cp-link">Copy link</button></div>`;
}
function openQ(art, on) {
  const h = $(".q-head", art); const body = $(".q-body", art);
  on = on ?? h.getAttribute("aria-expanded") !== "true";
  if (on) fillBody(art);
  h.setAttribute("aria-expanded", on); body.hidden = !on; art.classList.toggle("open", on);
}

// global delegated clicks
document.addEventListener("click", (e) => {
  const t = e.target;
  const head = t.closest(".q-head"); if (head) { openQ(head.closest(".q")); return; }
  const art = t.closest(".q");
  if (t.closest(".bm")) { const k = art.dataset.key; const on = S.toggle("bm", k); const b = t.closest(".bm"); b.classList.toggle("on", on); b.textContent = on ? "★" : "☆"; return; }
  if (t.closest(".qact .ok")) { const k = art.dataset.key; const on = S.toggle("done", k); t.closest(".ok").classList.toggle("on", on); buildNav(location.hash.split("?")[0].replace(/(topic\/[^/]+).*/, "$1")); return; }
  if (t.closest(".copy")) { const code = t.closest(".code").querySelector("code").innerText; navigator.clipboard?.writeText(code).then(() => toast("Copied to clipboard")).catch(() => toast("Copy failed")); return; }
  if (t.closest(".cp-link")) { const u = location.origin + location.pathname + "#/topic/" + art.dataset.key.replace(":", "?q="); navigator.clipboard?.writeText(u).then(() => toast("Link copied")); return; }
  if (t.closest(".zoom")) { const i = t.closest(".zoom").querySelector("img"); $("#lb img").src = i.src; $("#lb").showModal(); return; }
  if (t.dataset.tag) { openPalette(t.dataset.tag); return; }
});
document.addEventListener("input", (e) => { if (e.target.classList.contains("note")) { st().notes[e.target.closest(".q").dataset.key] = e.target.value; clearTimeout(window.__nt); window.__nt = setTimeout(S.save, 400); } });
$("#lb").addEventListener("click", () => $("#lb").close());

// ---------- About ----------
function vAbout() {
  const total = D.all.length, newc = D.all.filter((q) => q.isNew).length, figs = D.all.reduce((a, q) => a + q.figs.length, 0);
  const mastered = Object.keys(st().done).length;
  const day = Math.floor(Date.now() / 864e5); const qod = D.all[(day * 7919) % D.all.length];
  const recent = D.topics.flatMap((t) => t.qs.filter((q) => q.isNew).slice(-1)).slice(0, 8);
  const last = D.bySlug[st().last];
  view.innerHTML = `
  <section class="hero"><div class="crumb">Personal technical knowledge repository</div><h1>${esc(D.cfg.title || "Network Architecture Knowledge Hub")}</h1>
   <div class="sub">${esc(D.cfg.subtitle || "")}</div>
   <p class="lead">A premium reference portal for experienced network engineers, senior engineers, technical leads and network architects. It publishes personally curated network engineering, network security, cloud networking and infrastructure architecture questions and answers, written to explain the why, the how, the design trade-offs and the operational impact, not one-line definitions.</p>
   <div class="stats"><div class="stat"><b>${total}</b><span>questions</span></div><div class="stat"><b>${D.topics.length}</b><span>topic tabs</span></div><div class="stat"><b>${figs}</b><span>diagrams</span></div><div class="stat"><b>${newc}</b><span>advanced additions</span></div><div class="stat"><b>${mastered}</b><span>mastered by you</span></div><div class="stat"><b>${S.streak()}</b><span>day streak</span></div></div>
   <div class="row"><a class="btn pri" href="#/practice">▶ Start a mock interview</a><button class="btn" id="aboutSearch">Search all questions</button>${last ? `<a class="btn" href="#/topic/${last.slug}">Continue: ${esc(last.title)}</a>` : ""}</div></section>
  <h2>What this site is</h2>
  <div class="two"><div class="card"><b>Designed by an architect, for architects</b><p class="mut">Not a basic blog or generic interview site. Content targets 10 to 20 years of experience: protocol internals, design trade-offs, failure modes, troubleshooting method, vendor-specific behaviour and migration thinking.</p></div>
  <div class="card"><b>Built to learn, not just to read</b><p class="mut">Expand and collapse answers, bookmark, add private notes, review with spaced-repetition flashcards, and rehearse in a timed mock interview that checks which key terms your answer covered.</p></div></div>
  <h2>Topics</h2><div class="grid">${D.topics.map((t) => `<a class="card tile" href="#/topic/${t.slug}"><span class="pill" style="color:${t.color};border-color:${t.color}">${esc(catOf(t).title)}</span><b>${esc(t.title)}</b><p>${esc(t.description)}</p><p style="margin-top:8px">${t.qs.length} questions${t.new ? ` · ${t.new} new` : ""} · ${pct(doneIn(t), t.qs.length)}% mastered</p></a>`).join("")}</div>
  <h2>Question of the day</h2><div class="card"><span class="pill">${esc(D.bySlug[qod.topic].title)}</span><p><b>${esc(qod.q)}</b></p><a class="btn sm" href="#/topic/${qod.topic}?q=${qod.id}">Open answer</a></div>
  <h2>Recently added</h2><div class="card">${recent.map((q) => `<a href="#/topic/${q.topic}?q=${q.id}" style="display:block;padding:3px 0">${esc(q.q)} <span class="mut">· ${esc(D.bySlug[q.topic].short)}</span></a>`).join("")}</div>
  <h2>Features</h2><div class="grid"><div class="card">Global search (Ctrl/Cmd+K) with topic, tag and new-only filters</div><div class="card">Related questions by TF-IDF similarity</div><div class="card">Copy buttons and syntax highlighting for CLI and config</div><div class="card">Bookmarks, mastery, notes and progress export</div><div class="card">Leitner flashcards (spaced repetition)</div><div class="card">Timed mock interview with key-term scoring</div><div class="card">Knowledge map of how topics connect</div><div class="card">Dark and light themes, responsive, printable</div></div>
  ${D.man.roadmap.length ? `<h2>Roadmap</h2><div class="card"><p class="mut">Topics requested for the full portal but not yet written. They are listed honestly rather than shown as empty pages.</p><ul>${D.man.roadmap.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
  <h2>About the content</h2><p class="mut">Answers are written for interview and design discussion. Where an original answer was incomplete or outdated, it carries a red <i>Accuracy note</i>; newer behaviour is flagged in a green <i>Modern update</i>. Always verify commands against your platform and software version. Maintained by <a href="${esc(D.cfg.ownerUrl || "#")}" target="_blank" rel="noopener">${esc(D.cfg.owner || "the site owner")}</a>. See <a href="#/copyright">Copyright &amp; Usage</a>.</p>`;
  $("#aboutSearch").onclick = () => openPalette("");
}

// ---------- Topic ----------
const F = { sec: "", flt: "all", txt: "" };
function vTopic(parts, params) {
  const t = D.bySlug[parts[1]]; if (!t) return vAbout();
  const mode = parts[2] || "browse";
  const base = "#/topic/" + t.slug;
  const d = doneIn(t);
  view.innerHTML = `<div class="crumb">${esc(catOf(t).title)}</div><h1>${esc(t.title)}</h1><p class="lead">${esc(t.description)}</p>
  <div class="row mut"><span>${t.qs.length} questions</span><span>·</span><span>${t.new} advanced additions</span><span>·</span><span>${t.sections.length} sections</span><span>·</span><span>${d} mastered (${pct(d, t.qs.length)}%)</span></div><div class="prog"><i style="width:${pct(d, t.qs.length)}%"></i></div>
  <nav class="modes"><a class="${mode === "browse" ? "on" : ""}" href="${base}">Browse</a><a class="${mode === "cards" ? "on" : ""}" href="${base}/cards">Flashcards</a><a class="${mode === "mock" ? "on" : ""}" href="${base}/mock">Mock interview</a></nav><div id="tb"></div>`;
  const box = $("#tb");
  if (mode === "cards") return cards(box, t.qs, "Flashcards: " + t.title);
  if (mode === "mock") return mockSetup(box, t.qs);
  F.sec = ""; F.flt = "all"; F.txt = "";
  box.innerHTML = `<div class="bar"><input type="search" id="ft" placeholder="Filter this topic…" aria-label="Filter"><select id="fs" aria-label="Section"><option value="">All sections</option>${t.sections.map((s) => `<option>${esc(s)}</option>`).join("")}</select>
   ${["all", "original", "new", "saved", "todo"].map((f) => `<button class="chip ${f === "all" ? "on" : ""}" data-f="${f}">${{ all: "All", original: "Original", new: "New", saved: "Bookmarked", todo: "Not mastered" }[f]}</button>`).join("")}
   <button class="btn sm" id="ex">Expand all</button><button class="btn sm" id="co">Collapse all</button></div><div id="ql"></div>`;
  const list = $("#ql");
  const draw = () => {
    const terms = F.txt.toLowerCase().split(/\s+/).filter(Boolean);
    const qs = t.qs.filter((q) => (!F.sec || q.section === F.sec) && (F.flt === "all" || (F.flt === "new" ? q.isNew : F.flt === "original" ? !q.isNew : F.flt === "saved" ? st().bm[q.key] : !st().done[q.key])) && terms.every((w) => q.lq.includes(w) || q.lt.includes(w)));
    let h = "", cur = null;
    for (const q of qs) { if (q.section !== cur) { cur = q.section; h += `<div class="sec" id="s-${t.sections.indexOf(cur)}">${esc(cur)}</div>`; } h += qHTML(q, terms); }
    list.innerHTML = h || `<p class="mut">No questions match.</p>`;
  };
  draw();
  $("#ft").oninput = (e) => { F.txt = e.target.value; draw(); };
  $("#fs").onchange = (e) => { F.sec = e.target.value; draw(); };
  box.querySelectorAll(".chip").forEach((c) => (c.onclick = () => { F.flt = c.dataset.f; box.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
  $("#ex").onclick = () => list.querySelectorAll(".q").forEach((a) => openQ(a, true));
  $("#co").onclick = () => list.querySelectorAll(".q").forEach((a) => openQ(a, false));
  tocEl.innerHTML = `<h5>On this page</h5>` + t.sections.map((s, i) => `<a href="${base}" data-s="s-${i}">${esc(s)}</a>`).join("");
  tocEl.querySelectorAll("a").forEach((a) => (a.onclick = (e) => { e.preventDefault(); const el = document.getElementById(a.dataset.s); if (el) el.scrollIntoView(); }));
  const qid = params.get("q");
  if (qid) { F.sec = ""; const a = document.getElementById("q-" + qid); if (a) { openQ(a, true); setTimeout(() => a.scrollIntoView({ block: "start" }), 30); } }
}
window.addEventListener("scroll", () => {
  $("#top").hidden = scrollY < 600;
  const links = [...tocEl.querySelectorAll("a[data-s]")]; let on = null;
  for (const a of links) { const el = document.getElementById(a.dataset.s); if (el && el.getBoundingClientRect().top < 120) on = a; }
  links.forEach((a) => a.classList.toggle("on", a === on));
}, { passive: true });
$("#top").onclick = () => scrollTo({ top: 0 });

// ---------- Flashcards (Leitner) ----------
function cards(box, pool, title) {
  let queue = shuffle(pool.filter((q) => S.isDue(q.key))); const total = queue.length; let n = 0;
  if (!total) { box.innerHTML = `<div class="card fc"><h2>Nothing due 🎉</h2><p class="mut">Every card in this set is scheduled for a later day. Come back tomorrow, or reset a card by marking it again from Browse.</p></div>`; return; }
  const show = () => {
    if (!queue.length) { box.innerHTML = `<div class="fc card"><h2>Session complete</h2><p class="mut">${total} cards reviewed. Boxes 4 and 5 count as mastered.</p><a class="btn pri" href="#/saved">View my study</a></div>`; buildNav(location.hash.split("?")[0]); return; }
    const q = queue[0]; const box_ = (st().srs[q.key] || {}).box || 0;
    box.innerHTML = `<div class="fc"><div class="row mut"><span>${esc(title)}</span><span style="margin-left:auto">${n}/${total} · box ${box_}</span></div><div class="prog"><i style="width:${pct(n, total)}%"></i></div>
     <div class="card"><span class="pill">${esc(D.bySlug[q.topic].short)}</span><h2>${esc(q.q)}</h2><div id="ans" hidden>${render(q.md)}</div><button class="btn pri" id="rev">Show answer (Space)</button></div>
     <div class="grades" id="gr" hidden><button class="btn" data-g="0">Again · 1</button><button class="btn" data-g="1">Hard · 2</button><button class="btn" data-g="2">Good · 3</button><button class="btn" data-g="3">Easy · 4</button></div></div>`;
    const rev = () => { $("#ans").hidden = false; $("#rev").hidden = true; $("#gr").hidden = false; };
    $("#rev").onclick = rev;
    box.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => g(+b.dataset.g)));
    const g = (x) => { S.grade(q.key, x); queue.shift(); if (x === 0) queue.splice(Math.min(3, queue.length), 0, q); else n++; show(); };
    window.__cardKey = (k) => { if (k === " " && !$("#rev").hidden) rev(); else if ("1234".includes(k) && !$("#gr").hidden) g(+k - 1); };
  };
  show();
}
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(""); return; }
  if (e.target.matches("input,textarea,select") || !window.__cardKey || !$(".fc")) return;
  if (e.key === " ") e.preventDefault(); window.__cardKey(e.key);
});

// ---------- Mock interview ----------
function mockSetup(box, pool, forced) {
  box.innerHTML = `<div class="card fc"><h2>Mock interview</h2><p class="mut">Questions are drawn at random. Think aloud, optionally type your answer, then reveal the model answer. Key terms from it are checked against what you wrote, and you rate yourself honestly. Weak answers go to the front of your flashcard queue.</p>
   <div class="row"><label>Questions <select id="mc" class="field" style="width:auto;min-height:0"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>
   <label>Pool <select id="mp" class="field" style="width:auto;min-height:0"><option value="all">All</option><option value="new">Advanced additions only</option><option value="todo">Not mastered</option></select></label>
   <label>Seconds per question <select id="mt" class="field" style="width:auto;min-height:0"><option value="90">90</option><option value="120" selected>120</option><option value="180">180</option></select></label></div><p><button class="btn pri" id="go">Start</button></p></div>`;
  $("#go").onclick = () => {
    let p = pool; const f = $("#mp").value; if (f === "new") p = p.filter((q) => q.isNew); if (f === "todo") p = p.filter((q) => !st().done[q.key]);
    mock(box, shuffle(p).slice(0, +$("#mc").value), +$("#mt").value);
  };
}
function mock(box, qs, secs) {
  if (!qs.length) { box.innerHTML = `<p class="mut">No questions in that pool.</p>`; return; }
  let i = 0, t0 = 0, tm; const res = [];
  const next = () => {
    clearInterval(tm);
    if (i >= qs.length) return summary();
    const q = qs[i]; t0 = secs;
    box.innerHTML = `<div class="fc"><div class="row mut"><span>Question ${i + 1} of ${qs.length}</span><span class="timer" id="tm" style="margin-left:auto">${secs}</span></div><div class="prog"><i style="width:${pct(i, qs.length)}%"></i></div>
     <div class="card"><span class="pill">${esc(D.bySlug[q.topic].short)} · ${esc(q.section)}</span><h2>${esc(q.q)}</h2><textarea id="my" class="field" placeholder="Answer as you would in the interview (optional)…" aria-label="Your answer"></textarea><p><button class="btn pri" id="rv">Reveal model answer</button></p><div id="mod" hidden></div></div></div>`;
    tm = setInterval(() => { t0--; const e = $("#tm"); if (e) { e.textContent = Math.max(0, t0); if (t0 <= 0) e.style.color = "var(--bad)"; } }, 1000);
    $("#rv").onclick = () => {
      clearInterval(tm); const mine = $("#my").value.toLowerCase(); const kt = keyTerms(q);
      const hit = kt.filter((k) => mine.includes(k.toLowerCase())); const used = secs - Math.max(0, t0);
      $("#rv").hidden = true; $("#my").readOnly = true;
      $("#mod").hidden = false;
      $("#mod").innerHTML = (mine.trim() && kt.length ? `<div class="kw"><b class="mut">Key terms covered ${hit.length}/${kt.length}</b><br>${kt.map((k) => `<span class="${hit.includes(k) ? "y" : "n"}">${esc(k)}</span>`).join("")}</div>` : "") + render(q.md) + `<div class="grades"><b class="mut" style="width:100%">Rate yourself</b><button class="btn" data-r="0">Missed it</button><button class="btn" data-r="1">Partial</button><button class="btn" data-r="2">Solid</button><button class="btn" data-r="3">Nailed it</button></div>`;
      $("#mod").querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { const r = +b.dataset.r; res.push({ q, r, used, cov: kt.length && mine.trim() ? hit.length / kt.length : null }); if (r <= 1) { S.grade(q.key, 0); } else S.grade(q.key, r); i++; next(); }));
    };
  };
  const summary = () => {
    const sc = res.reduce((a, x) => a + x.r, 0), mx = res.length * 3; const weak = res.filter((x) => x.r <= 1);
    const by = {}; res.forEach((x) => { const k = D.bySlug[x.q.topic].title; (by[k] = by[k] || []).push(x.r); });
    box.innerHTML = `<div class="fc"><div class="card"><h2>Scorecard: ${pct(sc, mx)}%</h2><p class="mut">${res.length} questions · average ${Math.round(res.reduce((a, x) => a + x.used, 0) / res.length)}s per answer</p><div class="prog"><i style="width:${pct(sc, mx)}%"></i></div>
     ${Object.entries(by).map(([k, v]) => `<div class="row"><span style="flex:1">${esc(k)}</span><b>${Math.round((v.reduce((a, b) => a + b, 0) / (v.length * 3)) * 100)}%</b></div>`).join("")}
     <h3>${weak.length ? "Revisit these" : "No weak answers. Well done."}</h3>${weak.map((x) => `<a style="display:block" href="#/topic/${x.q.topic}?q=${x.q.id}">${esc(x.q.q)}</a>`).join("")}
     <p><a class="btn pri" href="#/practice">Run another</a></p></div></div>`;
  };
  next();
}

// ---------- Practice hub ----------
function vPractice() {
  view.innerHTML = `<div class="crumb">Study</div><h1>Practice</h1><p class="lead">Choose topics, then review due flashcards or take a timed mock interview.</p>
  <div class="card"><div class="row" id="pt">${D.topics.map((t) => `<label class="chip on" style="cursor:pointer"><input type="checkbox" value="${t.slug}" checked hidden>${esc(t.short)}</label>`).join("")}</div>
  <div class="row" style="margin-top:12px"><button class="btn" id="all">All</button><button class="btn" id="none">None</button><button class="btn pri" id="pc">Flashcards due (<span id="dc"></span>)</button><button class="btn pri" id="pm">Mock interview</button></div></div><div id="ps"></div>`;
  const sel = () => [...view.querySelectorAll("#pt input:checked")].map((i) => i.value);
  const pool = () => D.all.filter((q) => sel().includes(q.topic));
  const upd = () => { view.querySelectorAll("#pt label").forEach((l) => l.classList.toggle("on", l.firstChild.checked)); $("#dc").textContent = pool().filter((q) => S.isDue(q.key)).length; };
  view.querySelectorAll("#pt input").forEach((i) => (i.onchange = upd));
  $("#all").onclick = () => { view.querySelectorAll("#pt input").forEach((i) => (i.checked = true)); upd(); };
  $("#none").onclick = () => { view.querySelectorAll("#pt input").forEach((i) => (i.checked = false)); upd(); };
  $("#pc").onclick = () => cards($("#ps"), shuffle(pool()).slice(0, 40), "Mixed flashcards");
  $("#pm").onclick = () => mockSetup($("#ps"), pool());
  upd();
}

// ---------- Saved ----------
function vSaved() {
  const s = st(); const bms = D.all.filter((q) => s.bm[q.key]); const nts = D.all.filter((q) => (s.notes[q.key] || "").trim());
  const weak = D.all.filter((q) => (s.srs[q.key] || {}).box === 1);
  const list = (a) => a.length ? a.map((q) => `<a style="display:block;padding:2px 0" href="#/topic/${q.topic}?q=${q.id}">${esc(q.q)} <span class="mut">· ${esc(D.bySlug[q.topic].short)}</span></a>`).join("") : `<p class="mut">Nothing yet.</p>`;
  view.innerHTML = `<div class="crumb">Study</div><h1>My Study</h1><p class="lead">Stored only in this browser. Export a backup to move it between devices.</p>
  <div class="row"><button class="btn" id="exp">Export progress</button><label class="btn">Import<input id="imp" type="file" accept="application/json" hidden></label><button class="btn" id="rst">Reset all</button></div>
  <h2>Bookmarks (${bms.length})</h2><div class="card">${list(bms)}</div><h2>Needs review (${weak.length})</h2><div class="card">${list(weak)}</div><h2>My notes (${nts.length})</h2><div class="card">${nts.map((q) => `<p><a href="#/topic/${q.topic}?q=${q.id}">${esc(q.q)}</a><br><span class="mut">${esc(s.notes[q.key])}</span></p>`).join("") || `<p class="mut">Nothing yet.</p>`}</div>`;
  $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([S.exportJSON()], { type: "application/json" })); a.download = "nakh-progress.json"; a.click(); };
  $("#imp").onchange = async (e) => { try { S.importJSON(await e.target.files[0].text()); toast("Imported"); route(); } catch (_) { toast("Invalid file"); } };
  $("#rst").onclick = () => { if (confirm("Erase bookmarks, notes and progress in this browser?")) { S.reset(); route(); } };
}

// ---------- Knowledge map ----------
function vMap() {
  const n = D.topics.length, R = 300, cx = 360, cy = 340; const pos = D.topics.map((_, i) => [cx + R * Math.cos((i / n) * 6.2832 - 1.5708), cy + R * Math.sin((i / n) * 6.2832 - 1.5708)]);
  const ed = topicAffinity();
  view.innerHTML = `<div class="crumb">Explore</div><h1>Knowledge Map</h1><p class="lead">Topics are linked when their questions share technologies (BGP, HA, TLS, VPN…). Circle size is the question count; the ring shows your mastery. Click a node to open the tab.</p>
  <svg class="map" viewBox="0 0 720 690" role="img" aria-label="Topic relationship map">${ed.map((e) => `<line class="e" x1="${pos[e.a][0]}" y1="${pos[e.a][1]}" x2="${pos[e.b][0]}" y2="${pos[e.b][1]}" stroke-width="${(e.c * 5).toFixed(1)}"/>`).join("")}
  ${D.topics.map((t, i) => { const r = 16 + Math.sqrt(t.qs.length) * 2.2, p = pct(doneIn(t), t.qs.length), c = 2 * Math.PI * (r + 5); return `<a href="#/topic/${t.slug}"><g><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${r}" fill="${t.color}" fill-opacity=".85"/><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${r + 5}" fill="none" stroke="var(--ok)" stroke-width="3" stroke-dasharray="${(c * p) / 100} ${c}" transform="rotate(-90 ${pos[i][0]} ${pos[i][1]})"/><text x="${pos[i][0]}" y="${pos[i][1] + r + 18}" text-anchor="middle">${esc(t.short)} · ${t.qs.length}</text></g></a>`; }).join("")}</svg>
  <h2>Most common technologies</h2><div>${D.tagList.map((t) => `<span class="pill" data-tag="${t}" style="cursor:pointer">#${t}</span>`).join(" ")}</div>`;
}

// ---------- Copyright ----------
function vCopyright() {
  view.innerHTML = `<div class="crumb">Legal</div><h1>Copyright &amp; Usage</h1>
  <div class="card"><p><b>Copyright © 2026 Network Architecture Knowledge Hub. All Rights Reserved.</b></p>
  <p>All original content published on this website, including written explanations, architecture diagrams, original technical scenarios, structured learning material, documentation and curated content, is protected by copyright.</p>
  <p>No part of the original content may be copied, republished, redistributed, reproduced, commercially reused, or incorporated into another publication or website without prior written permission, except where permitted by applicable law.</p>
  <p>Technical commands, standards, protocol specifications, vendor documentation, and third-party trademarks remain the property of their respective owners. Original explanations and presentation on this website are protected to the extent permitted by applicable copyright law.</p>
  <p>For permissions and licensing inquiries, please contact the website owner${D.cfg.ownerUrl ? ` via <a href="${esc(D.cfg.ownerUrl)}" target="_blank" rel="noopener">${esc(D.cfg.owner || "the owner")}</a>` : ""}.</p></div>
  <h2>Plain-language summary</h2><ul><li>The content is not licensed for unrestricted redistribution, and this repository is deliberately not published under MIT, Apache, GPL or any other open-source licence.</li><li>Nothing here limits fair use, fair dealing or any other use that the law permits.</li><li>Studying from the site and linking to it are welcome.</li></ul>`;
}

// ---------- Search palette ----------
const pal = $("#pal"), palq = $("#palq"), palr = $("#palr"), palt = $("#palt"), paln = $("#paln");
let sel = 0, hits = [];
function openPalette(v) { if (!pal.open) pal.showModal(); palq.value = v || ""; runSearch(); palq.focus(); palq.select(); }
function runSearch() {
  const v = palq.value.trim();
  if (!v) { palr.innerHTML = `<p class="mut" style="padding:8px">Try “route reflector”, “appliance mode”, “App-ID”, or click a #tag.</p>`; hits = []; return; }
  const tag = D.tagList.find((t) => "#" + t.toLowerCase() === v.toLowerCase() || t.toLowerCase() === v.toLowerCase());
  hits = search(v, { topic: palt.value, onlyNew: paln.checked, tag: tag && v.startsWith("#") ? tag : undefined }).slice(0, 40); sel = 0;
  const terms = v.toLowerCase().split(/\s+/);
  palr.innerHTML = hits.length ? hits.map((h, i) => `<a href="#/topic/${h.q.topic}?q=${h.q.id}" class="${i === 0 ? "sel" : ""}"><span class="qid">${h.q.id}</span> ${hi(h.q.q, terms)}<small>${esc(D.bySlug[h.q.topic].title)} · ${esc(h.q.section)}</small></a>`).join("") : `<p class="mut" style="padding:8px">No results.</p>`;
}
palq.addEventListener("input", runSearch); palt.onchange = runSearch; paln.onchange = runSearch;
palq.addEventListener("keydown", (e) => {
  const items = [...palr.querySelectorAll("a")]; if (!items.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items.forEach((a, i) => a.classList.toggle("sel", i === sel)); items[sel].scrollIntoView({ block: "nearest" }); }
  if (e.key === "Enter") { e.preventDefault(); items[sel].click(); }
});
palr.addEventListener("click", () => pal.close());
pal.addEventListener("click", (e) => { if (e.target === pal) pal.close(); });
$("#searchBtn").onclick = () => openPalette("");
$("#menu").onclick = () => document.body.classList.toggle("nav");
nav.addEventListener("click", (e) => { if (e.target.closest("a")) document.body.classList.remove("nav"); });
$("#theme").onclick = () => { const r = document.documentElement; const n = r.dataset.theme === "dark" ? "light" : "dark"; r.dataset.theme = n; st().theme = n; S.save(); };

// ---------- boot ----------
(async function () {
  try {
    await load();
    palt.innerHTML = `<option value="">All topics</option>` + D.topics.map((t) => `<option value="${t.slug}">${esc(t.title)}</option>`).join("");
    window.addEventListener("hashchange", route); route(); S.touchDay();
  } catch (e) {
    view.innerHTML = `<p class="loading">Could not load content. If you opened index.html directly from disk, serve the folder over HTTP (for example <code>python3 -m http.server</code>) or use GitHub Pages.</p><pre>${esc(String(e))}</pre>`;
  }
})();
