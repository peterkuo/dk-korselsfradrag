# DK Kørselsfradrag Calc

Offline calculator for the Danish **Kørselsfradrag / Befordringsfradrag** (Skattestyrelsen TastSelv Rubrik 51) commuter tax deduction for **2025–2026**, built for desktop, tablet, and mobile browsers.

> **Region Notice (`data-region="DK"`):** Applicable to Denmark tax rules only. All calculations run locally in your browser with zero server uploads. For reference only — not official tax or legal advice; always verify current rates on `skat.dk`.

## Features

- **2025 & 2026 Skattestyrelsen Rates**:
  - **0–24 km/day round-trip**: 0 kr. threshold.
  - **2025**: 2.23 kr./km (25–120 km) and 1.12 kr./km (>120 km), or full 2.23 kr./km rate for qualifying *yderkommuner* / *småøer*.
  - **2026**: 3.17 kr./km (25–120 km) and 1.59 kr./km (>120 km), or 3.51 kr./km for qualifying *yderkommuner* / *småøer*.
- **Exact Integer Øre Math**: All calculations run in integer *øre* (1 DKK = 100 øre) and 0.1 km units to prevent floating-point drift, with an ~26% estimated net tax saving preview alongside the gross Rubrik 51 deduction.
- **One-way / Round-trip & Exceptions**: Instant toggle between round-trip and one-way (`×2`) distance, optional *yderkommune* full-rate toggle, Storebælt (110 kr./crossing) and Øresund (50 kr./crossing) bridge deductions, and a DST-safe `Date.UTC()` Mon–Fri workday helper.
- **Export & Print**: Copy formatted summary, download UTF-8 BOM formula-safe CSV, or print a clean A4 Rubrik 51 worksheet (`@media print`).
- **Bilingual (`da` / `en`) & Offline-First**: Automatic browser primary-language detection with manual switching inside **? (Help)**, plus standalone single-file HTML download (`Ctrl+S` / `⌘S`).

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Page views & Privacy

On the official GitHub Pages site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/dk-korselsfradrag/` without cookies, URL parameters, or user inputs. Local previews, offline launches, and downloaded HTML files skip counting.

## Author and license

Written under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
