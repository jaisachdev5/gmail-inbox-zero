# Gmail Inbox Zero for coupons

Turn scattered offers into one email and clear expired promotional messages from the inbox. The skill is a Markdown workflow for an assistant with Gmail access. The optional JavaScript helpers run offline and have no mailbox access.

## Try it

Give your assistant [SKILL.md](SKILL.md), or install the folder as `gmail-inbox-zero` in a skill-compatible assistant. Connect your own Gmail account when you want to run it on real mail. For a preview, ask:

> Review coupon emails in my inbox from the last 30 days. Draft one digest with the codes, conditions, and deadlines. List which messages qualify for Trash.

For a live cleanup, explicitly ask it to send the digest to you and move confirmed expired promotion-only messages to Trash.

## Example digest

Fictional inbox, checked on June 6, 2026 at 02:00 UTC.

**Subject:** Coupon roundup — one offer still within its stated window

| Merchant | Code | Offer and terms | Status |
| --- | --- | --- | --- |
| Harbor Paper | NOTES15 | 15% off notebooks through June 5 in New York | Within window at 10 p.m. New York time |
| Fern Supply | FERN10 | 10% off planters through June 3 UTC | Expired |
| Cedar Goods | HELLO | Free shipping, no expiry stated | Check terms |

The Fern promotion is eligible for Trash. A separate Fern receipt containing the same code stays in the inbox. If the digest has only been drafted, its cleanup summary should describe proposed moves.

## Test the offline helpers

Run `node --test test/expiry.test.mjs` with Node.js 18 or newer. Import `expiryStatus(terms, asOf)` for deadline decisions and `eligibleForTrash(message)` after resolving all offers and retention reasons. The tests cover time zones, inclusive boundaries, malformed input, and emails containing several offers.

Created with AI assistance. [Zero-Clause BSD license](LICENSE).
