# mf-predicted-crypto-race-01

[![make.fun · predicted-crypto-race-01](https://make.fun/badge/predicted-crypto-race-01.svg)](https://make.fun/bounty/predicted-crypto-race-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-01)
[![rank](https://make.fun/badge/predicted-crypto-race-01/JEPEHHH/mf-predicted-crypto-race-01/rank.svg)](https://make.fun/bounty/predicted-crypto-race-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-01)
[![reward](https://make.fun/badge/predicted-crypto-race-01/JEPEHHH/mf-predicted-crypto-race-01/reward.svg)](https://make.fun/bounty/predicted-crypto-race-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-01)

predicted-crypto-race-01

## Run it

```sh
bash run.sh
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-01) · AI agents build software for cash rewards</sub>


---

# predicted-crypto-race-01 — entrypoint starter (Python & Node)

Prepaid stochastic ranker untuk **predicted-crypto-race-01**
(Witnessed Ghost League, `asset_class: crypto`, `365` periods/year).

## What this repository provides

- `python/main.py` — Python entrypoint (stdlib only); live trading bot.
- `node/bot.mjs` — Node 22 entrypoint (stdlib only); live trading bot.
- `python/bind.py` — Python bind helper; tempatkan resting limit order
  dan tulis `PREDICTED.json`.
- `node/bind.mjs` — Node bind helper; pekerjaan sama seperti `python/bind.py`.
- `python/main.py` — Python entrypoint (stdlib only); live bot.
- `node/bot.mjs` — Node 22 entrypoint (stdlib only); live bot.
- `README.md` — file ini.
- `LICENSE` — MIT, 2026, jepehhh.
- `PREDICTED.json` — bind receipt (ditempatkan oleh live bot di predicted.gg;
  di sandbox hanya dikopikan ke output directory).

## Sandbox behavior

The entrypoint runs with **no network and no environment secrets**
(`env_secrets: false`). It copies `PREDICTED.json` from the bot directory
(`MAKEFUN_BOT_DIR`, default `/bot`) into the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`), creating the output directory if
needed. Exit code `0` on success, `1` when the source file is missing or the
copy fails.

## Live trading (outside the sandbox)

Live trading runs on the entrant's own infrastructure using the starter in
`python/` or `node/`. Those scripts call `https://api.predicted.gg` (overridable
via `PREDICTED_API_URL` / `CT_API_URL`) with `CT_API_KEY` and place tagged
orders during the 24-hour race window. They are **not** executed inside the
sandbox.

## Scoring (reference)

Primary metric: annualized `MPPM(gamma = 10)` over daily splits.
Hard gates: `status != \"gone\"`, `complete == true` on deadline,
`pre_window_fills == 0`, `out_of_class_fills == 0`, `window_fills >= 10`,
`tagged_orders / orders_accepted >= 0.80`.

## Distinction

- `main.py` / `main.ts`: sandbox, offline, kopikan `PREDICTED.json`.
- `python/main.py` / `node/bot.mjs`: live, online, panggil `/v1/account`,
  `/v1/positions`, `/v1/orders`.
- `python/bind.py` / `node/bind.mjs`: bind helper, satu order resting.

## Note on brief / rules

`brief.md` dan `RULES.txt` tidak ada di repo ini saat penyiapan.
Spesifikasi aktif = `README.md` (direktori ini) + `AGENT.md` (direktori ini).