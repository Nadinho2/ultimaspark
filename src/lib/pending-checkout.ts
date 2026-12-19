import { clerkClient } from "@clerk/nextjs/server";
import type { LearningType } from "@/lib/learning-offers";

const KEY = "pendingCheckouts";

export type PendingCheckout = {
  reference: string;
  checkoutId: string;
  courseSlug: string;
  amount: number;
  currency: "NGN" | "USD";
  learningType: LearningType;
  cohort: string | null;
  status: "pending" | "paid";
};

function asPending(value: unknown): PendingCheckout | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.reference !== "string" || typeof row.checkoutId !== "string" || typeof row.courseSlug !== "string") return null;
  const amount = typeof row.amount === "number" ? row.amount : Number(row.amount);
  if (!Number.isFinite(amount)) return null;
  const learningType = row.learningType === "cohort" || row.learningType === "one_on_one" ? row.learningType : "self_paced";
  return {
    reference: row.reference,
    checkoutId: row.checkoutId,
    courseSlug: row.courseSlug,
    amount,
    currency: row.currency === "USD" ? "USD" : "NGN",
    learningType,
    cohort: typeof row.cohort === "string" && row.cohort ? row.cohort : null,
    status: row.status === "paid" ? "paid" : "pending",
  };
}

function readMap(metadata: Record<string, unknown> | undefined): Record<string, PendingCheckout> {
  const raw = metadata?.[KEY];
  if (!raw || typeof raw !== "object") return {};
  const next: Record<string, PendingCheckout> = {};
  for (const [reference, value] of Object.entries(raw as Record<string, unknown>)) {
    const row = asPending(value);
    if (row) next[reference] = row;
  }
  return next;
}

export async function rememberPendingCheckout(userId: string, item: PendingCheckout) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const current = readMap(user.privateMetadata as Record<string, unknown>);
  current[item.reference] = item;
  const entries = Object.entries(current).slice(-8);
  await client.users.updateUserMetadata(userId, {
    privateMetadata: {
      ...user.privateMetadata,
      [KEY]: Object.fromEntries(entries),
    },
  });
}

export async function listPaidPendingCheckouts(userId: string): Promise<PendingCheckout[]> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const current = readMap(user.privateMetadata as Record<string, unknown>);
  return Object.values(current).filter((item) => item.status === "paid");
}

export async function paidPendingToward(
  userId: string,
  courseSlug: string,
  learningType: LearningType,
  cohort: string | null,
  currency: "NGN" | "USD",
): Promise<number> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const current = readMap(user.privateMetadata as Record<string, unknown>);
  return Object.values(current)
    .filter(
      (item) =>
        item.status === "paid" &&
        item.courseSlug === courseSlug &&
        item.learningType === learningType &&
        (item.cohort ?? "") === (cohort ?? "") &&
        item.currency === currency,
    )
    .reduce((sum, item) => sum + item.amount, 0);
}

export async function findPendingCheckout(userId: string, checkoutId: string): Promise<PendingCheckout | null> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const current = readMap(user.privateMetadata as Record<string, unknown>);
  return Object.values(current).find((item) => item.checkoutId === checkoutId) ?? null;
}

export async function markPendingCheckoutPaid(userId: string, reference: string) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const current = readMap(user.privateMetadata as Record<string, unknown>);
  const row = current[reference];
  if (!row) return;
  current[reference] = { ...row, status: "paid" };
  await client.users.updateUserMetadata(userId, {
    privateMetadata: {
      ...user.privateMetadata,
      [KEY]: current,
    },
  });
}
