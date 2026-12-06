# Network Architecture Knowledge Hub

**Enterprise Networking | Security | Cloud | Automation | Architecture**

A static, GitHub-Pages-ready learning portal with **1,500 curated interview questions and answers, 18 topic tabs and 163 diagrams**. No build step, no framework, no server.

© 2026 Network Architecture Knowledge Hub. All Rights Reserved. See [RIGHTS-RESERVED.md](RIGHTS-RESERVED.md). This repository is deliberately **not** open source and its content is not licensed for unrestricted redistribution.

## Features
About/summary tab first, then one tab per topic · global search (Ctrl/Cmd+K) with topic, tag and new-only filters · expand/collapse answers · bookmarks, mastery and private notes · related questions (TF-IDF) · technology tags · right-hand table of contents · copy buttons and syntax highlighting · Leitner spaced-repetition flashcards · timed mock interview with key-term scoring · knowledge map · dark (default) and light theme · responsive · back-to-top · crawlable static copies in `topics/` + `sitemap.xml`.

## Topics
Routing & Switching, DNS Deep Dive, OSPF, BGP, Palo Alto, FortiGate, Cisco ISE, Zscaler & Zero Trust, Cisco ACI, F5 BIG-IP, SD-WAN, Cisco Catalyst SD-WAN (Viptela), Wireless & Multicast, GCP Networking & Security, AWS Networking, Network Automation (Git, Jinja2, Python, Ansible, Terraform, NETCONF/RESTCONF/gNMI, CI/CD), Network Lead concepts, Cloud Network & Security Engineer pack.

**Roadmap (not yet written):** Juniper Junos, Azure networking, EIGRP and IS-IS deep dives, Cisco ASA/Firepower, MPLS L3VPN and QoS deep dives, architecture case studies. The site lists these as "Roadmap" rather than showing empty pages.

## Structure
```
index.html  css/  js/            site shell and code (no build step)
content/*.md  content/manifest.json   all questions (content only, no layout)
assets/img/                      diagrams (WebP)
topics/*.html  sitemap.xml  robots.txt   generated SEO copies
tools/                           validate, build_static, make_manifest, pdf_to_md
docs/ADDING-QUESTIONS.md         how to write content
.github/workflows/pages.yml      deploy workflow
site.config.json                 title, owner, links
```

## Run locally
```
python3 -m http.server 8000      # then open http://localhost:8000
```
(Opening `index.html` by double-click will not work because the browser blocks `fetch` on `file://`.)

## Deploy to GitHub Pages
1. Create a repository named `network-architecture-knowledge-hub` on GitHub (public, or private if your plan supports Pages on private repos).
2. Upload these files to the repository root (`git init && git add . && git commit -m "Initial site" && git branch -M main && git remote add origin <URL> && git push -u origin main`, or drag-and-drop in the web UI).
3. In **Settings → Pages**, set **Source** to **GitHub Actions**. The included workflow validates content and deploys on every push to `main`.
4. Your site appears at `https://<user>.github.io/network-architecture-knowledge-hub/`.
5. Run `python3 tools/build_static.py https://<user>.github.io/network-architecture-knowledge-hub` once, commit, and push so the sitemap and canonical links use your real URL.

Simpler alternative: Settings → Pages → Deploy from a branch → `main` / root. The `.nojekyll` file is already included.

## Add or edit questions
See [docs/ADDING-QUESTIONS.md](docs/ADDING-QUESTIONS.md). In short: append a `### Qn: Question` block to `content/<topic>.md`, run `python3 tools/validate_content.py`, then `python3 tools/make_manifest.py` and `python3 tools/build_static.py <site-url>`.

## Maintain the copyright policy
- Footer text lives in `index.html` (and `site.config.json`); the Copyright & Usage page text is in `js/app.js` (`vCopyright`). Edit all three together.
- Keep the header comment `(c) 2026 Network Architecture Knowledge Hub. All Rights Reserved.` in new source files; `tools/build_static.py` adds it to content files.
- Update the year in the footer, `RIGHTS-RESERVED.md` and the README each January.
- Do not add an open-source licence file. Do not state that copyright prevents fair use or other legally permitted use.

## Content provenance (please read before publishing)
Part of the source material came from interview Q&A documents supplied by the owner, some of which carried remnants of third-party training-site text. The owner must confirm they hold the right to publish every original answer under "All Rights Reserved", and rewrite anything they do not. Answers flagged with *Accuracy note* or *Modern update* were corrected or extended during preparation. Verify commands against your platform and software version before relying on them.
