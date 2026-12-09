# KDP Preflight MCP Server (`kdp-preflight-mcp`)

Zero-dependency MIT **Model Context Protocol (MCP) Server** & CLI for AI coding agents, publishing assistants, and authors working with Amazon KDP paperbacks.

Give Claude Desktop, Cursor, Windsurf, or Antigravity deterministic Amazon KDP preflight math so AI assistants stop hallucinating spine widths, trim bleeds, and printing costs.

- **Interactive Web Cover & Spine Blueprint**: [kdp-spine-calc.pages.dev](https://kdp-spine-calc.pages.dev/) ([MIT Web/Python CLI repo](https://github.com/xiaomo945/kdp-spine-calculator))
- **Automated Full-PDF Bleed & Gutter Repair Extension + Web GUI**: Rejected manuscript PDF? Install **[KDP Preflight & Bleed Auto-Fixer on Chrome Web Store](https://chromewebstore.google.com/detail/kdp-preflight-bleed-auto/mlffdogenooamahblpjmikmamajhdhdd)** or run in browser via **[kdp.useaitools.net](https://kdp.useaitools.net/)** (free 3-page preview; Pro `$7.99/mo` or `$29` lifetime).
- **300-DPI PNG / Etsy Margin Chrome Extension**: **[PodProfit & Resize Guard on Chrome Web Store](https://chromewebstore.google.com/detail/eenoeaknlidiefhnhkejkbecoekdgooe)** ([tryouraitools.com](https://tryouraitools.com/))
- **Creator Playbooks & Launch Kits (`$9–$19` on Gumroad · [All Kits](https://tryouraitools.com/kit/))**: [Etsy + KDP Seller Launch Kit ($19)](https://9062378722276.gumroad.com/l/etsy-kdp-seller-launch-kit) · [Solo Founder Agent Ops Vault ($19)](https://9062378722276.gumroad.com/l/solo-founder-agent-ops-vault) · [Solo Founder Rules Pack ($9)](https://9062378722276.gumroad.com/l/solo-founder-rules-pack) · [Kids Habit & Coloring Vault ($9)](https://9062378722276.gumroad.com/l/kids-habit-coloring-vault)
- **Live Compliance, Seller & Creator Tools (`useaitools.me`)**: [#28 Etsy 13-Tag SEO Optimizer](https://useaitools.me/tools/etsy-seo-title-tag-optimizer/) · [#31 Photo to Perler Bead & Cross-Stitch Maker](https://useaitools.me/tools/photo-to-perler-cross-stitch-pattern/) ([Guide](https://useaitools.me/guides/photo-to-perler-cross-stitch-pattern-guide/)) · [#32 Zero-Fluff Recipe Cleaner & Scaler](https://useaitools.me/tools/recipe-scaler-grocery-list-cleaner/) ([Guide](https://useaitools.me/guides/recipe-scaler-grocery-aisle-prep-guide/)) · [#25 Chargeback Evidence Generator](https://useaitools.me/tools/chargeback-dispute-evidence-generator/) ([Pro `$19`](https://www.creem.io/product/prod_1F6zM5oEDHunAvbg6JcEsc)) · [#26 AI SaaS Margin & Prompt-Cache Calculator](https://useaitools.me/tools/ai-saas-pricing-margin-calculator/) · [#27 YouTube/TikTok Viral Hook & RPM Studio](https://useaitools.me/tools/youtube-tiktok-hook-title-calculator/) · [#29 Cozy OBS Pomodoro Widget Maker](https://useaitools.me/tools/cozy-obs-pomodoro-widget-generator/) · [#30 Printable Party Mystery A4 Maker](https://useaitools.me/tools/printable-party-mystery-trivia-maker/) · [#24 US Sales Tax Nexus](https://useaitools.me/tools/us-sales-tax-nexus-calculator/) · [#23 EU PPWR Packaging & 27-Country EPR](https://useaitools.me/tools/eu-ppwr-packaging-epr-calculator/) ([Pro `$19`](https://www.creem.io/product/prod_2LkSx9q8QS7YBafa070BkU)) · [#21 EAA WCAG 2.2 Checker](https://useaitools.me/tools/eaa-wcag-accessibility-checker/) ([Patch `$49`](https://www.creem.io/product/prod_5MGIC4tr37F8UicjaXZNRg) · [B2B Tiers](https://custom.useaitools.net/pricing/#b2b-compliance)) · [#22 EU XRechnung 3.0 XML](https://useaitools.me/tools/eu-xrechnung-einvoice-checker/) ([Batch `$19`](https://www.creem.io/product/prod_2xOPgTvHQBB6O3Y2VA1qz)) · [#18 EU GPSR Labels](https://useaitools.me/tools/eu-gpsr-label-generator/) · [#19 Article 50 Studio](https://useaiimage.com/article-50-ai-provenance/) · [PromptPort](https://useaitools.me/promptport/) · [GEO Micro-API](https://github.com/xiaomo945/kdp-geo-micro-api) · [WP `/llms.txt` Plugin](https://github.com/xiaomo945/useaitools-llms-txt-geo)
- **Free Offline Web H5 Mini-Games ([Hippo Arcade](https://hippo-arcade-en.pages.dev/) · itch.io `8/8`)**: **[Aqua Scrap Bastion (Free Act 1 Demo)](https://xiaomo945.itch.io/aqua-scrap-bastion)** ([Arcade](https://tryouraitools.com/arcade/aqua-scrap-bastion/)) · [Pack Defense](https://xiaomo945.itch.io/pack-defense) · [Dice Gambit](https://xiaomo945.itch.io/dice-gambit) · [Block Crown](https://xiaomo945.itch.io/block-crown) · [Neon Screw Master](https://xiaomo945.itch.io/neon-screw-master) · [Hippo Drink Sort](https://xiaomo945.itch.io/hippo-drink-sort) · [Pinball Evolution](https://xiaomo945.itch.io/pinball-evolution) · [Shard Breaker](https://xiaomo945.itch.io/shard-breaker)

---

## Exposed MCP Tools (`stdio` JSON-RPC 2.0)

| Tool | Inputs | Deterministic Output |
|---|---|---|
| `kdp_cover_wrap_spec` | `trim`, `pages` (24–828), `paper`, `interiorBleed` | Spine width (`in`/`mm`), `0.125"` cover bleed wrap (`in` & `300 DPI px`), required interior PDF dimensions, barcode safe zone, and minimum inside gutter. |
| `kdp_bleed_gutter_audit` | `actualWidthIn`, `actualHeightIn`, `trim`, `pages`, `interiorBleed`, `insideMarginIn` | Preflight `PASS`/`FAIL` verdict pinpointing exact trim vs bleed discrepancy or insufficient gutter margin. |
| `kdp_royalty_estimator` | `trim`, `pages`, `paper`, `listPriceUsd` | US `amazon.com` print cost, minimum `60%` list price, `60%` net royalty, and `40%` Expanded Distribution net royalty. |

---

## Quick Usage

### 1. Zero-Config via `npx` (No npm Login / Clone Needed — Claude Desktop / Cursor / Windsurf)

Because `package.json` exposes `"bin": { "kdp-preflight-mcp": "./bin/kdp-preflight-mcp.mjs" }`, AI hosts can run it straight from GitHub:

```json
{
  "mcpServers": {
    "kdp-preflight": {
      "command": "npx",
      "args": ["-y", "github:xiaomo945/kdp-preflight-mcp"]
    }
  }
}
```

Or run from a local checkout:

```json
{
  "mcpServers": {
    "kdp-preflight": {
      "command": "node",
      "args": ["path/to/kdp-preflight-mcp/bin/kdp-preflight-mcp.mjs"]
    }
  }
}
```

### 2. CLI Mode (`--cli`)

```bash
npx -y github:xiaomo945/kdp-preflight-mcp --cli --trim 6x9 --pages 200 --paper cream --bleed --price 14.99
```

### 3. Run Unit & MCP Stdio Tests

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE).
