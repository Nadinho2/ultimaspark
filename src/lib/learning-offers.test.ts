import assert from "node:assert/strict";
import test from "node:test";
import { confirmingPaymentCopy, enrollmentKindFor, offerAmount, optionIsOffered, paidPaymentCopy } from "./learning-offers.ts";

const priced = {
  selfPacedEnabled: true,
  priceSelfPacedNgn: 100,
  groupEnabled: true,
  priceGroupNgn: 200,
  oneOnOneEnabled: true,
  priceOneOnOneNgn: 300,
};

test("a saved price is offered until the switch is turned off", () => {
  assert.equal(optionIsOffered(undefined, 50000), true);
  assert.equal(optionIsOffered(true, 50000), true);
  assert.equal(optionIsOffered(false, 50000), false);
  assert.equal(optionIsOffered(true, null), false);
});

test("each option uses its own price and a switched-off option cannot be bought", () => {
  assert.equal(offerAmount({ ...priced, learningType: "self_paced" }), 100);
  assert.equal(offerAmount({ ...priced, learningType: "cohort" }), 200);
  assert.equal(offerAmount({ ...priced, learningType: "one_on_one" }), 300);
  assert.equal(offerAmount({ ...priced, learningType: "cohort", groupEnabled: false }), null);
  assert.equal(offerAmount({ ...priced, learningType: "one_on_one", priceOneOnOneNgn: null }), null);
});

test("enrolment kind matches the admin tools", () => {
  assert.equal(enrollmentKindFor("self_paced"), "subscription");
  assert.equal(enrollmentKindFor("cohort"), "cohort");
  assert.equal(enrollmentKindFor("one_on_one"), "one_on_one");
});

test("success copy names the learning type", () => {
  assert.match(confirmingPaymentCopy("self_paced", null), /does not expire/);
  assert.match(confirmingPaymentCopy("cohort", "apr"), /apr/);
  assert.match(confirmingPaymentCopy("one_on_one", null), /schedule/);
  assert.match(paidPaymentCopy("cohort", "apr"), /apr/);
  assert.match(paidPaymentCopy("one_on_one", null), /schedule/);
});
