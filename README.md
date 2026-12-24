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
node tests/run-all.js
```

Four test files, no install needed: memo encoding (28-byte limit) + parsing,
ledger summarisation, SEP-7 URI construction **and parse round-trip** (the QR
payload), per-asset totals that never mix XLM/USDC or same-code-other-issuer
assets, muxed-address encode/decode against Stellar SDK test vectors,
Horizon pagination (next-link following, dedupe, cap + truncation flag, error
propagation), claimable-balance escrow predicates/state, Urdu i18n key parity,
receipt/poster text, seed-labelling and claim-consistency invariants.
GitHub Actions CI (`.github/workflows/ci.yml`) runs the same suite plus a
Stellar secret-seed scan on every push/PR.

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
| Wallet donation via SEP-7 QR (Lobstr mobile, 2026-12-23) | 25 test XLM | `RR:milo-rescue` | [`187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89`](https://stellar.expert/explorer/testnet/tx/187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89) |
| E2E video wallet donation via SEP-7 QR (Lobstr mobile, 2026-12-23) | 25 test XLM | `RR:milo-rescue` | [`8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9`](https://stellar.expert/explorer/testnet/tx/8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9) |

Milo campaign on-chain total after these four payments: **100 / 500 test XLM
(20%)**, 4 donations, 2 donors, 25 matched — read live from Horizon by the demo
page itself, not hard-coded. The fourth payment is the one shown end-to-end in
the [76-second demo video](https://youtu.be/0aEdGjneSKI) (desktop QR → Lobstr scan → Payment sent →
ledger 75 → 100; public on YouTube).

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
- No KYC or shelter verification yet, and no real users/partner — production
  would add verified campaign operators and milestone-based release. Donor
  receipt/share cards exist in-page (copyable text with the explorer tx link);
  they are not tax receipts.

## Why Stellar

Payments settle in seconds for fractions of a cent, memos give free structured
metadata for campaign accounting, Horizon gives a public read API with no key, and
Friendbot makes judge onboarding zero-friction. Micro-donations (RM5–RM30) that
card fees would eat are viable on these rails.

## Licence

MIT

## Gap fixes landed locally 2026-12-23 night (in publish package, pending push)

Implemented after competitor review and packaged 2026-12-24 for GitHub push;
live demo/repo still show the previous build until that push lands. Nothing
below is claimed live yet. Demo video is public: https://youtu.be/0aEdGjneSKI . Screenshots in
`screenshots/` retaken 2026-12-24 showing Milo 100.00/500 (20%) — captured
from the local build in headless Chromium; the VM browser cannot reach
Horizon directly, so the capture harness fed the page real Horizon
payments/transactions JSON fetched via curl seconds before capture (shipped
`index.html` unchanged; totals computed by the page's own ledger code).

- **Claimable-balance match escrow (SEP-23)** — `scripts/claimable-escrow-proof.js`
  locks a sponsor match as a claimable balance: campaign claims before expiry
  (`predicateBeforeAbsoluteTime`), sponsor refund account reclaims after expiry
  (`not(beforeAbsoluteTime)`). **Both paths proven on testnet 2026-12-23** with
  fresh in-memory keypairs (secrets never printed/saved):
  - Escrow A 25 test XLM: create [`a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13`](https://stellar.expert/explorer/testnet/tx/a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13),
    campaign claim [`7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84`](https://stellar.expert/explorer/testnet/tx/7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84)
  - Escrow B 5 test XLM: create [`aa1bd4256aed4926a6257bb515af79f9fdb8bc05b76407ef1a2910f14f4d49ed`](https://stellar.expert/explorer/testnet/tx/aa1bd4256aed4926a6257bb515af79f9fdb8bc05b76407ef1a2910f14f4d49ed),
    refund reclaim after expiry [`3f4ded59ce48ead0b9875da903a71418d6bdc123681ee10492e4ca45c08ee416`](https://stellar.expert/explorer/testnet/tx/3f4ded59ce48ead0b9875da903a71418d6bdc123681ee10492e4ca45c08ee416)
  - Public accounts: sponsor `GCDJEV2AUNHGDX5OFAF5YZPEZGCAYW4GUQRSLHSZYPCXV7AZLRKYD2XT`,
    campaign `GCD6OQDKB5SWLCL3MM4F6GULMXROXRZ77NP3PRNOZX4APQARLY4BIY2O`,
    refund `GBWDDU2UEHMELMX34AP6VOUKLT3BKDH3FAFYVYJN3IMAULV464HWTSJR`.
    Escrow is proven as a mechanism + script + in-page explainer; it is not yet
    wired into the donation form, and escrow amounts are not counted in the
    Milo 100/500 total.
- **USDC testnet option** — asset selector on cards + donation form; SEP-7 URIs
  carry `asset_code=USDC&asset_issuer=GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`
  (Circle/Centre testnet issuer, verified on Horizon 2026-12-23: issuer
  `home_domain` is `centre.io`). Per-asset ledger totals never mix assets.
  Receiving needs a destination trustline: proven on a fresh account
  (`scripts/usdc-trustline-proof.js`, account
  `GBPYEBQRVIRPSSJGJ2SE5LR3GPVLB6RJP5F2BONKV4HADCZ3UI5QM2EL`, trustline tx
  [`a3a3144554f66cca2471f65d5924168c7d9983fba7188afe612b20aec65ee52e`](https://stellar.expert/explorer/testnet/tx/a3a3144554f66cca2471f65d5924168c7d9983fba7188afe612b20aec65ee52e),
  Horizon-verified balance 0). **Honest limit:** the seeded campaign account has
  no USDC trustline yet and no USDC payment has been made (needs a sender
  holding testnet USDC); the UI pre-checks the trustline and refuses with a
  clear message instead of submitting a doomed payment.
- **Muxed account per campaign (SEP-27)** — pure-JS M-address encode/decode in
  `index.html` (no SDK dependency), verified against Stellar SDK test vectors.
  Milo (id 1): `MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAAFXQI`;
  Lahore food id 2, senior dogs id 3. Memo accounting remains as fallback for
  wallets without muxed support; donations still settle to the base account.
- **Code quality** — Horizon pagination past 100 records (follows `_links.next`,
  dedupes, 10-page cap with visible truncation note), loading/empty/error+retry
  ledger states, split tests + CI + secret scan (above). QR payload is covered
  by SEP-7 URI round-trip tests; machine QR-image decode was not run locally
  (no decoder available) — the stronger evidence is two real Lobstr QR scans
  landing on-chain (proof table above).
- **Market proof (no fake traction)** — printable SEP-7 QR poster per campaign
  (Print poster button, print stylesheet), donor receipt/share card after
  donating and per ledger entry (copyable, explorer link), English/Urdu UI
  toggle for key strings. No users, partners, or LOIs are claimed.
