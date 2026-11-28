# (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved.
"""Builds crawlable static copies (topics/<slug>.html), sitemap.xml and adds the copyright header to content files.
Usage: python3 tools/build_static.py https://<user>.github.io/network-architecture-knowledge-hub"""
import json, os, re, subprocess, sys, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://YOUR-USER.github.io/network-architecture-knowledge-hub").rstrip("/")
HDR = "<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->\n"
man = json.load(open(os.path.join(ROOT, "content/manifest.json")))
os.makedirs(os.path.join(ROOT, "topics"), exist_ok=True)
urls = [BASE + "/"]
for t in man["topics"]:
    p = os.path.join(ROOT, t["file"]); md = open(p).read()
    if not md.startswith("<!-- (c)"): open(p, "w").write(HDR + md)
    src = re.sub(r"<!--.*?-->", "", md); src = re.sub(r"^:::(accuracy|update)\s*$", r"::: \1", src, flags=re.M)
    src = src.replace("](assets/", "](../assets/")
    body = subprocess.run(["pandoc", "-f", "markdown-smart-raw_html", "-t", "html"], input=src, capture_output=True, text=True).stdout
    page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
<title>{html.escape(t['title'])} Interview Questions and Answers | Network Architecture Knowledge Hub</title>
<meta name="description" content="{html.escape(t['description'])}"><link rel="canonical" href="{BASE}/topics/{t['slug']}.html">
<style>body{{font:16px/1.6 system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#1f2933}}img{{max-width:100%}}pre{{background:#0f172a;color:#e2e8f0;padding:10px;overflow:auto}}table{{border-collapse:collapse}}td,th{{border:1px solid #ccd;padding:4px 8px}}.accuracy{{border-left:3px solid #b91c1c;padding-left:10px}}.update{{border-left:3px solid #047857;padding-left:10px}}</style></head>
<body><p><a href="../#/topic/{t['slug']}">Open the interactive version</a> · <a href="../">Home</a></p><h1>{html.escape(t['title'])}</h1><p>{html.escape(t['description'])}</p>
{body}<hr><p>© 2026 Network Architecture Knowledge Hub. All Rights Reserved. <a href="../#/copyright">Copyright &amp; Usage</a></p></body></html>"""
    open(os.path.join(ROOT, "topics", t["slug"] + ".html"), "w").write(page)
    urls.append(f"{BASE}/topics/{t['slug']}.html")
open(os.path.join(ROOT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(f"<url><loc>{u}</loc></url>" for u in urls) + "\n</urlset>\n")
open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
print("built", len(urls) - 1, "static pages")
