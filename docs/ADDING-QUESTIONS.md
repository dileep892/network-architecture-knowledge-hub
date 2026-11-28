# Adding questions

© 2026 Network Architecture Knowledge Hub. All Rights Reserved.

Content is Markdown in `content/<slug>.md`. One question per block:

````
### Q121: Your question text?

<!-- q: new=true; section=Your Section Name -->

Answer paragraph(s). Use **bold** for key terms (the mock interview checks that candidates mention them).

- bullets, and nested bullets with two leading spaces

| Table | Header |
|---|---|
| cells | cells |

```
router bgp 65001
 neighbor 10.0.0.2 remote-as 65002
```

![Figure caption](assets/img/your-diagram.webp)

:::accuracy
A correction to a commonly stated claim.
:::

:::update
Newer behaviour or best practice.
:::
````
Rules: the id must be unique within the file (letter + number, e.g. `Q121`, `N7`); `section` groups questions and fills the right-hand table of contents; `new=true` marks an advanced addition. Only use commands you have verified for the stated platform.

## Recommended answer template (from the project brief)
For architect-level questions, use bold labels inside the answer: **Answer**, **Simple explanation**, **Architecture perspective**, **Configuration** (vendor-labelled code block), **Troubleshooting**, **Scenario**, **Design considerations**, **Best practices**, **Common mistakes**, **Follow-up questions**. Existing guide answers use the subset that fit the original question.

## Add a new topic tab
1. Create `content/<slug>.md`.
2. Add a row to `TOPICS` (and a category if needed) in `tools/make_manifest.py`, then run it.
3. Run `python3 tools/validate_content.py` and `python3 tools/build_static.py <site-url>`.

## Diagrams
Save as WebP in `assets/img/` (about 1600 px wide) and reference as shown above.
