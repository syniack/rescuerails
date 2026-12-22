# RescueRails — Transparent Donation Rails on Stellar

**Stellar Hacks: Full Orbit entry (built during the hackathon, Dec 2026). Testnet only — test XLM has no monetary value.**

Rescue and food campaigns lose donors to one question: *did my money reach the cause?*
RescueRails makes the answer public by construction. Every donation is a Stellar
payment whose **memo is the campaign ID** (`RR:<campaign-id>`, brand matches use
`RR:<campaign-id>:MATCH`). The campaign page totals donations by reading payments
and memos straight from the **Horizon testnet API** — no platform database to trust,
no custody of funds by the platform, and any donor can verify their transaction on
Stellar Expert.

## What runs today

- **Campaign board** with goals and live progress bars computed from Horizon data.
- **In-browser demo wallet**: generates a fresh testnet keypair and funds it via
  Friendbot. The secret never leaves the tab and is never persisted.
- **Real testnet donations**: signed XLM payments with campaign memos, submitted to
  Horizon testnet via the Stellar JS SDK; optional ×2 brand-match payment.
- **Public ledger**: fetches the campaign account's payments + transaction memos
  from `https://horizon-testnet.stellar.org`, filters by campaign memo, and shows
  total raised, donor count, matched amount, and per-donation explorer links.
- **Campaign creation**: creates and Friendbot-funds a new testnet account for a
  campaign and derives its memo ID.
- **SEP-7 shareable donation links + QR** per campaign: `web+stellar:pay?…`
  pre-fills destination, amount and campaign memo in any Stellar wallet; the
  testnet network passphrase is pinned in the URI so a link can never become a
  mainnet payment. Amount is editable per card; link and QR update live, with a
  copy button.
- **Labelled simulated seed entries** so the board is not empty before the first
  real donation: seed amounts are shown separately from on-chain Horizon totals
  and every seed row is marked "SIMULATED seed entry (off-chain example, not a
  transaction)". They are never presented as on-chain proof.

## Run it (one command)

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser. No build step, no API keys, no env vars.
Dependencies: `@stellar/stellar-sdk@13.3.0` from CDN; `qrcodejs@1.0.0` (MIT)
is inlined in `index.html` so SEP-7 QR codes render even if a CDN is blocked.

Try the full loop: *Create + fund testnet wallet → Send testnet donation (tick
brand match) → Refresh ledger from Horizon*. Your donation appears in the ledger
with a verifiable transaction hash.

## Tests

```bash
node tests/logic.test.js
```

Covers memo encoding (incl. Stellar's 28-byte memo limit), memo parsing, ledger
summarisation (totals / matched / donor count, ignoring other campaigns),
progress calculation, SEP-7 URI construction (destination / amount / memo /
testnet passphrase), and seed-ledger labelling invariants.

## On-chain proof (testnet)

- Campaign demo account: `GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK`
  (Friendbot-funded during development; verify at
  https://stellar.expert/explorer/testnet/account/GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK)
- Judges can generate fresh transaction hashes in under a minute with the demo
  loop above; every donation/match returns its hash and explorer link in-page.

Proof transactions (run 2026-12-22 via `scripts/proof-testnet.js` — fresh
Friendbot-funded donor keypair generated in memory, secret never printed or
saved; the campaign account's secret is not needed to receive payments;
both verified successful on Horizon testnet):

| Payment | Amount | Memo | Transaction hash |
|---|---|---|---|
| Donation | 25 test XLM | `RR:milo-rescue` | [`08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f`](https://stellar.expert/explorer/testnet/tx/08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f) |
| Brand match | 25 test XLM | `RR:milo-rescue:MATCH` | [`aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4`](https://stellar.expert/explorer/testnet/tx/aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4) |

```bash
npm install @stellar/stellar-sdk@13.3.0   # one-time
node scripts/proof-testnet.js             # prints both hashes + explorer links
```

## Honest scope / what's mocked

- Testnet only; no mainnet, no real donations, no fiat on/off-ramp.
- The three seeded campaigns share one demo destination account and are
  distinguished by memo — which is exactly the accounting model being demonstrated.
  Created campaigns get their own accounts.
- Brand match is a second signed payment from the same demo wallet (simulating a
  sponsor), labelled `:MATCH` in the memo so matching is auditable separately.
- No KYC, receipts, refunds, or shelter verification yet — production would add
  verified campaign operators, stablecoin (e.g. USDC on Stellar) goals to remove
  XLM volatility, and milestone-based release.

## Why Stellar

Payments settle in seconds for fractions of a cent, memos give free structured
metadata for campaign accounting, Horizon gives a public read API with no key, and
Friendbot makes judge onboarding zero-friction. Micro-donations (RM5–RM30) that
card fees would eat are viable on these rails.

## Licence

MIT
