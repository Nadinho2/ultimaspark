import { createHmac, timingSafeEqual } from "crypto";

const DEFAULT_TOLERANCE_SECONDS = 300;

export type SignatureResult =
  | { ok: true; timestamp: number }
  | { ok: false; reason: string };

/**
 * Verify Bachs `X-Bachs-Signature-V2`.
 * Header shape: `t=<unix seconds>,v1=<hex>` with one `v1` per active secret.
 * Digest is HMAC-SHA256 of `${timestamp}.${rawBody}`.
 */
export function verifyBachsSignatureV2(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowSeconds = Date.now() / 1000,
  toleranceSeconds = DEFAULT_TOLERANCE_SECONDS,
): SignatureResult {
  if (!signatureHeader?.trim()) return { ok: false, reason: "missing signature" };
  if (!secret) return { ok: false, reason: "missing secret" };

  const parts = signatureHeader.split(",").map((part) => part.trim()).filter(Boolean);
  let timestamp: number | null = null;
  const signatures: string[] = [];
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === "t") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === "v1" && value) {
      signatures.push(value);
    }
  }
  if (timestamp === null) return { ok: false, reason: "missing timestamp" };
  if (signatures.length === 0) return { ok: false, reason: "missing v1 signature" };
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { ok: false, reason: "timestamp outside tolerance" };
  }

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const match = signatures.some((signature) => {
    const actual = Buffer.from(signature, "utf8");
    if (actual.length !== expectedBuf.length) return false;
    return timingSafeEqual(actual, expectedBuf);
  });
  return match ? { ok: true, timestamp } : { ok: false, reason: "signature mismatch" };
}

/** Compare a major-unit decimal string from Bachs with the amount we stored, in the same currency. */
export function amountsMatch(
  expectedAmount: number,
  eventAmount: string,
  eventCurrency: string,
  expectedCurrency = "NGN",
): boolean {
  if (eventCurrency.trim().toUpperCase() !== expectedCurrency.trim().toUpperCase()) return false;
  const parsed = Number(eventAmount);
  if (!Number.isFinite(parsed)) return false;
  return Math.round(parsed * 100) === Math.round(expectedAmount * 100);
}

export type FulfilDecision = "ignore_already_paid" | "grant" | "mark_failed" | "mark_expired" | "reject_amount" | "ignore";

export function decideFulfilment(input: {
  currentStatus: "pending" | "paid" | "failed" | "expired";
  eventType: string;
  expectedAmountNgn: number;
  expectedCurrency?: string;
  eventAmount: string | null;
  eventCurrency: string | null;
  /** collection.succeeded sends SUCCEEDED. checkout.completed sends payment_status paid. */
  chargeStatus?: string | null;
}): FulfilDecision {
  if (input.currentStatus === "paid") return "ignore_already_paid";
  if (input.eventType === "checkout.expired") return "mark_expired";
  if (input.eventType === "collection.failed") return "mark_failed";
  const grants = input.eventType === "collection.succeeded" || input.eventType === "checkout.completed";
  if (!grants) return "ignore";
  if (input.eventType === "collection.succeeded" && input.chargeStatus && input.chargeStatus.toUpperCase() !== "SUCCEEDED") {
    return "reject_amount";
  }
  if (
    input.eventType === "checkout.completed" &&
    input.chargeStatus &&
    !["paid", "succeeded"].includes(input.chargeStatus.toLowerCase())
  ) {
    return "reject_amount";
  }
  if (!input.eventAmount || !input.eventCurrency) return "reject_amount";
  if (!amountsMatch(input.expectedAmountNgn, input.eventAmount, input.eventCurrency, input.expectedCurrency ?? "NGN")) return "reject_amount";
  return "grant";
}

export function toBachsAmount(ngn: number): string {
  return `${ngn.toFixed(2)}`;
}
