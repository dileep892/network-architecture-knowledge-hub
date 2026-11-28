/*! (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. */
import { plain } from "./md.js";

export const D = { cfg: {}, man: null, topics: [], bySlug: {}, all: [], byKey: {}, tagList: [] };

const TAGS = {
  BGP: /\bbgp\b|ebgp|ibgp|as[- ]path|local[- ]pref|route reflector|communit/i, OSPF: /\bospf/i, "IS-IS": /\bis-is\b|\bisis\b/i, EIGRP: /\beigrp/i,
  STP: /spanning|\bstp\b|rstp|\bmst\b|bpdu/i, VLAN: /\bvlan|trunk|802\.1q/i, VXLAN: /vxlan|evpn/i, MPLS: /\bmpls|l3vpn|\bldp\b/i, Multicast: /multicast|\bpim\b|igmp/i,
  QoS: /\bqos\b|dscp|queuing|policing/i, IPv6: /ipv6|ospfv3|nd\b/i, NAT: /\bnat\b|snat|pat\b/i, IPsec: /ipsec|\bike|isakmp|adv?pn/i, VPN: /\bvpn\b|globalprotect|anyconnect/i,
  "Zero Trust": /zero trust|ztna|\bzpa\b|\bzia\b|sase|\bsse\b/i, Firewall: /firewall|app-id|zone|security polic/i, "High Availability": /\bha\b|high availability|failover|vrrp|hsrp|glbp|redundan/i,
  ACI: /\baci\b|apic|\bepg\b|bridge domain|l3out/i, "SD-WAN": /sd-wan|sdwan|omp|vmanage|vsmart|vbond|tloc/i, AWS: /\baws\b|\bvpc\b|transit gateway|\btgw\b|direct connect/i,
  F5: /\bf5\b|big-ip|\bltm\b|irule|\bgtm\b|\bvip\b/i, TLS: /\btls\b|\bssl\b|certificate|decrypt/i, DNS: /\bdns\b|resolver/i, Wireless: /wi-?fi|wlan|802\.11|\bssid\b|\brf\b|wlc/i,
  Automation: /ansible|terraform|python|\bapi\b|rest\b|netconf|json|yaml|automation/i, Troubleshooting: /troubleshoot|debug|diagnos|packet capture|\bmtu\b|root cause/i,
  Security: /security|threat|ips\b|ids\b|waf\b|malware|segmentation/i, Monitoring: /netflow|snmp|syslog|telemetry|monitor|flow logs/i, Design: /design|architecture|scal|capacity|trade-?off/i,
};

const STOP = new Set("the a an and or of to in is are was for on with as by it this that be at from can not do does how what why when which you your if will but use used using than into also has have so they their there any all more most one two".split(" "));
const tok = (t) => (t.toLowerCase().match(/[a-z0-9][a-z0-9+.\-]{1,}/g) || []).filter((w) => !STOP.has(w));

function parseQuestions(topic, md) {
  const parts = md.split(/^### /m).slice(1);
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    const head = p.slice(0, nl).trim();
    const m = head.match(/^([A-Z]\d+(?:-\d+)?):\s*(.*)$/);
    const body = p.slice(nl + 1);
    const meta = body.match(/<!--\s*q:\s*new=(true|false);\s*section=(.*?)\s*-->/) || [];
    const figs = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((x) => x[1]);
    const text = plain(body);
    const q = {
      key: topic.slug + ":" + (m ? m[1] : head), id: m ? m[1] : head, q: m ? m[2] : head, topic: topic.slug,
      isNew: meta[1] === "true", section: (meta[2] || "General").trim(), md: body.trim(), figs, text,
      lq: (m ? m[2] : head).toLowerCase(), lt: text.toLowerCase(), tags: [],
    };
    const hay = q.q + " " + text;
    for (const [t, re] of Object.entries(TAGS)) if (re.test(q.q) || (re.test(hay) && (hay.match(new RegExp(re.source, "gi")) || []).length >= 3)) q.tags.push(t);
    q.tags = q.tags.slice(0, 4);
    return q;
  });
}

export async function load(onProgress) {
  const j = async (u) => (await fetch(u, { cache: "no-cache" })).json();
  D.cfg = await j("site.config.json").catch(() => ({}));
  D.man = await j("content/manifest.json");
  let done = 0;
  await Promise.all(D.man.topics.map(async (t) => {
    const md = await (await fetch(t.file)).text();
    t.qs = parseQuestions(t, md);
    t.sections = [...new Set(t.qs.map((q) => q.section))];
    done++; onProgress && onProgress(done / D.man.topics.length);
  }));
  D.topics = D.man.topics;
  for (const t of D.topics) { D.bySlug[t.slug] = t; for (const q of t.qs) { D.all.push(q); D.byKey[q.key] = q; } }
  const c = {}; D.all.forEach((q) => q.tags.forEach((t) => (c[t] = (c[t] || 0) + 1)));
  D.tagList = Object.entries(c).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  return D;
}

// ---- search --------------------------------------------------------------
export function search(query, opts = {}) {
  const terms = tok(query);
  const phrase = query.trim().toLowerCase();
  if (!terms.length && !phrase) return [];
  const res = [];
  for (const q of D.all) {
    if (opts.topic && q.topic !== opts.topic) continue;
    if (opts.onlyNew && !q.isNew) continue;
    if (opts.tag && !q.tags.includes(opts.tag)) continue;
    let s = 0;
    if (phrase.length > 2 && q.lq.includes(phrase)) s += 12;
    if (phrase.length > 2 && q.lt.includes(phrase)) s += 4;
    for (const t of terms) {
      if (q.lq.includes(t)) s += 5;
      if (q.tags.some((x) => x.toLowerCase() === t)) s += 3;
      const i = q.lt.indexOf(t);
      if (i >= 0) { s += 1; let c = 0, p = i; while (p >= 0 && c < 6) { c++; p = q.lt.indexOf(t, p + t.length); } s += c * 0.3; }
    }
    if (terms.length > 1 && terms.every((t) => q.lt.includes(t) || q.lq.includes(t))) s += 4;
    if (s > 0) res.push({ q, s });
  }
  return res.sort((a, b) => b.s - a.s);
}

// ---- related questions (TF-IDF cosine) --------------------------------------
let vec = null;
function buildVec() {
  const df = new Map(); const docs = D.all.map((q) => { const m = new Map(); tok(q.q + " " + q.q + " " + q.text).forEach((w) => m.set(w, (m.get(w) || 0) + 1)); m.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return m; });
  const N = D.all.length;
  vec = docs.map((m) => { let n = 0; const o = new Map(); m.forEach((c, w) => { const x = (1 + Math.log(c)) * Math.log(N / df.get(w)); o.set(w, x); n += x * x; }); n = Math.sqrt(n) || 1; return { o, n }; });
}
export function related(q, k = 4) {
  if (!vec) buildVec();
  const i = D.all.indexOf(q); const a = vec[i]; const sc = [];
  for (let j = 0; j < D.all.length; j++) {
    if (j === i) continue; const b = vec[j]; let d = 0;
    const [s, l] = a.o.size < b.o.size ? [a, b] : [b, a];
    s.o.forEach((x, w) => { const y = l.o.get(w); if (y) d += x * y; });
    const c = d / (a.n * b.n); if (c > 0.08) sc.push({ q: D.all[j], c });
  }
  sc.sort((x, y) => y.c - x.c);
  // prefer diversity: at most two from the same topic as the source
  const out = []; let same = 0;
  for (const r of sc) { if (r.q.topic === q.topic) { if (same >= 2) continue; same++; } out.push(r.q); if (out.length >= k) break; }
  return out;
}

// topic-to-topic affinity for the knowledge map (tag-vector cosine)
export function topicAffinity() {
  const v = D.topics.map((t) => { const o = {}; t.qs.forEach((q) => q.tags.forEach((g) => (o[g] = (o[g] || 0) + 1))); return o; });
  const dot = (a, b) => Object.keys(a).reduce((s, k) => s + a[k] * (b[k] || 0), 0);
  const n = v.map((a) => Math.sqrt(dot(a, a)) || 1);
  const edges = [];
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const c = dot(v[i], v[j]) / (n[i] * n[j]); if (c > 0.35) edges.push({ a: i, b: j, c }); }
  return edges;
}

// keywords a strong answer should mention (bold terms and inline code in the model answer)
export function keyTerms(q) {
  const set = new Set();
  for (const m of q.md.matchAll(/\*\*([^*]{3,40})\*\*/g)) set.add(m[1].replace(/[:.]$/, "").trim());
  for (const m of q.md.matchAll(/`([^`]{3,28})`/g)) set.add(m[1].trim());
  return [...set].filter((w) => !/^(answer|example|interview tip|accuracy note|modern update|troubleshooting)$/i.test(w)).slice(0, 12);
}
