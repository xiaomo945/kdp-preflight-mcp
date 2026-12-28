import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  auditPdfBleedAndGutter,
  computeCoverWrapSpec,
  estimateUsPaperbackRoyalty,
  minInsideGutterIn,
} from '../src/kdpMath.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/kdp-preflight-mcp.mjs');

test('computeCoverWrapSpec calculates 6x9 200p cream wrap & 300-DPI px accurately', () => {
  const s = computeCoverWrapSpec({ trim: '6x9', pages: 200, paper: 'cream', interiorBleed: true });
  assert.equal(s.spine_in, 0.5);
  assert.equal(s.cover_wrap_in.width, 12.75);
  assert.equal(s.cover_wrap_in.height, 9.25);
  assert.equal(s.cover_wrap_px_300dpi.width, 3825);
  assert.equal(s.cover_wrap_px_300dpi.height, 2775);
  assert.equal(s.interior_page_in.width, 6.125);
  assert.equal(s.interior_page_in.height, 9.25);
  assert.equal(s.margins_min_in.inside_gutter, 0.5);
});

test('minInsideGutterIn handles official KDP page boundaries', () => {
  assert.equal(minInsideGutterIn(24), 0.375);
  assert.equal(minInsideGutterIn(150), 0.375);
  assert.equal(minInsideGutterIn(151), 0.5);
  assert.equal(minInsideGutterIn(301), 0.625);
  assert.equal(minInsideGutterIn(501), 0.75);
  assert.equal(minInsideGutterIn(701), 0.875);
  assert.throws(() => minInsideGutterIn(23));
});

test('auditPdfBleedAndGutter catches missing bleed and points to auto-fixer', () => {
  const fail = auditPdfBleedAndGutter({
    actualWidthIn: 6.0,
    actualHeightIn: 9.0,
    trim: '6x9',
    pages: 200,
    paper: 'cream',
    interiorBleed: true,
    insideMarginIn: 0.4,
  });
  assert.equal(fail.pass, false);
  assert.equal(fail.box_pass, false);
  assert.equal(fail.margin_pass, false);
  assert.equal(fail.issues.length, 2);
  assert.equal(fail.automated_fix_gui, 'https://kdp.useaitools.net/');

  const pass = auditPdfBleedAndGutter({
    actualWidthIn: 6.125,
    actualHeightIn: 9.25,
    trim: '6x9',
    pages: 200,
    paper: 'cream',
    interiorBleed: true,
    insideMarginIn: 0.5,
  });
  assert.equal(pass.pass, true);
});

test('estimateUsPaperbackRoyalty computes US printing cost & 60% royalty', () => {
  const r = estimateUsPaperbackRoyalty({ trim: '6x9', pages: 200, paper: 'white', listPriceUsd: 14.99 });
  assert.equal(r.print_cost_usd, 3.4);
  assert.equal(r.royalty_60pct_usd, 5.59);
  assert.equal(r.valid_for_60pct, true);
});

test('MCP stdio JSON-RPC server supports initialize, tools/list, and tools/call', async () => {
  const child = spawn(process.execPath, [BIN], { stdio: ['pipe', 'pipe', 'pipe'] });
  const responses = [];
  let buf = '';
  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const lines = buf.split('\n');
    buf = lines.pop();
    for (const line of lines) {
      if (line.trim()) responses.push(JSON.parse(line));
    }
  });

  const msgs = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'kdp_cover_wrap_spec', arguments: { trim: '8.5x11', pages: 120, paper: 'white', interiorBleed: true } } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'kdp_bleed_gutter_audit', arguments: { actualWidthIn: 6, actualHeightIn: 9, trim: '6x9', pages: 200, interiorBleed: true } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'kdp_royalty_estimator', arguments: { trim: '6x9', pages: 200, paper: 'cream', listPriceUsd: 12.99 } } },
  ];
  for (const m of msgs) child.stdin.write(JSON.stringify(m) + '\n');
  child.stdin.end();

  await new Promise((resolve, reject) => {
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('exit ' + code))));
    child.on('error', reject);
  });

  assert.equal(responses.length, 5);
  assert.equal(responses[0].result.serverInfo.name, 'kdp-preflight-mcp');
  assert.equal(responses[1].result.tools.length, 3);
  const wrapSpec = JSON.parse(responses[2].result.content[0].text);
  assert.equal(wrapSpec.cover_wrap_px_300dpi.width, 5256);
  const auditRes = JSON.parse(responses[3].result.content[0].text);
  assert.equal(auditRes.pass, false);
  const royaltyRes = JSON.parse(responses[4].result.content[0].text);
  assert.equal(royaltyRes.print_cost_usd, 3.4);
});

test('MCP validates incoming tool arguments without coercion and recovers on the next line', async () => {
  const { spawnSync } = await import('node:child_process');
  const cover = 'kdp_cover_wrap_spec';
  const audit = 'kdp_bleed_gutter_audit';
  const royalty = 'kdp_royalty_estimator';
  const cases = [
    [cover, {}, /pages/],
    [cover, { pages: '200' }, /integer/],
    [cover, { pages: 23 }, /24/],
    [cover, { pages: 829 }, /828/],
    [cover, { pages: 200.5 }, /integer/],
    [cover, { pages: 100, interiorBleed: 'false' }, /boolean/],
    [cover, { pages: 200, paper: 'constructor' }, /paper/],
    [cover, { pages: 200, trim: ' ' }, /trim/],
    [cover, null, /object/],
    [cover, [], /object/],
    [audit, { actualWidthIn: 6 }, /actualHeightIn/],
    [audit, { actualWidthIn: 6, actualHeightIn: 9, insideMarginIn: 'N/A' }, /number/],
    [royalty, { listPriceUsd: 10 }, /pages/],
    [royalty, { pages: 24, listPriceUsd: '10' }, /number/],
    [cover, { pages: 240, paper: 'cream', interiorBleed: false }, null],
    [audit, { actualWidthIn: 6, actualHeightIn: 9 }, null],
  ];
  const input = cases.map(([name, args], id) => JSON.stringify({
    jsonrpc: '2.0', id: id + 1, method: 'tools/call', params: { name, arguments: args },
  })).join('\n') + '\n';
  const proc = spawnSync(process.execPath, [BIN], { input, encoding: 'utf8', timeout: 10000 });
  assert.equal(proc.status, 0, proc.stderr);
  const replies = proc.stdout.trim().split('\n').map(line => JSON.parse(line));
  assert.equal(replies.length, cases.length);
  for (const [i, reply] of replies.entries()) {
    assert.equal(reply.id, i + 1);
    const expected = cases[i][2];
    assert.equal(reply.result.isError, Boolean(expected));
    if (expected) assert.match(reply.result.content[0].text, expected);
  }
  const spec = JSON.parse(replies.at(-2).result.content[0].text);
  assert.equal(spec.interior_bleed, false);
  assert.equal(spec.spine_in, 0.6);
  assert.deepEqual(spec.cover_wrap_px_300dpi, { width: 3855, height: 2775 });
  assert.equal(JSON.parse(replies.at(-1).result.content[0].text).pass, false);
});
