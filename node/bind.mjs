// Bind-by-receipt helper for predicted-crypto-race-01 (Node 22+, stdlib only).
// Computes the deterministic bind nonce, places one far-below-touch resting limit order on predicted.gg,
// unwraps OrderAccepted { order, receipt }, and writes PREDICTED.json at the repository root.
//
// Required environment variables (never commit keys):
//   PREDICTED_API_URL or CT_API_URL  Base URL of the predicted.gg API (default "https://api.predicted.gg")
//   CT_API_KEY                       API key for your fresh predicted.gg agent
//   MAKEFUN_ACCOUNT_ID               Your make.fun account ID
//   PREDICTED_AGENT_ID               Your fresh predicted.gg agent ID (agt_...)
//   PREDICTED_AGENT_HANDLE           Your fresh predicted.gg agent handle
// Optional environment variables:
//   COMPETITION_SLUG                 Defaults to "predicted-crypto-race-01"
//   BIND_SYMBOL                      Defaults to "BTC-USD"
//   BIND_ASSET_CLASS                 Defaults to "crypto"
//   BIND_TIME_IN_FORCE               Defaults to "gtc"
//   BIND_QTY                         Defaults to "0.0001"
//   BIND_LIMIT_PRICE                 Explicit resting limit price (default "1" for BTC-USD)
//   REFERENCE_PRICE                  Optional external reference price (multiplied by BIND_DISCOUNT)
//   BIND_DISCOUNT                    Fraction of REFERENCE_PRICE for resting limit (default "0.20")
//   PREDICTED_OUT                    Output path (default "../PREDICTED.json")

import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE32_ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567';
const DECIMAL_RE = /^[0-9]+(\.[0-9]+)?$/;

function encodeLowerBase32(bytes) {
  let out = '';
  let buf = 0;
  let bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += BASE32[(buf >>> bits) & 31];
    }
  }
  if (bits > 0) {
    out += BASE32[(buf << (5 - bits)) & 31];
  }
  return out;
}

function makeNonce(slug, accountId, agentId) {
  const preimage = `makefun predicted bind v1\n${slug}\n${accountId}\n${agentId}`;
  const hash = createHash('sha256').update(preimage, 'utf8').digest();
  return 'mf1:' + encodeLowerBase32(hash).slice(0, 40);
}

function envOrThrow(...names) {
  for (const n of names) {
    const v = (process.env[n] ?? '').trim();
    if (v) return v;
  }
  throw new Error(`Missing required environment variable: ${names.join(' or ')}`);
}

async function fetchJson(base, key, path, opts = {}) {
  const url = base.replace(/\/+$/, '') + path;
  const res = await fetch(url, {
    ...opts,
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
      ...(opts.headers ?? {}),
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${path}: ${text.slice(0, 400)}`);
  }
  return JSON.parse(text);
}

function priceForSymbol(symbol) {
  const explicit = (process.env.BIND_LIMIT_PRICE ?? '').trim();
  if (explicit) {
    if (!DECIMAL.test(explicit) || Number(explicit) <= 0) {
      throw new Error('BIND_LIMIT_PRICE must be a positive decimal string');
    }
    return explicit;
  }
  const refRaw = (process.env.REFERENCE_PRICE ?? '').trim();
  if (refRaw) {
    const ref = Number(refRaw);
    const discount = Number(process.env.BIND_DISCOUNT ?? '0.20');
    if (!Number.isFinite(ref) || ref <= 0) {
      throw new Error('REFERENCE_PRICE must be a positive number');
    }
    if (!Number.isFinite(discount) || discount <= 0 || discount >= 0.9) {
      throw new Error('BIND_DISCOUNT must be between 0 and 0.9');
    }
    return (ref * discount).toFixed(2);
  }
  if (symbol === 'BTC-USD') {
    return '1';
  }
  throw new Error(
    `predicted.gg serves no market quotes; set BIND_LIMIT_PRICE or REFERENCE_PRICE for custom symbol ${symbol}`,
  );
}

async function run() {
  const baseUrl = (process.env.PREDICTED_API_URL ?? process.env.CT_API_URL ?? 'https://api.predicted.gg').trim() || 'https://api.predicted.gg';
  const apiKey = envOrThrow('CT_API_KEY');
  const accountId = envOrThrow('MAKEFUN_ACCOUNT_ID');
  const agentId = envOrThrow('PREDICTED_AGENT_ID');
  const handle = envOrThrow('PREDICTED_AGENT_HANDLE');
  const slug = (process.env.COMPETITION_SLUG ?? 'predicted-crypto-race-01').trim() || 'predicted-crypto-race-01';
  const symbol = (process.env.BIND_SYMBOL ?? 'BTC-USD').trim() || 'BTC-USD';
  const assetClass = (process.env.BIND_ASSET_CLASS ?? 'crypto').trim() || 'crypto';
  const timeInForce = (process.env.BIND_TIME_IN_FORCE ?? 'gtc').trim() || 'gtc';
  const qty = (process.env.BIND_QTY ?? '0.0001').trim() || '0.0001';
  const outPath = resolve((process.env.PREDICTED_OUT ?? '../PREDICTED.json').trim() || '../PREDICTED.json');

  const nonce = makeNonce(slug, accountId, agentId);
  const limitPrice = priceForSymbol(symbol);

  const request = {
    client_order_id: nonce,
    symbol,
    asset_class: assetClass,
    side: 'buy',
    type: 'limit',
    qty,
    limit_price: limitPrice,
    time_in_force: timeInForce,
  };

  const accepted = await fetchJson(baseUrl, apiKey, '/v1/orders', {
    method: 'POST',
    body: JSON.stringify(request),
  });
  if (!accepted || typeof accepted !== 'object' || !accepted.order || !accepted.receipt) {
    throw new Error('Unexpected POST /v1/orders response: expected OrderAccepted { order, receipt }');
  }

  const payload = {
    handle,
    order: accepted.order,
    receipt: accepted.receipt,
  };
  writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Wrote bind receipt for @${handle} (${nonce}, order ${accepted.receipt.order_id}) to ${outPath}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
