import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { effectiveTier, needsTrialUpgrade } from "./plan-access";
import { CATALOG, validatePayment } from "./payment-validation";
import { TIER_PLANS, SEMESTER_PASS, MAX_SEMESTER_PASS } from "./tiers";

describe("first-signup trial", () => {
  const start = Date.parse("2026-12-05T09:00:00Z");
  const end = "2026-12-08T09:00:00Z";
  const profile = { tier: "Free", tier_expires_at: null, trial_ends_at: end };
  it("grants full Max access for exactly three days", () => {
    assert.equal(Date.parse(end) - start, 3 * 24 * 60 * 60 * 1000);
    assert.equal(effectiveTier(profile, Date.parse(end) - 1), "Max");
    assert.equal(effectiveTier(profile, Date.parse(end)), "Free");
  });
  it("falls back to an active Pro subscription instead of cancelling it", () => {
    const paid = { ...profile, tier: "Pro", tier_expires_at: "2027-01-05T09:00:00Z" };
    assert.equal(effectiveTier(paid, start), "Max");
    assert.equal(effectiveTier(paid, Date.parse(end)), "Pro");
  });
  it("does not give existing users a trial or keep expired paid access", () => {
    assert.equal(effectiveTier({ ...profile, trial_ends_at: null }, start), "Free");
    assert.equal(effectiveTier({ ...profile, tier: "Max", tier_expires_at: end }, Date.parse(end)), "Free");
  });
  it("preserves paid Max access after the free trial ends", () => {
    const paid = { ...profile, tier: "Max", tier_expires_at: "2027-01-05T09:00:00Z" };
    assert.equal(effectiveTier(paid, Date.parse(end)), "Max");
    assert.equal(effectiveTier(paid, Date.parse(paid.tier_expires_at)), "Free");
  });
  it("does not grant access from invalid expiry dates", () => {
    assert.equal(effectiveTier({ tier: "Max", tier_expires_at: "invalid", trial_ends_at: "invalid" }, start), "Free");
  });
  it("shows the upgrade reminder when the three-day trial ends, including later logins", () => {
    const reminderProfile = { trial_ends_at: end, paid_tier: "Free" as const };
    assert.equal(needsTrialUpgrade(reminderProfile, start), false);
    assert.equal(needsTrialUpgrade(reminderProfile, Date.parse(end) - 1), false);
    assert.equal(needsTrialUpgrade(reminderProfile, start + 3 * 24 * 60 * 60 * 1000), true);
    assert.equal(needsTrialUpgrade(reminderProfile, Date.parse(end) + 24 * 60 * 60 * 1000), true);
  });
  it("does not prompt active paid subscribers to upgrade after their trial", () => {
    for (const paid_tier of ["Pro", "Max"] as const) {
      assert.equal(needsTrialUpgrade({ trial_ends_at: end, paid_tier }, Date.parse(end)), false);
    }
  });
  it("does not show trial reminders for users without a valid trial", () => {
    assert.equal(needsTrialUpgrade(null, start), false);
    assert.equal(needsTrialUpgrade({ trial_ends_at: null, paid_tier: "Free" }, start), false);
    assert.equal(needsTrialUpgrade({ trial_ends_at: "invalid", paid_tier: "Free" }, start), false);
  });
});

for (const [item, amount, months, display] of [
  ["pro_monthly", 1500, 1, TIER_PLANS.Pro.price],
  ["max_monthly", 3000, 1, TIER_PLANS.Max.price],
  ["pro_semester", 3600, 3, SEMESTER_PASS.price],
  ["max_semester", 7200, 3, MAX_SEMESTER_PASS.price],
] as const) {
  it(`${item} verifies the exact price and duration`, () => {
    assert.equal(display, amount);
    assert.equal(CATALOG[item].months, months);
    const tx = { status: "success", reference: item, amount: amount * 100, currency: "NGN", metadata: { user_id: "buyer", item } };
    assert.equal(validatePayment(tx, item, "buyer").product.amount, amount);
    assert.throws(() => validatePayment({ ...tx, amount: tx.amount - 1 }, item, "buyer"));
  });
}