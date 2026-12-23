# KDP Preflight MCP Server (`kdp-preflight-mcp`)

[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp](https://glama.ai/mcp/servers/xiaomo945/kdp-preflight-mcp).

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-xiaomo945-kdp-preflight-mcp-4b4b1e60/badge.svg)](https://www.tensorblock.co/mcp/servers/github-xiaomo945-kdp-preflight-mcp-4b4b1e60)
[![M8ven Trust Index](https://img.shields.io/badge/M8ven_Trust_Index-Full_Trust_Grade_(3_Tools)-10b981?style=flat)](https://m8ven.ai/mcp/xiaomo945-kdp-preflight-mcp-kq9w4h)

Zero-dependency MIT **Model Context Protocol (MCP) Server** & CLI for AI coding agents, publishing assistants, and authors working with Amazon KDP paperbacks (`UseAITools` Track A Publishing Utility).

Give Claude Desktop, Cursor, Windsurf, or Antigravity deterministic Amazon KDP preflight math so AI assistants stop hallucinating spine widths, trim bleeds, and printing costs in 60 seconds:

- ⚡ **3-Second Free CLI Run & 30s Demo**: `npx -y github:xiaomo945/kdp-preflight-mcp --cli --trim 6x9 --pages 200 --paper cream --bleed --price 14.99` · [📺 30s KDP Preflight Walkthrough (`MP4`)](https://github.com/xiaomo945/kdp-preflight-mcp/releases/download/v1.0.0/B2B_Short_A01_KDP_Preflight_1080x1920_60fps.mp4)
- 📐 **Free Browser Cover & Spine Blueprint**: [kdp-spine-calc.pages.dev](https://kdp-spine-calc.pages.dev/) ([Python CLI & Web Repo](https://github.com/xiaomo945/kdp-spine-calculator))
- 🔌 **Hosted Apify Pay-Per-Event Micro-API (`$0.002/preflight`)**: [flyinghippo/kdp-geo-micro-api](https://apify.com/flyinghippo/kdp-geo-micro-api) ([Cloudflare Worker OpenAPI 3.1](https://kdp-geo-micro-api.f76560453.workers.dev/openapi.yaml))
- 🛠️ **Fix Rejected Interior PDFs Locally (Free 3-Page Preview -> `$7.99/mo` or `$29` One-Time Pro)**: [KDP Preflight & Bleed Auto-Fixer (`kdp.useaitools.net`)](https://kdp.useaitools.net/) · [Chrome Web Store](https://chromewebstore.google.com/detail/kdp-preflight-bleed-auto/mlffdogenooamahblpjmikmamajhdhdd)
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
