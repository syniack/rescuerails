# DoraHacks BUIDL submission text — RescueRails

**Status: SUBMITTED** — https://dorahacks.io/build/54969 (Stellar Hacks, deadline
30 Dec 2026 01:00 PKT). This file is the canonical copy of the submission text;
keep it in sync with any BUIDL edits.

**Project name:** RescueRails — Transparent Donation Rails on Stellar

**Tagline:** Every donation is a Stellar payment whose memo is the campaign ID, so anyone can audit a rescue campaign's progress from the public ledger. No custody, no hidden spreadsheet.

**Categories/tags:** Payments, Social Good, Stellar Testnet

## Description

Animal-rescue and food-rescue campaigns run on trust, and trust is exactly what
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
- Demo video: https://youtu.be/rT9zmLDYAa0
- Testnet campaign account: GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK
  (https://stellar.expert/explorer/testnet/account/GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK)
- Proof transactions (Stellar testnet, run 2026-12-22, both verified
  successful on Horizon):
  - Donation, 25 test XLM, memo `RR:milo-rescue`:
    [`08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f`](https://stellar.expert/explorer/testnet/tx/08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f)
  - Brand match, 25 test XLM, memo `RR:milo-rescue:MATCH`:
    [`aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4`](https://stellar.expert/explorer/testnet/tx/aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4)

## Honest scope

Testnet only, test XLM has no value. Seeded campaigns share one demo account and
are separated by memo (the accounting model being proven); created campaigns get
their own accounts. Match is simulated by a second labelled payment. Seed ledger
entries are simulated off-chain examples, labelled as such everywhere they
appear; on-chain totals come only from Horizon. Production path: verified
operators, USDC-on-Stellar goals, milestone release, receipts.

## Team

Solo — Syed Turab Ali (syniack), Pakistan.
