# KDP Preflight MCP Server

Check paperback dimensions in your browser or pass measurements to a local command-line tool. The CLI and MCP server use numbers you supply. They do not open your PDF or certify that Amazon will accept it.

## Why does my 6 × 9 inch PDF fail a bleed check?

A 6 × 9 inch page matches the **trim size**. If the artwork should reach the cut edge and you selected bleed, the **exported page** needs extra space. The cover is a different file again.

[Try the free spine and bleed calculator](https://useaitools.me/tools/kdp-spine-bleed-calculator/?utm_source=github&utm_medium=readme&utm_campaign=kdp_preflight_example) with 200 pages, black ink on cream paper, 6 × 9 inch trim and interior bleed enabled. No manuscript is needed.

| What to check | Expected result for this example |
| --- | --- |
| Interior page at 6 × 9 inches | Fails the full-bleed size check. If no artwork reaches the edge, check whether you meant to select no bleed. |
| Interior page at 6.125 × 9.25 inches | Passes the size check. The extra 0.125 inch goes on the outside edge, plus 0.125 inch each at the top and bottom. |
| Inside margin | At least 0.5 inch for this page count. Measure the actual content separately. |
| Spine | 200 × 0.0025 inch = 0.5 inch. Recalculate after any pagination change. |
| Full cover including spine and bleed | 12.75 × 9.25 inches, or 3825 × 2775 pixels at 300 DPI. |

**Before fixing a file**, check whether the artwork really extends past trim. Changing the page box cannot create missing artwork. See Amazon’s [paperback interior guide](https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6) and [cover specifications](https://kdp.amazon.com/en_US/help/topic/G201953020).

[Check a copy of your interior PDF in the browser](https://kdp.useaitools.net/). The separate browser app offers free preflight and export of the first three corrected pages. Inspect the result before choosing a paid full export. No paid plan is needed for the code in this repository.

### Reproduce both checks locally

From the repository root with Node.js installed, run the following in a POSIX shell. Both cases use the same stated inside margin.

```bash
node --input-type=module <<'JS'
import { auditPdfBleedAndGutter } from './src/kdpMath.mjs';
const book = { trim: '6x9', pages: 200, paper: 'cream', interiorBleed: true, insideMarginIn: 0.5 };
for (const [actualWidthIn, actualHeightIn] of [[6, 9], [6.125, 9.25]]) {
  const result = auditPdfBleedAndGutter({ ...book, actualWidthIn, actualHeightIn });
  console.log(actualWidthIn, actualHeightIn, result.box_pass, result.margin_pass);
}
JS
```

Expected output (width, height, size check, margin check)

```text
6 9 false true
6.125 9.25 true true
```

## Installation and companion tools

The MIT-licensed MCP server and CLI have no runtime package dependencies. The hosted services below have separate terms.

- ⚡ **CLI example and walkthrough**: `npx -y github:xiaomo945/kdp-preflight-mcp --cli --trim 6x9 --pages 200 --paper cream --bleed --price 14.99` · [📺 30s KDP Preflight Walkthrough (`MP4`)](https://github.com/xiaomo945/kdp-preflight-mcp/releases/download/v1.0.0/B2B_Short_A01_KDP_Preflight_1080x1920_60fps.mp4)
- 📐 **Free Browser Cover & Spine Blueprint**: [kdp-spine-calc.pages.dev](https://kdp-spine-calc.pages.dev/) ([Python CLI & Web Repo](https://github.com/xiaomo945/kdp-spine-calculator))
- 🔌 **Hosted Apify API (check current event pricing before running)**: [flyinghippo/kdp-geo-micro-api](https://apify.com/flyinghippo/kdp-geo-micro-api) ([Cloudflare Worker OpenAPI 3.1](https://kdp-geo-micro-api.f76560453.workers.dev/openapi.yaml))
- 🛠️ **Browser PDF tool (first 3 corrected pages free, optional paid export)**: [KDP Preflight & Bleed Auto-Fixer (`kdp.useaitools.net`)](https://kdp.useaitools.net/) · [Chrome Web Store](https://chromewebstore.google.com/detail/kdp-preflight-bleed-auto/mlffdogenooamahblpjmikmamajhdhdd)
- 📊 **B2B Publishing Calculators & Charts (`useaitools.me`)**: [KDP Spine & Bleed Calculator](https://useaitools.me/tools/kdp-spine-bleed-calculator/) · [KDP Royalty & ACOS Calculator](https://useaitools.me/tools/kdp-royalty-ads-acos-calculator/) · [2026 Spine & Bleed Reference Chart](https://useaitools.me/guides/amazon-kdp-spine-width-bleed-reference-chart-2026/) · [`/llms.txt`](https://useaitools.me/llms.txt)

---

## Exposed MCP Tools (`stdio` JSON-RPC 2.0)

| Tool | Inputs | Deterministic Output |
|---|---|---|
| `kdp_cover_wrap_spec` | `trim`, `pages` (24–828), `paper`, `interiorBleed` | Spine width (`in`/`mm`), `0.125"` cover bleed wrap (`in` & `300 DPI px`), required interior PDF dimensions, barcode safe zone, and minimum inside gutter. |
| `kdp_bleed_gutter_audit` | `actualWidthIn`, `actualHeightIn`, `trim`, `pages`, `interiorBleed`, `insideMarginIn` | Preflight `PASS`/`FAIL` verdict pinpointing exact trim vs bleed discrepancy or insufficient gutter margin. |
| `kdp_royalty_estimator` | `trim`, `pages`, `paper`, `listPriceUsd` | US `amazon.com` print cost, minimum `60%` list price, `60%` net royalty, and `40%` Expanded Distribution net royalty. |

---

## Quick Usage

### 1. Zero-Config via `npx` (Claude Desktop / Cursor / Windsurf)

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

## Project listings

[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp).

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-xiaomo945-kdp-preflight-mcp-4b4b1e60/badge.svg)](https://www.tensorblock.co/mcp/servers/github-xiaomo945-kdp-preflight-mcp-4b4b1e60)
[![M8ven Trust Index](https://img.shields.io/badge/M8ven_Trust_Index-Full_Trust_Grade_(3_Tools)-10b981?style=flat)](https://m8ven.ai/mcp/xiaomo945-kdp-preflight-mcp-kq9w4h)
