import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { amountsMatch, decideFulfilment, toBachsAmount, verifyBachsSignatureV2 } from "./bachs-signature.ts";

function sign(secret: string, timestamp: number, body: string) {
  const digest = createHmac("sha256", secret).update(`${timestamp}.${body}`, "utf8").digest("hex");
  return `t=${timestamp},v1=${digest}`;
}

test("accepts a current V2 signature and a second v1 during rotation", () => {
  const secret = "whsec_test";
  const body = '{"type":"collection.succeeded"}';
  const now = 1_700_000_000;
  const header = `${sign(secret, now, body)},v1=deadbeef`;
  const result = verifyBachsSignatureV2(body, header, secret, now);
  assert.equal(result.ok, true);
});

test("rejects a stale delivery and a bad digest", () => {
  const secret = "whsec_test";
  const body = "{}";
  const now = 1_700_000_000;
  const stale = verifyBachsSignatureV2(body, sign(secret, now - 301, body), secret, now);
  assert.equal(stale.ok, false);
  const bad = verifyBachsSignatureV2(body, `t=${now},v1=00`, secret, now);
  assert.equal(bad.ok, false);
});

test("amount match uses major units and NGN only", () => {
  assert.equal(amountsMatch(75000, "75000.00", "NGN"), true);
  assert.equal(amountsMatch(75000, "75000.50", "NGN"), false);
  assert.equal(amountsMatch(75000, "75000.00", "USD"), false);
  assert.equal(amountsMatch(200, "200.00", "USD", "USD"), true);
  assert.equal(amountsMatch(200, "200.00", "NGN", "USD"), false);
  assert.equal(toBachsAmount(75000), "75000.00");
});

test("fulfilment is idempotent and rejects a mismatched amount", () => {
  assert.equal(
    decideFulfilment({
      currentStatus: "paid",
      eventType: "collection.succeeded",
      expectedAmountNgn: 100,
      eventAmount: "100.00",
      eventCurrency: "NGN",
    }),
    "ignore_already_paid",
  );
  assert.equal(
    decideFulfilment({
      currentStatus: "pending",
      eventType: "collection.succeeded",
      expectedAmountNgn: 100,
      eventAmount: "90.00",
      eventCurrency: "NGN",
    }),
    "reject_amount",
  );
  assert.equal(
    decideFulfilment({
      currentStatus: "failed",
      eventType: "collection.succeeded",
      expectedAmountNgn: 100,
      eventAmount: "100.00",
      eventCurrency: "NGN",
    }),
    "grant",
  );
  assert.equal(
    decideFulfilment({
      currentStatus: "pending",
      eventType: "checkout.expired",
      expectedAmountNgn: 100,
      eventAmount: null,
      eventCurrency: null,
    }),
    "mark_expired",
  );
  assert.equal(
    decideFulfilment({
      currentStatus: "pending",
      eventType: "checkout.completed",
      expectedAmountNgn: 100,
      eventAmount: "100.00",
      eventCurrency: "NGN",
      chargeStatus: "paid",
    }),
    "grant",
  );
  assert.equal(
    decideFulfilment({
      currentStatus: "pending",
      eventType: "collection.succeeded",
      expectedAmountNgn: 100,
      eventAmount: "100.00",
      eventCurrency: "NGN",
      chargeStatus: "OVERPAID",
    }),
    "reject_amount",
  );
});
