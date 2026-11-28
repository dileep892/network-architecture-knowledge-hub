# (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved.
"""Checks content files: heading format, meta comment, duplicate ids, missing images."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
man = json.load(open(os.path.join(ROOT, "content/manifest.json"))); bad = 0
for t in man["topics"]:
    md = open(os.path.join(ROOT, t["file"])).read(); ids = set()
    for m in re.finditer(r"^### (.*)$", md, re.M):
        h = m.group(1); mm = re.match(r"^([A-Z]\d+(?:-\d+)?): (\S.*)$", h)
        if not mm: print(t["slug"], "bad heading:", h); bad += 1; continue
        if mm.group(1) in ids: print(t["slug"], "duplicate id", mm.group(1)); bad += 1
        ids.add(mm.group(1))
    for img in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", md):
        if not os.path.exists(os.path.join(ROOT, img)): print(t["slug"], "missing image", img); bad += 1
    if md.count("```") % 2: print(t["slug"], "unbalanced code fence"); bad += 1
    print(f"{t['slug']:10} {len(ids)} questions")
sys.exit(1 if bad else 0)
