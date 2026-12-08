import { listPayments, PaymentsUnavailableError } from "@/lib/payments";
import { formatNaira } from "@/lib/site";
import Link from "next/link";

export const metadata = { title: "Payments" };

const FILTERS = ["all", "pending", "paid", "failed", "expired"] as const;

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const status = (await searchParams).status ?? "all";
  let rows: Awaited<ReturnType<typeof listPayments>> = [];
  let notice: string | null = null;
  try {
    rows = await listPayments(status);
  } catch (error) {
    notice = error instanceof PaymentsUnavailableError ? error.message : "Could not load payments.";
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-text-primary">Payments</h2>
      <p className="max-w-2xl text-sm text-text-secondary">
        Self-paced checkouts from Bachs. Cash and gift enrolments stay on the students page.
      </p>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Link
            key={item}
            href={item === "all" ? "/admin/payments" : `/admin/payments?status=${item}`}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${status === item ? "bg-primary text-white" : "border border-border text-text-secondary"}`}
          >
            {item}
          </Link>
        ))}
      </div>
      {notice ? (
        <p className="rounded-xl border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2 text-sm text-[#134e4a]">{notice}</p>
      ) : null}
      {rows.length === 0 ? <p className="text-sm text-text-secondary">No payments with this status yet.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-surface text-text-secondary">
              <tr>
                <th className="px-3 py-2 font-semibold">Date</th>
                <th className="px-3 py-2 font-semibold">Learner</th>
                <th className="px-3 py-2 font-semibold">Email</th>
                <th className="px-3 py-2 font-semibold">Course</th>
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
                  <td className="px-3 py-2">{formatNaira(Number(row.amount_ngn))}</td>
                  <td className="px-3 py-2">{row.status}</td>
                  <td className="px-3 py-2 font-mono text-xs">{row.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </section>
  );
}
