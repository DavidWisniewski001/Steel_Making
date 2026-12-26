# Notice

## Source

This project is based on **Claude Skills for Governance, Risk & Compliance** by Hemant Naik.

- Source: https://github.com/Sushegaad/Claude-Skills-Governance-Risk-and-Compliance
- Commit: `f6442e929cb86f56649104d8e6e09949193e32b8` (version 2.4.0, December 21, 2026)
- License: MIT, copyright (c) 2026 Hemant Naik. The full text is in [LICENSE](LICENSE) and inside every skill.

## Which files came from where

| Files here | Origin |
|---|---|
| `plugins/*/skills/**/*.md` | Original project, with the changes listed below |
| `plugins/*/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` | Descriptions and keywords from the original; names, links and versions changed |
| `tests/test_skill_disclaimer.py`, `tests/test_skill_freshness.py`, `tests/test_iso42001_crossrefs.py`, `requirements-dev.txt` | Original project, unchanged |
| `scripts/build.py`, `tests/test_repository.py`, `.github/`, `README.md`, this file | New |

## Changes to the skills

- **CMMC:** corrected the clause guidance. The original tied DFARS clause numbers 7019, 7020 and 7021 to CMMC levels, which is wrong, and did not reflect the February 2026 renumbering. The program status was updated to December 2026.
- **CIS Controls:** added the credit and license notice for the safeguard titles.
- **NZISM, CMMC, TISAX, UAE, Saudi Arabia, NIST AI RMF:** removed the words "graded details", which referred to the original project's own scoring test.
- **All skills:** added the license file.

No other skill content was changed or independently checked.

## Removed

The original website, visitor analytics, feedback form, author links, testimonials, star charts, framework logos, test transcripts and duplicate packages. The original's benchmark scores are not repeated here: some skills contained instructions written for that test, and this version has not been benchmarked.

## Third-party standards

The MIT license covers the text written for these skills. It does not cover the standards they describe.

- **CIS Controls:** safeguard numbers and titles belong to the Center for Internet Security and are licensed CC BY-NC-ND 4.0. Commercial use needs approval from CIS.
- **ISO/IEC, PCI DSS, AICPA Trust Services Criteria, SWIFT CSCF and VDA ISA / TISAX:** these are owned by their publishers. The skills list control names and paraphrase requirements. Get the official documents for real compliance work.

Framework names and trademarks belong to their owners. No owner endorses this project.
