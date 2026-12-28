#!/usr/bin/env node
import readline from 'node:readline';
import {
  auditPdfBleedAndGutter,
  computeCoverWrapSpec,
  estimateUsPaperbackRoyalty,
} from '../src/kdpMath.mjs';

const SERVER_INFO = {
  name: 'kdp-preflight-mcp',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'kdp_cover_wrap_spec',
    description:
      'Compute official Amazon KDP paperback spine thickness, 0.125" full-wrap cover dimensions (inches, mm, and 300-DPI PNG pixels), interior bleed dimensions, and minimum inside gutter margin.',
    inputSchema: {
      type: 'object',
      properties: {
        trim: { type: 'string', description: 'Trim preset e.g. "6x9", "8.5x11", or custom "WxH" in inches', default: '6x9' },
        pages: { type: 'integer', description: 'Total interior page count (24-828)', minimum: 24, maximum: 828 },
        paper: {
          type: 'string',
          enum: ['white', 'cream', 'standard-color', 'premium-color'],
          description: 'Interior paper stock',
          default: 'white',
        },
        interiorBleed: { type: 'boolean', description: 'True if interior artwork bleeds to page edges', default: false },
      },
      required: ['pages'],
    },
  },
  {
    name: 'kdp_bleed_gutter_audit',
    description:
      'Audit an interior PDF page box width/height and inside gutter margin against Amazon KDP preflight rules to diagnose rejection reasons.',
    inputSchema: {
      type: 'object',
      properties: {
        actualWidthIn: { type: 'number', description: 'Actual PDF page width in inches' },
        actualHeightIn: { type: 'number', description: 'Actual PDF page height in inches' },
        trim: { type: 'string', default: '6x9' },
        pages: { type: 'integer', minimum: 24, maximum: 828, default: 200 },
        paper: { type: 'string', enum: ['white', 'cream', 'standard-color', 'premium-color'], default: 'white' },
        interiorBleed: { type: 'boolean', default: true },
        insideMarginIn: { type: 'number', description: 'Optional current inside gutter margin in inches' },
      },
      required: ['actualWidthIn', 'actualHeightIn'],
    },
  },
  {
    name: 'kdp_royalty_estimator',
    description:
      'Estimate Amazon.com (US) KDP paperback printing cost, minimum list price, 60% standard royalty, and 40% Expanded Distribution royalty per copy.',
    inputSchema: {
      type: 'object',
      properties: {
        trim: { type: 'string', default: '6x9' },
        pages: { type: 'integer', minimum: 24, maximum: 828 },
        paper: { type: 'string', enum: ['white', 'cream', 'standard-color', 'premium-color'], default: 'white' },
        listPriceUsd: { type: 'number', description: 'Target Amazon.com list price in USD', default: 14.99 },
      },
      required: ['pages'],
    },
  },
];

// Validate at the protocol boundary before the CLI-friendly defaults are applied.
function validateArguments(name, args) {
  const tool = TOOLS.find(t => t.name === name);
  if (!tool) throw new Error('Unknown tool: ' + name);
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Expected an arguments object.');
  }
  const { properties, required } = tool.inputSchema;
  for (const field of required) {
    if (!Object.hasOwn(args, field)) throw new Error('Missing required field: ' + field);
  }
  for (const [key, rule] of Object.entries(properties)) {
    if (!Object.hasOwn(args, key)) continue;
    const value = args[key];
    const valid = rule.type === 'integer' ? Number.isInteger(value)
      : rule.type === 'number' ? Number.isFinite(value) : typeof value === rule.type;
    if (!valid) throw new Error(key + ' must have type ' + rule.type + '.');
    if (rule.enum && !rule.enum.includes(value)) {
      throw new Error(key + ' must be one of: ' + rule.enum.join(', '));
    }
    if (value < rule.minimum || value > rule.maximum) {
      throw new Error(key + ' must be between ' + rule.minimum + ' and ' + rule.maximum + '.');
    }
    if (key === 'trim' && !value.trim()) throw new Error('Enter a trim size such as 6x9.');
  }
}

function handleToolCall(name, args = {}) {
  validateArguments(name, args);
  switch (name) {
    case 'kdp_cover_wrap_spec':
      return computeCoverWrapSpec(args);
    case 'kdp_bleed_gutter_audit':
      return auditPdfBleedAndGutter(args);
    case 'kdp_royalty_estimator':
      return estimateUsPaperbackRoyalty(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function runCli(argv) {
  const getArg = (flag, def = undefined) => {
    const idx = argv.indexOf(flag);
    return idx >= 0 && idx + 1 < argv.length ? argv[idx + 1] : def;
  };
  const spec = computeCoverWrapSpec({
    trim: getArg('--trim', '6x9'),
    pages: Number(getArg('--pages', '200')),
    paper: getArg('--paper', 'cream'),
    interiorBleed: argv.includes('--bleed'),
  });
  const listPrice = Number(getArg('--price', '14.99'));
  const royalty = estimateUsPaperbackRoyalty({
    trim: getArg('--trim', '6x9'),
    pages: Number(getArg('--pages', '200')),
    paper: getArg('--paper', 'cream'),
    listPriceUsd: listPrice,
  });
  console.log(JSON.stringify({ spec, royalty, full_pdf_autofixer: 'https://kdp.useaitools.net/' }, null, 2));
}

function sendJsonRpc(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handleMessage(req) {
  if (!req || req.jsonrpc !== '2.0') return;
  const { id, method, params } = req;

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return;
  }

  if (id === undefined) return;

  try {
    if (method === 'initialize') {
      return sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    }
    if (method === 'ping') {
      return sendJsonRpc({ jsonrpc: '2.0', id, result: {} });
    }
    if (method === 'tools/list') {
      return sendJsonRpc({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    }
    if (method === 'tools/call') {
      const resultObj = handleToolCall(params?.name, params?.arguments);
      return sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(resultObj, null, 2) }],
          isError: false,
        },
      });
    }
    return sendJsonRpc({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    if (method === 'tools/call') {
      return sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: String(err?.message || err) }],
          isError: true,
        },
      });
    }
    return sendJsonRpc({
      jsonrpc: '2.0',
      id,
      error: { code: -32602, message: String(err?.message || err) },
    });
  }
}

if (process.argv.includes('--cli')) {
  runCli(process.argv.slice(2));
} else {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      handleMessage(JSON.parse(trimmed));
    } catch {
      // Ignore malformed lines cleanly
    }
  });
}
