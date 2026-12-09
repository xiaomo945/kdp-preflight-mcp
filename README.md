# KDP Preflight MCP Server (`kdp-preflight-mcp`)

Zero-dependency MIT **Model Context Protocol (MCP) Server** & CLI for AI coding agents, publishing assistants, and authors working with Amazon KDP paperbacks.

Give Claude Desktop, Cursor, Windsurf, or Antigravity deterministic Amazon KDP preflight math so AI assistants stop hallucinating spine widths, trim bleeds, and printing costs.

- **Interactive Web Cover & Spine Blueprint**: [kdp-spine-calc.pages.dev](https://kdp-spine-calc.pages.dev/) ([MIT Web/Python CLI repo](https://github.com/xiaomo945/kdp-spine-calculator))
- **Automated Full-PDF Bleed & Gutter Repair GUI**: Rejected manuscript PDF? Fix `MediaBox/TrimBox/BleedBox` and odd/even alternating gutters locally in your browser via **[KDP Preflight & Bleed Auto-Fixer](https://kdp.useaitools.net/)** (free 3-page preview; Pro `$7.99/mo` or `$29` lifetime).
- **300-DPI PNG / Etsy Margin Extension**: **[PodProfit & Resize Guard on Chrome Web Store](https://chromewebstore.google.com/detail/eenoeaknlidiefhnhkejkbecoekdgooe)**
- **More Free Browser Tools & AI Compliance Utilities**: [UseAITools KDP Calculator](https://useaitools.me/tools/kdp-spine-bleed-calculator/) · [EU GPSR Label Generator](https://useaitools.me/tools/eu-gpsr-label-generator/) · [EU AI Act Article 50 Provenance Inspector](https://useaiimage.com/article-50-ai-provenance/) · [PromptPort Chat Exporter](https://useaitools.me/promptport/) · [GEO & Article 50 Micro-API](https://github.com/xiaomo945/kdp-geo-micro-api) · [WordPress `/llms.txt` Plugin](https://github.com/xiaomo945/useaitools-llms-txt-geo)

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
