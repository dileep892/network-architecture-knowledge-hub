# (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved.
"""One-off converter: interview-guide PDFs -> structured Markdown + WebP figures."""
import sys, os, re, json, subprocess, collections
import pdfplumber
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
NEWFLAG = (sys.argv[4] != "nonew") if len(sys.argv) > 4 else True
FIG = os.path.join(OUT, "..", "assets", "img")

CLI = re.compile(r"^(router |neighbor |route-map |set |match |ip |ipv6 |interface |show |config |edit |next$|end$|exit$|access-list |permit |deny |network |vlan |switchport |spanning-tree |redistribute |address-family |no |standby |vrf |tmsh |bgp |area |passive-interface |default-information |maximum-paths |aggregate-address |clear |debug |ping |traceroute |snmp-server |logging |crypto |mls |channel-group |description |shutdown$|!)")

def color(c):
    col = c.get('non_stroking_color')
    return tuple(round(x, 1) for x in col) if isinstance(col, (tuple, list)) else ()

def lines_of(pg, skip=()):
    def inside(c):
        return any(b[0]-1 <= c['x0'] and c['x1'] <= b[2]+1 and b[1]-1 <= c['top'] and c['bottom'] <= b[3]+1 for b in skip)
    chars = sorted([c for c in pg.chars if not inside(c)], key=lambda c: (c['top'], c['x0']))
    groups = []
    for c in chars:
        wh = color(c) == (1.0, 1.0, 1.0) and c['size'] >= 9
        if groups and abs(groups[-1][0] - c['top']) < 3.2 and groups[-1][2] == wh:
            groups[-1][1].append(c)
        else:
            groups.append([c['top'], [c], wh])
    out = []
    for top, cs, wh in groups:
        cs.sort(key=lambda c: c['x0'])
        out.append((top, cs))
    return out

def fmt(cs):
    s = ""; prev = None; mode = None; last_x = None
    for c in cs:
        fn = c['fontname']; t = c['text']
        if t.startswith("(cid"): t = "•"
        m = "mono" if "Mono" in fn else ("bold" if "Bold" in fn else None)
        if last_x is not None and c['x0'] - last_x > 14:
            s += (" | " if m != "mono" else " ")
        elif last_x is not None and c['x0'] - last_x > 1.2 and not s.endswith(" "):
            s += " "
        if m != mode:
            if mode == "mono": s += "`"
            if mode == "bold": s += "**"
            if m == "mono": s += "`"
            if m == "bold": s += "**"
            mode = m
        s += t; last_x = c['x1']
    if mode == "mono": s += "`"
    if mode == "bold": s += "**"
    s = s.replace("****", "").replace("``", "")
    return s

def color(c):
    col = c.get('non_stroking_color')
    return tuple(round(x, 1) for x in col) if isinstance(col, (tuple, list)) else ()

def convert(pdf, slug):
    doc = {"title": "", "sections": [], "intro": []}
    qs = []; cur = None; section = ""; fig_n = 0
    figs = {}
    with pdfplumber.open(pdf) as p:
        start = None
        for pn, pg in enumerate(p.pages, 1):
            tabs = []
            for t in pg.find_tables():
                rows = t.extract()
                if len(rows) >= 2 and max(len(r) for r in rows) >= 2 and (t.bbox[2]-t.bbox[0]) > 250 and t.bbox[3]-t.bbox[1] > 30:
                    tabs.append((t.bbox, rows))
            ls = lines_of(pg, [b for b, _ in tabs])
            rects = pg.rects
            def rect_for(top):
                for r in rects:
                    if r['top'] - 1 <= top <= r['bottom'] and r['x1'] - r['x0'] > 300:
                        return tuple(round(x, 2) for x in (r.get('non_stroking_color') or ()))
                return None
            badge_rects = [r for r in rects if abs((r['x1'] - r['x0']) - 41) < 3 and r['bottom'] - r['top'] < 30]
            items = []
            for top, cs in ls:
                txt = fmt(cs)
                if not txt.strip(): continue
                if all(c['size'] < 7.6 and color(c) == (0.4, 0.4, 0.5) for c in cs) and "Page" in txt: continue
                items.append(("line", top, cs, txt))
            for bb, rows in tabs:
                items.append(("table", bb[1], rows, None))
            for im in pg.images:
                if im['width'] > 200 and im['x1'] - im['x0'] > 250:
                    items.append(("img", im['top'], im, None))
            def key(x):
                if x[0] == "line" and color(x[2][0]) == (1.0, 1.0, 1.0) and x[2][0]['size'] >= 9: return x[1] - 8
                return x[1]
            items.sort(key=key)
            for kind, top, cs, txt in items:
                if kind == "table":
                    if cur is not None:
                        rr = [[(x or "").replace("\n", " ").replace("|", "\\|").strip() for x in r] for r in cs]
                        cur['blocks'].append(("table", rr))
                    continue
                if kind == "img":
                    fig_n += 1
                    fname = f"{slug}-fig{fig_n}.webp"
                    box = (cs['x0'], cs['top'], cs['x1'], cs['bottom'])
                    im = pg.crop(box).to_image(resolution=170).original.convert("RGB")
                    im.save(os.path.join(FIG, fname), "WEBP", quality=82)
                    if cur is not None:
                        cur['blocks'].append(("fig", fname))
                    continue
                c0 = cs[0]; fn = c0['fontname']
                col0 = color(c0)
                # badge + question
                m = re.match(r"^\*?\*?([QN])(\d+)\*?\*?\s*(.*)$", txt)
                if section and any(color(c) == (1.0, 1.0, 1.0) for c in cs[:3]) and re.match(r"^\**[A-Z]\d+", txt):
                    mm = re.match(r"^\**([A-Z])(\d+)\**(.*)$", re.sub(r"\*\*", "", txt))
                    kind_, num, rest = mm.groups()
                    cur = {"id": f"{kind_}{num}", "new": kind_ == "N" and NEWFLAG, "section": section, "q": rest.strip(" |"), "blocks": [], "pg": pn, "qopen": True}
                    qs.append(cur)
                    continue
                if cur and cur.get("qopen") and "Bold" in fn and color(c0) == (0.1, 0.2, 0.4) and round(c0['size'],1) in (9.5, 9.6, 9.8, 10.0):
                    cur['q'] = (cur['q'] + " " + txt.replace("**", "")).strip(" |"); continue
                if "Bold" in fn and c0['size'] >= 15 and col0 == (0.1, 0.2, 0.4):
                    raw = txt.replace("**", "").strip()
                    cl = re.sub(r"\s*\((Q?\d+\s*[-–]\s*Q?\d+)\)\s*$", "", raw).strip()
                    cl = re.sub(r"^\d+\.\s*", "", cl)
                    if cl.lower() == "(new)": cl = "Advanced additions (new)"
                    if cl in ("", "Answers", "Topics", "Cases", "Questions and Answers") or cl.startswith("("):
                        cl = section or "General"
                    section = cl; cur = None; continue
                if cur is None: continue
                cur["qopen"] = False
                # figure caption
                if "Oblique" in fn and c0['size'] < 8 and txt.startswith("Figure"):
                    cur['blocks'].append(("cap", txt.replace("**", ""))); continue
                bg = rect_for(top)
                mono_dark = "Mono" in fn and color(c0) == (0.9, 0.9, 0.9)
                if mono_dark or (bg and bg[0] < 0.2 and bg[1] < 0.2 and "Mono" in fn):
                    cur['blocks'].append(("code", txt.replace("`", "").replace("**", ""), top, c0['x0'])); continue
                if "Mono" in fn and all("Mono" in c['fontname'] for c in cs) and c0['x0'] > 60 and not rect_for(top):
                    cur['blocks'].append(("code", txt.replace("`", "").replace("**", ""), top, c0['x0'])); continue
                cal = None
                if bg and bg[0] > 0.95 and bg[1] < 0.95: cal = "accuracy"
                elif bg and bg[1] > bg[0] and bg[1] > 0.9: cal = "update"
                if cal or txt.lstrip("*").startswith(("Accuracy note", "Modern update")):
                    cal = cal or ("accuracy" if "Accuracy" in txt else "update")
                    cur['blocks'].append(("cal", cal, txt)); continue
                plain_t = txt.replace("**", "").replace("`", "")
                prev = cur['blocks'][-1] if cur['blocks'] else None
                newpar = (prev is None) or prev[0] != "text" or (top + pn*1000 - prev[2]) > 14.5
                if prev is not None and prev[0] == "code" and CLI.match(plain_t) and not plain_t.endswith("."):
                    newpar = True
                if newpar and CLI.match(plain_t) and not plain_t.endswith((".", ":")) and len(plain_t) < 100 and " | " not in plain_t:
                    cur['blocks'].append(("code", plain_t, top, c0['x0'])); continue
                cur['blocks'].append(("text", txt, top + pn*1000, c0['x0']))
    return qs

def render(qs, slug):
    out = []; seen = {}
    for q in qs:  # some source documents restart numbering per section: keep numbers, add -2, -3...
        seen[q['id']] = seen.get(q['id'], 0) + 1
        if seen[q['id']] > 1: q['id'] = f"{q['id']}-{seen[q['id']]}"
    for q in qs:
        out.append(f"### {q['id']}: {q['q']}")
        out.append(f"<!-- q: new={'true' if q['new'] else 'false'}; section={q['section']} -->")
        blocks = q['blocks']; i = 0; buf = []
        while i < len(blocks):
            b = blocks[i]
            if b[0] == "code":
                code = []
                while i < len(blocks) and blocks[i][0] == "code":
                    code.append(blocks[i][1]); i += 1
                buf.append("```\n" + "\n".join(code) + "\n```"); continue
            if b[0] == "cal":
                kind = b[1]; body = []
                while i < len(blocks) and blocks[i][0] in ("cal", "code") and (blocks[i][0] == "code" or blocks[i][1] == kind):
                    body.append(blocks[i][2] if blocks[i][0] == "cal" else "`" + blocks[i][1] + "`"); i += 1
                t = " ".join(body)
                t = re.sub(r"^\**(Accuracy note|Modern update):?\**:?\s*", "", t)
                buf.append(f":::{kind}\n{t}\n:::"); continue
            if b[0] == "fig":
                cap = ""
                if i + 1 < len(blocks) and blocks[i + 1][0] == "cap": cap = blocks[i + 1][1]; i += 1
                buf.append(f"![{cap}](assets/img/{b[1]})"); i += 1; continue
            if b[0] == "cap":
                i += 1; continue
            if b[0] == "table":
                rr = b[1]; w = max(len(r) for r in rr); rr = [r + [""]*(w-len(r)) for r in rr]
                buf.append("| " + " | ".join(rr[0]) + " |\n|" + "---|"*w + "\n" + "\n".join("| " + " | ".join(r) + " |" for r in rr[1:])); i += 1; continue
            # text: merge wrapped lines into paragraphs
            para = []
            t = b[1]
            if t.startswith("•") or t.startswith("–"):
                pre = "- " if t.startswith("•") else "  - "
                body = [t.lstrip("•– ").strip()]; i += 1
                while i < len(blocks) and blocks[i][0] == "text" and not blocks[i][1].startswith(("•","–")) and " | " not in blocks[i][1] and 0 < blocks[i][2]-blocks[i-1][2] < 14.5 and blocks[i][3] > 66:
                    body.append(blocks[i][1]); i += 1
                buf.append(("BUL", pre + " ".join(body))); continue
            if " | " in t:
                rows = []
                while i < len(blocks) and blocks[i][0] == "text" and " | " in blocks[i][1]:
                    rows.append([x.strip() for x in blocks[i][1].split(" | ")]); i += 1
                w = max(len(r) for r in rows)
                rows = [r + [""] * (w - len(r)) for r in rows]
                md = "| " + " | ".join(rows[0]) + " |\n|" + "---|" * w + "\n" + "\n".join("| " + " | ".join(r) + " |" for r in rows[1:])
                buf.append(md); continue
            para = [t]; i += 1
            while i < len(blocks) and blocks[i][0] == "text" and not blocks[i][1].startswith("•") and " | " not in blocks[i][1] and (0 < blocks[i][2] - blocks[i-1][2] < 14.5 or (blocks[i][2] - blocks[i-1][2] > 150 and not blocks[i-1][1].rstrip("*").endswith((".", ":", "?", ")", "!")))) and abs(blocks[i][3] - b[3]) < 3:
                para.append(blocks[i][1]); i += 1
            buf.append(" ".join(para))
        res = []
        for x in buf:
            if isinstance(x, tuple):
                if res and isinstance(res[-1], tuple): res[-1] = ("BUL", res[-1][1] + "\n" + x[1])
                else: res.append(x)
            else: res.append(x)
        out.append("\n\n".join(x[1] if isinstance(x, tuple) else x for x in res))
        out.append("")
    return "\n\n".join(out)

if __name__ == "__main__":
    slug = sys.argv[3]
    qs = convert(os.path.join(SRC), slug)
    open(os.path.join(OUT, slug + ".md"), "w").write(render(qs, slug))
    print(slug, len(qs), "questions", sum(q['new'] for q in qs), "new")
