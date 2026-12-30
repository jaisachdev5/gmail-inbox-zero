import test from "node:test";
import assert from "node:assert/strict";
import { expiryStatus, eligibleForTrash } from "../scripts/expiry.mjs";

const now = "2026-06-06T02:00:00Z";
const date = (timeZone, day = "2026-06-05") => ({ kind: "through-date", date: day, timeZone });
const end = inclusive => ({ kind: "instant", at: "2026-06-05T22:00:00-04:00", inclusive });

test("the same offer date can still be valid in the merchant's zone", () => {
  assert.equal(expiryStatus(date("America/New_York"), now), "within-window");
  assert.equal(expiryStatus(date("Europe/London"), now), "expired");
});
test("the exact instant respects the stated boundary", () => {
  assert.equal(expiryStatus(end(true), now), "within-window");
  assert.equal(expiryStatus(end(false), now), "expired");
});
test("invalid dates, missing zones and missing boundary rules need review", () => {
  for (const terms of [date("UTC", "2026-02-30"), date("Mars/Olympus"), date(undefined),
    {}, end(undefined), { ...end(true), at: "2026-06-05T22:00:00" }]) {
    assert.equal(expiryStatus(terms, now), "review");
  }
});
test("invalid run time cannot silently drive cleanup", () => {
  assert.throws(() => expiryStatus(date("UTC"), "tomorrow"), TypeError);
});
test("only verified promotion-only messages with all offers expired qualify", () => {
  const promo = { promotionOnly: true, keepReason: false, offers: ["expired", "expired"] };
  assert.equal(eligibleForTrash(promo), true);
  for (const change of [{ offers: [] }, { offers: ["expired", "review"] },
    { offers: ["expired", "within-window"] }, { keepReason: true }, { keepReason: undefined },
    { promotionOnly: false }]) {
    assert.equal(eligibleForTrash({ ...promo, ...change }), false);
  }
});
