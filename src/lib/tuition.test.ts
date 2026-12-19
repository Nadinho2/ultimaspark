import assert from "node:assert/strict";
import test from "node:test";
import { firstInstalment, lessonsOpen, masteryCharge, masteryFullFee, paidToward } from "./tuition.ts";

const row = (amount: number, currency: string, cohort: string, learningType = "cohort") => ({
  status: "paid" as const,
  course_slug: "ai-mastery",
  learning_type: learningType as "cohort" | "one_on_one",
  preferred_cohort: cohort,
  currency,
  amount_ngn: amount,
});

test("mastery fees and first halves match the published prices", () => {
  assert.equal(masteryFullFee("cohort", "Feb 2027", "NGN"), 200_000);
  assert.equal(masteryFullFee("cohort", "Feb 2027", "USD"), 200);
  assert.equal(masteryFullFee("cohort", "Executive", "USD"), 300);
  assert.equal(masteryFullFee("one_on_one", "", "USD"), 700);
  assert.equal(masteryFullFee("cohort", "Executive", "NGN"), null);
  assert.equal(masteryFullFee("one_on_one", "", "NGN"), null);
  assert.equal(firstInstalment(200_000), 100_000);
  assert.equal(firstInstalment(200), 100);
  assert.equal(firstInstalment(300), 150);
  assert.equal(firstInstalment(700), 350);
});

test("a deposit charges half, then the rest, and a naira payment does not reduce dollars", () => {
  assert.equal(masteryCharge(200_000, 0, "deposit"), 100_000);
  assert.equal(masteryCharge(200_000, 0, "full"), 200_000);
  assert.equal(masteryCharge(200_000, 100_000, "full"), 100_000);
  assert.equal(masteryCharge(200_000, 100_000, "deposit"), 100_000);
  assert.equal(masteryCharge(700, 350, "balance"), 350);
  assert.equal(masteryCharge(200_000, 200_000, "balance"), 0);

  const payments = [row(100_000, "NGN", "Feb 2027"), row(100, "USD", "Feb 2027")] as Parameters<typeof paidToward>[0];
  assert.equal(paidToward(payments, "ai-mastery", "cohort", "Feb 2027", "NGN"), 100_000);
  assert.equal(paidToward(payments, "ai-mastery", "cohort", "Feb 2027", "USD"), 100);
  assert.equal(paidToward(payments, "ai-mastery", "cohort", "Executive", "USD"), 0);
});

test("lessons stay closed until the paid total reaches the full fee", () => {
  assert.equal(lessonsOpen(100_000, 200_000), false);
  assert.equal(lessonsOpen(200_000, 200_000), true);
  assert.equal(lessonsOpen(350, 700), false);
  assert.equal(lessonsOpen(700, 700), true);
  assert.equal(lessonsOpen(200, null), true);
});
