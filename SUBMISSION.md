# DoraHacks BUIDL submission text — RescueRails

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

## Links to fill before submitting

- GitHub repo: https://github.com/syniack/rescuerails (create + push this folder)
- Live demo: (GitHub Pages / Amplify URL after deploy)
- Testnet campaign account: GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK
- Demo video: optional per rules; 60–90s screen recording of the loop above recommended.

## Honest scope

Testnet only, test XLM has no value. Seeded campaigns share one demo account and
are separated by memo (the accounting model being proven); created campaigns get
their own accounts. Match is simulated by a second labelled payment. Production
path: verified operators, USDC-on-Stellar goals, milestone release, receipts.

## Team

Solo — Syed Turab Ali (syniack), Pakistan.
