# DoraHacks BUIDL submission text — RescueRails

**Status: SUBMITTED** — https://dorahacks.io/build/54969 (Stellar Hacks, deadline
30 Dec 2026 01:00 PKT). This file is the canonical copy of the submission text;
keep it in sync with any BUIDL edits.

## BUIDL top copy (paste at top of description)

**For the pets nobody sees.** RescueRails is transparent donation rails for
animal shelters and rescue groups in underserved communities, connecting
international donors to local rescuers. Our pilot rescuer cares for about 500
street cats plus 200+ at home/office, spending about $1,500/month from his
own pocket; his story is shared anonymously with permission and he does not appear publicly, so there is no interview video.

- Live demo: https://syniack.github.io/rescuerails
- Video (76s E2E): https://youtu.be/0aEdGjneSKI
- Repo: https://github.com/syniack/rescuerails
- **Try in 60 seconds:** create Friendbot demo wallet → donate to Milo →
  open tx proof → refresh Horizon ledger.
- Milo proof: 101/500 test XLM, 5 donations, 3 donors, 25 matched
  (Horizon-verified 2026-12-26; hero/stat/progress live-bound). Latest tx
  https://horizon-testnet.stellar.org/transactions/40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f
  (1 test XLM wallet-validation donation, 2026-12-26 — see incident note).
  Demo video shows 75 → 100, true at filming time 2026-12-23.
- Escrow proof (CAP-23): create
  https://horizon-testnet.stellar.org/transactions/a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13
  claim https://horizon-testnet.stellar.org/transactions/7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84
- Honest labels: testnet only, simulated match/seed labelled, USDC
  experimental (seeded account has no trustline), no traction claimed.

**Project name:** RescueRails — Transparent Donation Rails on Stellar

**Tagline:** For the pets nobody sees — transparent donations for animal shelters and rescue groups in underserved communities, where stray pets lack food, shelter and veterinary care. Every donation auditable on Stellar; no custody, no hidden spreadsheet.

**Categories/tags:** Payments, Social Good, Stellar Testnet

## Description

In many countries and neighbourhoods, stray pets have no food, no shelter and
no veterinary care — sometimes no shelter or clinic at all, and no one thinking
about them. RescueRails is made specially for animal shelters and rescue groups
in those underserved communities: a transparent donation rail they can share as
a QR poster, so support can reach them from anywhere and every donation can be
audited on Stellar. RescueRails does not provide medical care itself; donations
fund food, shelter and veterinary care by local groups.

Animal-rescue campaigns also run on trust, and trust is exactly what
small donors can't verify. RescueRails rebuilds the donation rail so verification
is free: a donation is a Stellar payment with memo `RR:<campaign-id>` (brand
matches: `RR:<campaign-id>:MATCH`). The campaign page reads payments and memos
directly from the Horizon testnet API and computes total raised, donor count and
matched amount in the browser. The platform never holds funds and never maintains
the "real" numbers in a private database — the ledger is the database.

Each campaign also has a **SEP-7 shareable donation link + QR code**
(`web+stellar:pay?…`, testnet passphrase pinned in the URI): any Stellar wallet
can open or scan it and gets destination, amount and campaign memo pre-filled,
so a campaign can be shared on a poster or social post and still be audited by
memo. Campaign cards show on-chain Horizon totals separately from clearly
labelled simulated seed entries (off-chain examples, never presented as
transactions) so the demo board is not empty before the first real donation.

Built new during Stellar Hacks: Full Orbit (Dec 2026). The concept is informed by
our parallel work on pet-rescue and food-rescue fundraising, but this Stellar
payment/ledger layer is original hackathon work, as the rules require.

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

## What judges can run

1. Open the demo (single static page, no build, no keys).
2. Click "Create + fund testnet wallet" — Friendbot funds a fresh keypair.
3. Send a testnet donation with brand match ticked — two signed payments, two
   transaction hashes, explorer links shown in-page.
4. Click "Refresh ledger from Horizon" — the donations appear, totalled by memo.
5. Create your own campaign — a new Friendbot-funded account + memo ID.
6. Or copy/scan a campaign's SEP-7 link/QR and donate from any Stellar wallet.

## Links

- BUIDL: https://dorahacks.io/build/54969
- GitHub repo: https://github.com/syniack/rescuerails
- Live demo: https://syniack.github.io/rescuerails
- Demo video: https://youtu.be/0aEdGjneSKI (76s E2E, public, filmed 2026-12-23; desktop QR → Lobstr scan → Payment sent → ledger 75 → 100 at filming time; live total is now 101/500 after a fifth payment on 2026-12-26. Old 68s pre-SEP-7 video https://youtu.be/rT9zmLDYAa0 is superseded, do not use)
- Testnet campaign account: GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK
  (https://horizon-testnet.stellar.org/accounts/GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK)
- Proof transactions (Stellar testnet, all verified successful on Horizon;
  Milo total 101 / 500 test XLM (20.2%), 5 donations, 3 donors, 25 matched,
  verified 2026-12-26):
  - Donation, 25 test XLM, memo `RR:milo-rescue` (2026-12-22):
    [`08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f`](https://horizon-testnet.stellar.org/transactions/08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f)
  - Brand match, 25 test XLM, memo `RR:milo-rescue:MATCH` (2026-12-22):
    [`aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4`](https://horizon-testnet.stellar.org/transactions/aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4)
  - Wallet donation via SEP-7 QR scan in Lobstr mobile, 25 test XLM, memo
    `RR:milo-rescue` (2026-12-23):
    [`187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89`](https://horizon-testnet.stellar.org/transactions/187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89)
  - E2E video wallet donation via SEP-7 QR scan in Lobstr mobile, 25 test XLM,
    memo `RR:milo-rescue` (2026-12-23, shown in demo video, ledger 75 → 100):
    [`8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9`](https://horizon-testnet.stellar.org/transactions/8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9)
  - Wallet-validation donation, 1 test XLM, memo `RR:milo-rescue`
    (2026-12-26T08:12:55Z; empty-amount incident, see below):
    [`40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f`](https://horizon-testnet.stellar.org/transactions/40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f)

## Honest scope

Testnet only, test XLM has no value. Seeded campaigns share one demo account and
are separated by memo (the accounting model being proven); created campaigns get
their own accounts. Match is simulated by a second labelled payment. Seed ledger
entries are simulated off-chain examples, labelled as such everywhere they
appear; on-chain totals come only from Horizon. Production path: verified
operators, milestone release, tax receipts.

## Team

Solo — Syed Turab Ali (syniack), Pakistan.

## Escrow, USDC (experimental), muxed accounts, posters

- Claimable-balance match escrow (CAP-23) proven on testnet, both paths:
  create `a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13`,
  campaign claim `7b9dc46444b119b3cd7f632d701f9a5b5317c9f2051081bb3f191826eafa8c84`,
  expiry reclaim `3f4ded59ce48ead0b9875da903a71418d6bdc123681ee10492e4ca45c08ee416`
  (script `scripts/claimable-escrow-proof.js`; also wired into the page —
  create escrow from the demo wallet, pending escrow read live from Horizon
  `/claimable_balances` and shown separately, in-tab claim for campaigns
  created in-tab, sponsor reclaim after expiry; not counted in Milo's live
  total (101/500 as of 2026-12-26) until claimed).
- USDC testnet option (experimental): SEP-7 asset params with Circle/Centre testnet issuer
  `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` (Horizon-verified
  `home_domain` centre.io), per-asset totals, trustline pre-check; trustline
  proven on fresh account, tx
  `a3a3144554f66cca2471f65d5924168c7d9983fba7188afe612b20aec65ee52e`;
  full USDC payment proven 2026-12-24 via testnet DEX path payment
  (`scripts/usdc-payment-proof.js`): DEX buy
  `1909fda2f55879df0f15bdeb3d934bf89fac793f767e57cc175e263b5c1a2045`,
  1 USDC donation memo `RR:milo-rescue`
  `937802138a5c63f7b05951af42b2c421c2c35184d1902247b8bf811cf125c8c1`.
  Seeded demo account has no USDC trustline yet, hence experimental label.
- Muxed address per campaign (CAP-27, pure JS, SDK test vectors), memo fallback.
- Ledger: single paginated `join=transactions` fetch, inflow-only counting
  (`to`/`to_muxed`), stroops BigInt math, escaped titles/memos, 19-char slug
  cap; loading/empty/error states, 6 test files + CI + secret scan.
  Judges can verify all five Milo proof transactions read-only (no keys/signing):
  `node scripts/verify-proof.js` checks successful + memo + amount/destination
  on Horizon testnet and totals 101/500.
- Printable QR poster, donor receipt/share card (includes match tx), international language dropdown (24 languages, English default, persisted choice, RTL for Arabic/Persian/Hebrew).
- Screenshots retaken 2026-12-26 at Milo 101/500 test XLM, 5 donations,
  3 donors, 25 matched
  (`screenshots/campaigns-sep7.png`, `screenshots/mobile-sep7.png`;
  headless Chromium, harness fed real Horizon JSON fetched seconds before
  capture because the capture VM cannot reach Horizon directly — shipped
  `index.html` unchanged).

## QA fixes 2026-12-25 (local, not yet published — sync BUIDL on publish)

- Milo hero + primary CTA above fold; escrow/USDC proofs explicitly labelled
  as separate demo accounts, not Milo's `GDNQ…ILBK`, not in Milo's live
  total (101/500 as of 2026-12-26).
- Memo is plain text `RR:milo-rescue`; base64 display `UlI6bWlsby1yZXNjdWU=`
  on some explorers decodes to the same text (Horizon shows plain text).
- Amount validation >0 and ≤1,000 with visible translated error; loading
  state instead of 0/500; shared operator account disclosed; translated
  campaign titles; masked wallet display; match/escrow mutually exclusive.
- Main re-QA fixes 2026-12-26 (local, not yet published): per-card on-chain
  total loading with 10s timeout, translated error + Retry, QR/Open/Copy/
  Print disabled with visible reason until loaded; >7-decimal amounts
  rejected before SEP-7; RTL ratio isolation (`101 / 500`) and translated
  "plus"/"test XLM" fragments; wallet balance shown from Horizon and
  refreshed after funding/donation; escrow expiry shown only when escrow
  match is checked; translated caption under each QR. i18n 137 keys × 24
  languages at that point, English default, no Urdu (146 after incident fix).

## Incident fix 2026-12-26 (local, not yet published — sync BUIDL on publish)

- Empty amount + Send during wallet validation signed 1.00 test XLM to Milo
  on 2026-12-26T08:12:55Z, tx `40136bb0…` (full hash in proof list above).
  Milo is now **101/500, 5 donations, 3 donors, 25 matched**; video shows
  75 → 100 at filming time (2026-12-23), stated honestly.
- Fix: Send/Create-escrow disabled while amount empty/invalid with visible
  translated error (never clamp/default/submit); translated confirm step
  with exact amount/asset/campaign/memo before any signing (donation,
  escrow create, claim/reclaim), Cancel signs nothing; escrow expiry
  whole minutes 1–10,080 validated; readable QR placeholder when disabled;
  no-wallet Send links to step 1; hero/stat/progress live-bound to Horizon
  with loading state; i18n 146 keys × 24 languages, English default, no Urdu.
