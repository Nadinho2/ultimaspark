import { toBachsAmount } from "@/lib/bachs-signature";

/** Bachs docs call this BACHS_API_KEY. The app also accepts BACHS_SECRET_KEY. */
export function bachsSecretKey() {
  return process.env.BACHS_SECRET_KEY?.trim() || process.env.BACHS_API_KEY?.trim() || "";
}

export function isBachsConfigured() {
  return Boolean(bachsSecretKey());
}

export function bachsApiBaseUrl() {
  const configured = process.env.BACHS_API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const key = bachsSecretKey();
  if (key.startsWith("sk_live_")) return "https://api.bachs.io";
  return "https://sandbox-api.bachs.io";
}

export type CheckoutSessionResult = {
  checkoutId: string;
  checkoutUrl: string;
  status: string;
  paymentStatus: string | null;
  amount: string | null;
  currency: string | null;
  reference: string | null;
};

function asSession(body: unknown, requireUrl: boolean): CheckoutSessionResult | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const checkoutId = typeof record.checkout_id === "string" ? record.checkout_id : typeof record.id === "string" ? record.id : "";
  const checkoutUrl = typeof record.checkout_url === "string" ? record.checkout_url : "";
  if (!checkoutId) return null;
  if (requireUrl && !checkoutUrl) return null;
  const pricing = record.pricing && typeof record.pricing === "object" ? (record.pricing as Record<string, unknown>) : null;
  const amount =
    typeof record.amount === "string"
      ? record.amount
      : typeof record.amount === "number"
        ? String(record.amount)
        : typeof pricing?.amount === "string"
          ? pricing.amount
          : null;
  return {
    checkoutId,
    checkoutUrl,
    status: typeof record.status === "string" ? record.status : "",
    paymentStatus: typeof record.payment_status === "string" ? record.payment_status : null,
    amount,
    currency: typeof record.currency === "string" ? record.currency : typeof pricing?.currency === "string" ? pricing.currency : null,
    reference: typeof record.reference === "string" ? record.reference : null,
  };
}

export async function createBachsCheckout(input: {
  reference: string;
  amount: number;
  currency: "NGN" | "USD";
  email: string;
  name: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}): Promise<{ ok: true; session: CheckoutSessionResult } | { ok: false; status: number; message: string }> {
  const key = bachsSecretKey();
  if (!key) return { ok: false, status: 0, message: "Bachs is not configured." };

  const response = await fetch(`${bachsApiBaseUrl()}/v1/checkout-sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "Idempotency-Key": input.reference,
    },
    body: JSON.stringify({
      pricing: { currency: input.currency, amount: toBachsAmount(input.amount), price_type: "fixed" },
      customer: { email: input.email, name: input.name },
      payment_method_types: input.currency === "USD" ? ["USD_CARD"] : ["NGN_CARD", "NGN_BANK_TRANSFER"],
      reference: input.reference,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      metadata: input.metadata,
    }),
  });

  const body = await response.json().catch(() => null);
  if (response.status === 409) {
    return { ok: false, status: 409, message: "A checkout with this reference already exists." };
  }
  if (!response.ok) {
    const message = body && typeof body === "object" && "message" in body ? String((body as { message: unknown }).message) : `Bachs returned ${response.status}`;
    return { ok: false, status: response.status, message };
  }
  const session = asSession(body, true);
  if (!session) return { ok: false, status: response.status, message: "Bachs did not return a checkout URL." };
  return { ok: true, session };
}

export async function retrieveBachsCheckout(checkoutId: string): Promise<CheckoutSessionResult | null> {
  const key = bachsSecretKey();
  if (!key || !checkoutId) return null;
  const response = await fetch(`${bachsApiBaseUrl()}/v1/checkout-sessions/${encodeURIComponent(checkoutId)}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
  });
  if (!response.ok) return null;
  return asSession(await response.json().catch(() => null), false);
}
