import { listPayments, PaymentsUnavailableError, type PaymentRow } from "@/lib/payments";
import { learningTypeLabel, type LearningType } from "@/lib/learning-offers";
import { formatNaira } from "@/lib/site";
import Link from "next/link";

export const metadata = { title: "Payments" };

const STATUSES = ["all", "pending", "paid", "failed", "expired"] as const;
const TYPES = ["all", "self_paced", "cohort", "one_on_one"] as const;

function hrefFor(status: string, learningType: string) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (learningType !== "all") params.set("type", learningType);
  const query = params.toString();
  return query ? `/admin/payments?${query}` : "/admin/payments";
}

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const learningType = params.type ?? "all";
  let rows: PaymentRow[] = [];
  let notice: string | null = null;
  try {
    rows = await listPayments({ status, learningType });
  } catch (error) {
    notice = error instanceof PaymentsUnavailableError ? error.message : "Could not load payments.";
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-text-primary">Payments</h2>
      <p className="max-w-2xl text-sm text-text-secondary">
        Bachs checkouts for self-paced, group cohort, and one-on-one. Cash and gift enrolments stay on the students page.
        A paid one-on-one row needs scheduling.
      </p>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((item) => (
          <Link
            key={item}
            href={hrefFor(item, learningType)}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${status === item ? "bg-primary text-white" : "border border-border text-text-secondary"}`}
          >
            {item}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {TYPES.map((item) => (
          <Link
            key={item}
            href={hrefFor(status, item)}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${learningType === item ? "bg-primary text-white" : "border border-border text-text-secondary"}`}
          >
            {item === "all" ? "all types" : learningTypeLabel(item as LearningType)}
          </Link>
        ))}
      </div>
      {notice ? (
        <p className="rounded-xl border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2 text-sm text-[#134e4a]">{notice}</p>
      ) : null}
      {rows.length === 0 ? <p className="text-sm text-text-secondary">No payments with this filter yet.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-surface text-text-secondary">
            <tr>
              <th className="px-3 py-2 font-semibold">Date</th>
              <th className="px-3 py-2 font-semibold">Learner</th>
              <th className="px-3 py-2 font-semibold">Email</th>
              <th className="px-3 py-2 font-semibold">Course</th>
              <th className="px-3 py-2 font-semibold">Type</th>
              <th className="px-3 py-2 font-semibold">Cohort</th>
              <th className="px-3 py-2 font-semibold">Amount</th>
              <th className="px-3 py-2 font-semibold">Status</th>
              <th className="px-3 py-2 font-semibold">Reference</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-border">
                <td className="px-3 py-2">{new Date(row.created_at).toLocaleString("en-NG")}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.clerk_user_id}</td>
                <td className="px-3 py-2">{row.email ?? ""}</td>
                <td className="px-3 py-2">{row.course_slug}</td>
                <td className="px-3 py-2">{learningTypeLabel(row.learning_type as LearningType)}</td>
                <td className="px-3 py-2">{row.preferred_cohort ?? ""}</td>
                <td className="px-3 py-2">
                  {row.currency === "USD"
                    ? `US$${Number(row.amount_ngn).toLocaleString("en-US")}`
                    : formatNaira(Number(row.amount_ngn))}
                </td>
                <td className="px-3 py-2">
                  {row.status}
                  {row.learning_type === "one_on_one" && row.status === "paid" ? " · Needs scheduling" : ""}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{row.reference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
