/*! (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. */
// Small, dependency-free Markdown renderer for the content dialect used in /content.
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);

const KW = "router|interface|neighbor|network|address|vlan|switchport|trunk|access|permit|deny|route-map|prefix-list|access-list|ip|ipv6|bgp|ospf|eigrp|set|show|config|edit|next|end|exit|no|shutdown|description|policy|action|service|nat|srcintf|dstintf|srcaddr|dstaddr|schedule|vdom|zone|vrf|import|export|redistribute|default-originate|remote-as|update-source|next-hop-self|route-reflector-client|send-community|area|passive-interface|standby|vrrp|hsrp|spanning-tree|channel-group|tmsh|create|modify|list|save|sys|ltm|virtual|pool|monitor|profile|when|event|if|else|switch|return|tenant|bd|epg|contract|filter|subject|apic|aws|ec2|az|vpc";
const TOKEN = new RegExp([
  "(^[ \\t]*[!#].*$|\\s\\/\\/.*$)",                       // 1 comment
  "(\"[^\"\\n]*\"|'[^'\\n]*')",                           // 2 string
  "(\\b\\d{1,3}(?:\\.\\d{1,3}){3}(?:\\/\\d{1,2})?\\b)",   // 3 ipv4
  "(\\b(?:" + KW + ")\\b)",                               // 4 keyword
  "(\\b\\d+\\b)"                                          // 5 number
].join("|"), "gm");

export function highlight(code) {
  let out = "", last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "ip" : m[4] ? "k" : "n";
    out += `<span class="tk-${cls}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}

export function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

function listBlock(lines) {
  const items = [];
  for (const l of lines) {
    const t = inline(l.replace(/^\s*-\s+/, ""));
    if (/^\s{2,}-\s/.test(l) && items.length) items[items.length - 1].kids.push(t);
    else items.push({ t, kids: [] });
  }
  return "<ul>" + items.map((it) => `<li>${it.t}${it.kids.length ? "<ul>" + it.kids.map((k) => `<li>${k}</li>`).join("") + "</ul>" : ""}</li>`).join("") + "</ul>";
}

export function render(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim() || /^<!--.*-->$/.test(l.trim())) { i++; continue; }
    if (l.startsWith("```")) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      const code = buf.join("\n");
      out.push(`<div class="code"><button class="copy" type="button" aria-label="Copy code">Copy</button><pre><code>${highlight(code)}</code></pre></div>`);
      continue;
    }
    const call = l.match(/^:::(accuracy|update)\s*$/);
    if (call) {
      const buf = []; i++;
      while (i < lines.length && lines[i].trim() !== ":::") buf.push(lines[i++]);
      i++;
      const label = call[1] === "accuracy" ? "Accuracy note" : "Modern update";
      out.push(`<aside class="callout ${call[1]}"><b>${label}</b><div>${inline(buf.join(" "))}</div></aside>`);
      continue;
    }
    const img = l.match(/^!\[(.*)\]\((.+)\)\s*$/);
    if (img) {
      out.push(`<figure><button class="zoom" type="button" aria-label="Enlarge diagram"><img loading="lazy" src="${esc(img[2])}" alt="${esc(img[1])}"></button><figcaption>${esc(img[1])}</figcaption></figure>`);
      i++; continue;
    }
    if (l.startsWith("|") && lines[i + 1] && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, "").split(/(?<!\\)\|/).map((c) => inline(c.replace(/\\\|/g, "|").trim()));
      const head = cells(rows[0]); const body = rows.slice(2).map(cells);
      out.push(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^\s*-\s/.test(l)) {
      const buf = [];
      while (i < lines.length && (/^\s*-\s/.test(lines[i]) )) buf.push(lines[i++]);
      out.push(listBlock(buf)); continue;
    }
    const num = l.match(/^(\d+)[.)]\s/);
    if (num) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s/.test(lines[i])) items.push(lines[i++].replace(/^\d+[.)]\s+/, ""));
      out.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !lines[i].startsWith("```") && !/^:::/.test(lines[i]) && !/^\s*-\s/.test(lines[i]) && !/^!\[/.test(lines[i]) && !/^\|/.test(lines[i])) buf.push(lines[i++]);
    if (!buf.length) { i++; continue; }
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

export function plain(md) {
  return md.replace(/<!--.*?-->/g, "").replace(/```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[`*|:#>_-]+/g, " ").replace(/\s+/g, " ").trim();
}
