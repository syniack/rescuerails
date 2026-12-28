# RescueRails — Transparent Donation Rails on Stellar

**Stellar Hacks: Full Orbit entry (built during the hackathon, Dec 2026). Testnet only — test XLM has no monetary value.**

**For the pets nobody sees.** In underserved communities, stray pets often have
no food, no shelter and no veterinary care — sometimes no shelter or clinic at
all, and no one thinking about them. RescueRails is built specially for animal
shelters and rescue groups in those places: transparent donation rails so a
small local group can receive support from anywhere, share a QR poster, and
prove every donation on the public Stellar ledger. RescueRails does not provide
medical care itself; donations fund food, shelter and veterinary care by local
groups.

Rescue campaigns also lose donors to one question: *did my money reach the cause?*
RescueRails makes the answer public by construction. Every donation is a Stellar
payment whose **memo is the campaign ID** (`RR:<campaign-id>`, brand matches use
`RR:<campaign-id>:MATCH`). The campaign page totals donations by reading payments
and memos straight from the **Horizon testnet API** — no platform database to trust,
no custody of funds by the platform, and any donor can verify their transaction on
Horizon.

## Pilot story and judge path

**For the pets nobody sees.** Our pilot rescuer cares for about **500 street
cats**, plus **200+ cats at home and office**, spending about **$1,500 a month
from his own pocket**. Good vets are expensive and far; there is no rescue
center nearby. Local people rarely use crypto wallets, so RescueRails connects
**international donors and diaspora to local rescuers**, with every donation
auditable on Stellar and cash-out through anchors on the roadmap, clearly
labelled. His story is shared anonymously with permission; he does not
appear publicly, so there is no interview video — his privacy is respected. No traction or partnership is claimed beyond
this pilot story.

**Try it in 60 seconds:** open the live demo, create + fund the Friendbot demo
wallet, donate to Milo, open the Horizon transaction proof,
then refresh the public ledger. Escrow (CAP-23) is wired in the donate form;
USDC is experimental and labelled as such.

**Why native primitives, not Soroban:** payments + memos, SEP-7 QR, CAP-27
muxed accounts and CAP-23 claimable balances are cheaper, simpler and easier
to audit for small rescue groups, with no contract deployment/upgrade risk and
no custody. Soroban milestone release is roadmap after shelter verification.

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

Six test files, no install needed: memo encoding (28-byte limit) + parsing,
ledger summarisation, SEP-7 URI construction **and parse round-trip** (the QR
payload), per-asset totals that never mix XLM/USDC or same-code-other-issuer
assets, muxed-address encode/decode against Stellar SDK test vectors,
Horizon pagination (next-link following, dedupe, cap + truncation flag, error
propagation), claimable-balance escrow predicates/state, international i18n key parity (24 languages),
receipt/poster text, seed-labelling and claim-consistency invariants, and the
read-only proof verifier below.
GitHub Actions CI (`.github/workflows/ci.yml`) runs the same suite plus a
Stellar secret-seed scan on every push/PR.

## On-chain proof (testnet)

- Campaign demo account: `GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK`
  (Friendbot-funded during development; verify at
  https://horizon-testnet.stellar.org/accounts/GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK)
- Judges can generate fresh transaction hashes in under a minute with the demo
  loop above; every donation/match returns its hash and explorer link in-page.

Proof transactions (run 2026-12-22 via `scripts/proof-testnet.js` — fresh
Friendbot-funded donor keypair generated in memory, secret never printed or
saved; the campaign account's secret is not needed to receive payments;
both verified successful on Horizon testnet):

| Payment | Amount | Memo | Transaction hash |
|---|---|---|---|
| Donation | 25 test XLM | `RR:milo-rescue` | [`08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f`](https://horizon-testnet.stellar.org/transactions/08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f) |
| Brand match | 25 test XLM | `RR:milo-rescue:MATCH` | [`aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4`](https://horizon-testnet.stellar.org/transactions/aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4) |
| Wallet donation via SEP-7 QR (Lobstr mobile, 2026-12-23) | 25 test XLM | `RR:milo-rescue` | [`187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89`](https://horizon-testnet.stellar.org/transactions/187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89) |
| E2E video wallet donation via SEP-7 QR (Lobstr mobile, 2026-12-23) | 25 test XLM | `RR:milo-rescue` | [`8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9`](https://horizon-testnet.stellar.org/transactions/8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9) |
| Wallet-validation donation (2026-12-26, see incident note below) | 1 test XLM | `RR:milo-rescue` | [`40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f`](https://horizon-testnet.stellar.org/transactions/40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f) |

Milo campaign on-chain total after these five payments: **101 / 500 test XLM
(20.2%)**, 5 donations, 3 donors, 25 matched (Horizon-verified 2026-12-26;
latest tx `40136bb0…`) — read live from Horizon by the demo page itself
(hero, stat chip and progress are live-bound, loading state before load),
not hard-coded. The fourth payment is the one shown end-to-end in the
[76-second demo video](https://youtu.be/0aEdGjneSKI) (desktop QR → Lobstr scan → Payment sent →
ledger 75 → 100 at filming time on 2026-12-23; public on YouTube). The video
predates the fifth (1 test XLM) payment, so it honestly shows 75 → 100.

Verify all five proof transactions yourself (read-only, no keys, no signing;
checks successful + memo + amount/asset/destination on Horizon, total 101):

```bash
node scripts/verify-proof.js
```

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

## Match escrow, USDC (experimental), muxed accounts, posters

Demo video is public: https://youtu.be/0aEdGjneSKI . Screenshots in
`screenshots/campaigns-sep7.png` and `screenshots/mobile-sep7.png` were
retaken 2026-12-26 and show Milo 101/500 test XLM, 5 donations, 3 donors,
captured in headless Chromium with
real Horizon JSON fetched seconds before capture (the capture VM cannot reach
Horizon directly; shipped `index.html` unchanged, totals computed by the
page's own ledger code).

- **Claimable-balance match escrow (CAP-23)** — `scripts/claimable-escrow-proof.js`
  locks a sponsor match as a claimable balance: campaign claims before expiry
  (`predicateBeforeAbsoluteTime`), sponsor refund account reclaims after expiry
  (`not(beforeAbsoluteTime)`). **Both paths proven on testnet 2026-12-23** with
  fresh in-memory keypairs (secrets never printed/saved):
  - Escrow A 25 test XLM: create [`a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13`](https://horizon-testnet.stellar.org/transactions/a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13),
    campaign claim [`7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84`](https://horizon-testnet.stellar.org/transactions/7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84)
  - Escrow B 5 test XLM: create [`aa1bd4256aed4926a6257bb515af79f9fdb8bc05b76407ef1a2910f14f4d49ed`](https://horizon-testnet.stellar.org/transactions/aa1bd4256aed4926a6257bb515af79f9fdb8bc05b76407ef1a2910f14f4d49ed),
    refund reclaim after expiry [`3f4ded59ce48ead0b9875da903a71418d6bdc123681ee10492e4ca45c08ee416`](https://horizon-testnet.stellar.org/transactions/3f4ded59ce48ead0b9875da903a71418d6bdc123681ee10492e4ca45c08ee416)
  - Public accounts: sponsor `GCDJEV2AUNHGDX5OFAF5YZPEZGCAYW4GUQRSLHSZYPCXV7AZLRKYD2XT`,
    campaign `GCD6OQDKB5SWLCL3MM4F6GULMXROXRZ77NP3PRNOZX4APQARLY4BIY2O`,
    refund `GBWDDU2UEHMELMX34AP6VOUKLT3BKDH3FAFYVYJN3IMAULV464HWTSJR`.
    Escrow is also wired into the page: tick "Lock the match in
    claimable-balance escrow" (or use the escrow section) and the demo wallet
    creates a CAP-23 claimable balance for the selected campaign with a chosen
    expiry; pending escrow is read live from Horizon `/claimable_balances`
    and shown separately, never counted in raised totals until claimed.
    Claiming in-tab works for campaigns created in the same tab (keypair in
    tab memory only, never persisted); seeded demo campaigns must be claimed
    by their operator. After expiry the sponsor wallet can reclaim in-tab.
- **USDC testnet option (experimental)** — asset selector on cards + donation form; SEP-7 URIs
  carry `asset_code=USDC&asset_issuer=GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`
  (Circle/Centre testnet issuer, verified on Horizon 2026-12-23: issuer
  `home_domain` is `centre.io`). Per-asset ledger totals never mix assets.
  Receiving needs a destination trustline: proven on a fresh account
  (`scripts/usdc-trustline-proof.js`, account
  `GBPYEBQRVIRPSSJGJ2SE5LR3GPVLB6RJP5F2BONKV4HADCZ3UI5QM2EL`, trustline tx
  [`a3a3144554f66cca2471f65d5924168c7d9983fba7188afe612b20aec65ee52e`](https://horizon-testnet.stellar.org/transactions/a3a3144554f66cca2471f65d5924168c7d9983fba7188afe612b20aec65ee52e),
  Horizon-verified balance 0). A full USDC payment is now proven too
  (`scripts/usdc-payment-proof.js`, 2026-12-24): Circle's faucet is
  web/captcha-only, so the script buys 1 testnet USDC on the testnet DEX via
  path payment (tx
  [`1909fda2f55879df0f15bdeb3d934bf89fac793f767e57cc175e263b5c1a2045`](https://horizon-testnet.stellar.org/transactions/1909fda2f55879df0f15bdeb3d934bf89fac793f767e57cc175e263b5c1a2045))
  and pays it to a fresh campaign account with memo `RR:milo-rescue` (tx
  [`937802138a5c63f7b05951af42b2c421c2c35184d1902247b8bf811cf125c8c1`](https://horizon-testnet.stellar.org/transactions/937802138a5c63f7b05951af42b2c421c2c35184d1902247b8bf811cf125c8c1),
  Horizon-verified balance 1.0000000 USDC). **Honest limit:** the seeded demo
  campaign account still has no USDC trustline, so USDC stays labelled
  experimental in the UI, which pre-checks the trustline and refuses with a
  clear message instead of submitting a doomed payment.
- **Muxed account per campaign (CAP-27; M-address encoding per SEP-23)** — pure-JS M-address encode/decode in
  `index.html` (no SDK dependency), verified against Stellar SDK test vectors.
  Milo (id 1): `MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAAFXQI`;
  surplus-food id 2, senior dogs id 3. Memo accounting remains as fallback for
  wallets without muxed support; donations still settle to the base account.
- **Code quality** — ledger reads one paginated Horizon fetch
  (`payments?join=transactions`, memo embedded), counts inflow only
  (`to`/`to_muxed` must match the campaign), money math in stroops with
  BigInt, HTML-escaped titles/memos, campaign slugs capped at 19 chars so
  `:MATCH` always fits the 28-byte memo, pagination past 100 records
  (dedupes, 10-page cap with visible truncation note), loading/empty/
  error+retry ledger states, split tests + CI + secret scan (above). QR payload is covered
  by SEP-7 URI round-trip tests; machine QR-image decode was not run locally
  (no decoder available) — the stronger evidence is two real Lobstr QR scans
  landing on-chain (proof table above).
- **Market proof (no fake traction)** — printable SEP-7 QR poster per campaign
  (Print poster button, print stylesheet), donor receipt/share card after
  donating and per ledger entry (copyable, explorer link), international
  language dropdown (24 languages, English default, choice persisted in
  localStorage, RTL layout for Arabic/Persian/Hebrew) for key UI strings. No users, partners, or LOIs are claimed.

## QA fixes 2026-12-25 (local, not yet published)

- Milo hero above the fold: on-chain line (101/500, 5 donations, 3 donors, 25 matched included in 101; live-bound
  to Horizon since 2026-12-26, see incident note), primary "Donate to Milo"
  CTA and on-chain proof link before the mission/pilot text.
- **Proof-account disclosure:** escrow and USDC proof transactions used
  separate demo accounts, not Milo's account
  `GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK`. They prove the
  mechanism only and are not counted in Milo's live total (101/500 as of
  2026-12-26). Milo donations are the five payments in the proof table above.
- **Memo encoding:** memo is plain text `RR:milo-rescue` (Horizon
  `memo_type: text`, verified 2026-12-25). Some explorers display it
  base64-encoded as `UlI6bWlsby1yZXNjdWU=`; that decodes to the same plain
  text. SEP-7 links carry `memo=RR%3Amilo-rescue&memo_type=MEMO_TEXT`.
- Amount validation: amounts must be > 0 and at most 1,000 (demo cap) in
  SEP-7 cards, donate form and escrow; invalid amounts show a visible error
  in all 24 languages and disable QR/link/copy/poster instead of silently
  dropping or inflating the amount.
- Campaign cards show a loading state instead of 0/500 on first paint;
  seeded campaigns share one operator demo account (memo/muxed separated),
  disclosed in UI; campaign titles translate; wallet address is masked in
  UI (full address via explorer link); simulated vs escrow match are
  mutually exclusive with help text; raw SEP-7 URI is behind a details
  toggle; ledger shows latest 10 donations with a count line.

## Main re-QA fixes 2026-12-26 (local, not yet published)

- Every campaign card loads its on-chain total (one fetch per account loads
  all seeded cards sharing it) with a 10s `AbortController` timeout; on
  timeout/error the card shows a translated error with a per-card Retry
  button, and QR/Open/Copy/Print stay disabled with a visible reason until
  the total has loaded (Milo card included).
- Amounts with more than 7 decimal places (e.g. `1.12345678`) are rejected
  with a translated error and never enter the SEP-7 URI/QR; 7 decimals
  (`1.1234567`) remain valid.
- RTL (Arabic/Persian/Hebrew): ratios and amounts are wrapped in
  `dir="ltr"` bidi-isolated spans so `101 / 500` keeps its order; the
  "plus" and "test XLM" fragments are translated (XLM ticker kept).
- Wallet status shows the Horizon native balance after create+fund and
  refreshes after donation/escrow actions; a stale "Create a wallet
  first." prompt is cleared once the wallet is ready.
- Escrow expiry field is shown only while the escrow-match checkbox is
  checked. Each QR has a translated caption (scan with a Stellar wallet,
  amount + memo pre-filled, testnet).
- i18n: 137 keys at that point, full parity in all 24 languages, English
  default, no Urdu (146 keys after the 2026-12-26 incident fix below).

## Incident fix 2026-12-26 (local, not yet published)

- During wallet validation on 2026-12-26, an empty amount field plus Send
  signed a real testnet donation of 1.00 test XLM to Milo (memo
  `RR:milo-rescue`, 2026-12-26T08:12:55Z, tx
  [`40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f`](https://horizon-testnet.stellar.org/transactions/40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f)).
  Milo is therefore **101/500 test XLM, 5 donations, 3 donors, 25 matched**.
  This is embraced honestly everywhere; the demo video still shows
  75 → 100 because that was true at filming time (2026-12-23).
- Submit guard: empty/invalid amounts can never clamp, default or submit.
  Send / Create-escrow stay disabled while the raw amount is empty/invalid,
  with a visible translated error; the same guard covers escrow create and
  escrow-match amounts. Every signing path (donation, escrow create,
  escrow claim/reclaim) now shows a translated confirm step with the exact
  amount, asset, campaign and memo, and signs only after explicit
  confirmation — Cancel signs nothing. Silent amount defaults/clamps were
  audited and removed from submit paths (including escrow expiry and
  campaign goal).
- Escrow expiry is validated as whole minutes, 1–10,080 (7 days), with a
  translated error; empty/fractional/over-bound values are rejected, never
  defaulted. Disabled QRs show a readable translated placeholder instead of
  a blank/grey box. With no wallet, Send links back to step 1.
- Hero Milo line, stat chip and progress are bound to the live Horizon
  summary (loading state before load, error state on failure — no stale
  hard-coded total). i18n: 146 keys, full parity in all 24 languages,
  English default, no Urdu; Arabic status strings fully translated;
  single ⚠️ warning icon round-trips on language switch.
