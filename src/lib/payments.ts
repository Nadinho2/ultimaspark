import { createSupabaseServiceRoleClient, isSupabaseCoursesConfigured } from "@/lib/supabase/service";

export const PAYMENTS_TABLE = "payments";

export type PaymentStatus = "pending" | "paid" | "failed" | "expired";

export type PaymentRow = {
  id: string;
  reference: string;
  provider: string;
  checkout_id: string | null;
  clerk_user_id: string;
  email: string | null;
  course_slug: string;
  amount_ngn: number;
  currency: string;
  status: PaymentStatus;
  created_at: string;
  paid_at: string | null;
  checkoutUrl: string | null;
};

export class PaymentsUnavailableError extends Error {
  constructor() {
    super("The payments table is not available. Run supabase/migrations/20261208140000_self_paced_payments.sql.");
    this.name = "PaymentsUnavailableError";
  }
}

function missing(message: string) {
  return /relation|does not exist|schema cache|PGRST205|Could not find the table/i.test(message);
}

function asRow(value: unknown): PaymentRow | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.reference !== "string" || typeof row.clerk_user_id !== "string") return null;
  const amount = typeof row.amount_ngn === "number" ? row.amount_ngn : Number(row.amount_ngn);
  return {
    id: String(row.id),
    reference: row.reference,
    provider: typeof row.provider === "string" ? row.provider : "bachs",
    checkout_id: typeof row.checkout_id === "string" ? row.checkout_id : null,
    clerk_user_id: row.clerk_user_id,
    email: typeof row.email === "string" ? row.email : null,
    course_slug: String(row.course_slug),
    amount_ngn: amount,
    currency: typeof row.currency === "string" ? row.currency : "NGN",
    status: (row.status as PaymentStatus) ?? "pending",
    created_at: String(row.created_at),
    paid_at: typeof row.paid_at === "string" ? row.paid_at : null,
    checkoutUrl: checkoutUrlFrom(row.raw_event),
  };
}

function checkoutUrlFrom(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;
  const url = (raw as { checkout_url?: unknown }).checkout_url;
  return typeof url === "string" && url.startsWith("https://") ? url : null;
}

function client() {
  if (!isSupabaseCoursesConfigured()) throw new PaymentsUnavailableError();
  return createSupabaseServiceRoleClient();
}

export async function insertPayment(input: {
  reference: string;
  clerkUserId: string;
  email: string | null;
  courseSlug: string;
  amountNgn: number;
}): Promise<PaymentRow> {
  const supabase = client();
  const { data, error } = await supabase
    .from(PAYMENTS_TABLE)
    .insert({
      reference: input.reference,
      provider: "bachs",
      clerk_user_id: input.clerkUserId,
      email: input.email,
      course_slug: input.courseSlug,
      amount_ngn: input.amountNgn,
      currency: "NGN",
      status: "pending",
    })
    .select("*")
    .single();
  if (error) {
    if (missing(error.message)) throw new PaymentsUnavailableError();
    throw new Error(error.message);
  }
  const row = asRow(data);
  if (!row) throw new Error("Could not read the new payment.");
  return row;
}

export async function attachCheckout(reference: string, checkoutId: string, checkoutUrl: string) {
  const supabase = client();
  const { error } = await supabase
    .from(PAYMENTS_TABLE)
    .update({ checkout_id: checkoutId, raw_event: { checkout_url: checkoutUrl } })
    .eq("reference", reference);
  if (error && missing(error.message)) throw new PaymentsUnavailableError();
  if (error) throw new Error(error.message);
}

export async function getPaymentByReference(reference: string): Promise<PaymentRow | null> {
  const supabase = client();
  const { data, error } = await supabase.from(PAYMENTS_TABLE).select("*").eq("reference", reference).maybeSingle();
  if (error) {
    if (missing(error.message)) throw new PaymentsUnavailableError();
    throw new Error(error.message);
  }
  return asRow(data);
}

export async function getPaymentByCheckoutId(checkoutId: string): Promise<PaymentRow | null> {
  const supabase = client();
  const { data, error } = await supabase.from(PAYMENTS_TABLE).select("*").eq("checkout_id", checkoutId).maybeSingle();
  if (error) {
    if (missing(error.message)) throw new PaymentsUnavailableError();
    throw new Error(error.message);
  }
  return asRow(data);
}

export async function latestPaymentForUserCourse(clerkUserId: string, courseSlug: string): Promise<PaymentRow | null> {
  try {
    const supabase = client();
    const { data, error } = await supabase
      .from(PAYMENTS_TABLE)
      .select("*")
      .eq("clerk_user_id", clerkUserId)
      .eq("course_slug", courseSlug)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      if (missing(error.message)) return null;
      return null;
    }
    return asRow(data);
  } catch {
    return null;
  }
}

export async function markPayment(
  reference: string,
  status: PaymentStatus,
  rawEvent: unknown,
): Promise<void> {
  const supabase = client();
  const patch: Record<string, unknown> = { status, raw_event: rawEvent ?? null };
  if (status === "paid") patch.paid_at = new Date().toISOString();
  const { error } = await supabase.from(PAYMENTS_TABLE).update(patch).eq("reference", reference);
  if (error) throw new Error(error.message);
}

export async function listPayments(status?: string): Promise<PaymentRow[]> {
  try {
    const supabase = client();
    let query = supabase.from(PAYMENTS_TABLE).select("*").order("created_at", { ascending: false }).limit(200);
    if (status && status !== "all") query = query.eq("status", status);
    const { data, error } = await query;
    if (error) {
      if (missing(error.message)) throw new PaymentsUnavailableError();
      throw new Error(error.message);
    }
    return (data ?? []).map(asRow).filter((row): row is PaymentRow => row !== null);
  } catch (error) {
    if (error instanceof PaymentsUnavailableError) throw error;
    throw error;
  }
}
