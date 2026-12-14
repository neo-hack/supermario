---
"supermario": minor
---

`maintain-docs` now maintains `PRODUCT.md` against a fixed section structure. Each run reviews changes since the document was last updated, creates missing sections, refreshes existing ones, marks sections without evidence as unknown, and reports a status for every section. New sections include a sitemap built from current routes or commands, and the interface model answers Krug's trunk test. Open questions separate decisions from user tests and usage-data checks. When code and docs conflict about the product goal, current behavior, or feature status, the skill lists both sides and asks the user instead of choosing. Assumptions and unverified claims become facts only with evidence, every cited path is checked, gaps are reported in both directions, and the baseline falls back to file modification time when git is unavailable.

Updates and audits of all six documents now run as maintenance runs. Each run covers every unit in the document, records whether each was live-verified, source-checked, or unverified, sorts mismatches into doc drift, product gaps, and goal conflicts without editing product code, and ends as `clean`, `changed`, or `blocked`.
