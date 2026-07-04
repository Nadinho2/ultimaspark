"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  adminGetAllIncome,
  adminGetAllExpenses,
  adminCreateIncomeEntry,
  adminCreateExpenseEntry,
  adminGetAllClientsForDropdown,
  adminGetAllJobsForDropdown,
} from "@/app/actions/admin";
import type { IncomeEntry, ExpenseEntry } from "@/lib/supabase/types";

type ClientOption = { id: string; name: string };
type JobOption = { id: string; title: string };

const INCOME_STATUS_STYLES: Record<string, string> = {
  received: "border-green-500/40 bg-green-500/10 text-green-500",
  pending: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500",
  overdue: "border-red-500/40 bg-red-500/10 text-red-500",
};

const EXPENSE_CATEGORY_STYLES: Record<string, string> = {
  tools: "border-blue-500/40 bg-blue-500/10 text-blue-500",
  hosting: "border-purple-500/40 bg-purple-500/10 text-purple-500",
  api_costs: "border-cyan-500/40 bg-cyan-500/10 text-cyan-500",
  connectivity: "border-orange-500/40 bg-orange-500/10 text-orange-500",
  utilities: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500",
  freelancer_pay: "border-green-500/40 bg-green-500/10 text-green-500",
  marketing: "border-pink-500/40 bg-pink-500/10 text-pink-500",
  misc: "border-gray-500/40 bg-gray-500/10 text-gray-500",
};

function Badge({ value, styles }: { value: string; styles: Record<string, string> }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        styles[value] ?? "border-border bg-bg text-text-secondary"
      }`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-border/40 ${className}`} />;
}

function formatNGN(amount: number): string {
  return `NGN ${amount.toLocaleString()}`;
}

// ─── Summary Cards ────────────────────────────────────────────

function SummaryCards({
  totalIncome,
  totalExpenses,
}: {
  totalIncome: number;
  totalExpenses: number;
}) {
  const netProfit = totalIncome - totalExpenses;
  const taxReserve = Math.round(netProfit * 0.1);

  const cards = [
    { label: "Total Income", value: formatNGN(totalIncome), border: "border-emerald-500", bg: "bg-emerald-500/5" },
    { label: "Total Expenses", value: formatNGN(totalExpenses), border: "border-red-500", bg: "bg-red-500/5" },
    { label: "Net Profit", value: formatNGN(netProfit), border: "border-primary", bg: "bg-primary/5" },
    {
      label: "Tax Reserve (10%)",
      value: formatNGN(taxReserve),
      border: "border-amber-500",
      bg: "bg-amber-500/5",
      hint: "Set aside this amount for tax",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className={`rounded-xl border ${card.border} ${card.bg} p-5`}>
          <p className="text-xs text-text-secondary uppercase tracking-wide">{card.label}</p>
          <p className="text-xl font-bold text-text-primary mt-1">{card.value}</p>
          {"hint" in card && (
            <p className="text-[11px] text-text-secondary mt-1">{card.hint}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Income Log Dialog ────────────────────────────────────────

function LogIncomeDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [form, setForm] = useState({
    dateReceived: "",
    amount: "",
    currency: "NGN" as "NGN" | "USD",
    paymentMethod: "",
    paymentType: "",
    status: "received" as "received" | "pending" | "overdue",
    notes: "",
    clientId: "",
    jobId: "",
  });

  useEffect(() => {
    adminGetAllClientsForDropdown().then(setClients).catch(console.error);
    adminGetAllJobsForDropdown().then(setJobs).catch(console.error);
  }, []);

  const set = (k: string, v: string) => {
    setForm((p) => {
      const next = { ...p, [k]: v };
      if (k === "clientId" && v) {
        adminGetAllJobsForDropdown(v).then(setJobs).catch(console.error);
        next.jobId = "";
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.append("dateReceived", form.dateReceived);
    fd.append("amount", form.amount);
    fd.append("currency", form.currency);
    fd.append("paymentMethod", form.paymentMethod);
    fd.append("paymentType", form.paymentType);
    fd.append("status", form.status);
    fd.append("notes", form.notes);
    if (form.clientId) fd.append("clientId", form.clientId);
    if (form.jobId) fd.append("jobId", form.jobId);

    startTransition(async () => {
      const res = await adminCreateIncomeEntry(fd);
      if (res.success) {
        onSaved();
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Income</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Date Received *</label>
              <Input type="date" value={form.dateReceived} onChange={(e) => set("dateReceived", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Amount *</label>
              <Input type="number" step="0.01" value={form.amount} onChange={(e) => set("amount", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
              <Select value={form.currency} onChange={(e) => set("currency", e.target.value)}>
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Method</label>
              <Select value={form.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)}>
                <option value="">Select...</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="paystack">Paystack</option>
                <option value="cash">Cash</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Type</label>
              <Select value={form.paymentType} onChange={(e) => set("paymentType", e.target.value)}>
                <option value="">Select...</option>
                <option value="full">Full</option>
                <option value="deposit">Deposit</option>
                <option value="balance">Balance</option>
                <option value="retainer">Retainer</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Status</label>
              <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                <option value="received">Received</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Client (optional)</label>
              <Select value={form.clientId} onChange={(e) => set("clientId", e.target.value)}>
                <option value="">None</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Job (optional)</label>
              <Select value={form.jobId} onChange={(e) => set("jobId", e.target.value)} disabled={!form.clientId}>
                <option value="">None</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Notes</label>
              <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? "Logging..." : "Log Income"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Expense Log Dialog ───────────────────────────────────────

function LogExpenseDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: "",
    category: "",
    amount: "",
    description: "",
  });

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.append("date", form.date);
    fd.append("category", form.category);
    fd.append("amount", form.amount);
    fd.append("description", form.description);

    startTransition(async () => {
      const res = await adminCreateExpenseEntry(fd);
      if (res.success) {
        onSaved();
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Date *</label>
              <Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Category *</label>
              <Select value={form.category} onChange={(e) => set("category", e.target.value)} required>
                <option value="">Select...</option>
                <option value="tools">Tools</option>
                <option value="hosting">Hosting</option>
                <option value="api_costs">API Costs</option>
                <option value="connectivity">Connectivity</option>
                <option value="utilities">Utilities</option>
                <option value="freelancer_pay">Freelancer Pay</option>
                <option value="marketing">Marketing</option>
                <option value="misc">Misc</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Amount *</label>
              <Input type="number" step="0.01" value={form.amount} onChange={(e) => set("amount", e.target.value)} required />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Description</label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? "Logging..." : "Log Expense"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── P&L Report ───────────────────────────────────────────────

type Period = "monthly" | "quarterly" | "yearly";

interface PLDataPoint {
  period: string;
  income: number;
  expenses: number;
  netProfit: number;
}

function PLReport({ income, expenses }: { income: IncomeEntry[]; expenses: ExpenseEntry[] }) {
  const [period, setPeriod] = useState<Period>("monthly");

  function buildPLData(): PLDataPoint[] {
    if (period === "monthly") {
      const map = new Map<string, { income: number; expenses: number }>();
      income.forEach((entry) => {
        if (entry.status !== "received") return;
        const key = entry.date_received.slice(0, 7); // YYYY-MM
        const cur = map.get(key) || { income: 0, expenses: 0 };
        cur.income += Number(entry.amount);
        map.set(key, cur);
      });
      expenses.forEach((entry) => {
        const key = entry.date.slice(0, 7);
        const cur = map.get(key) || { income: 0, expenses: 0 };
        cur.expenses += Number(entry.amount);
        map.set(key, cur);
      });
      const sorted = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
      return sorted.map(([key, val]) => ({
        period: key,
        income: val.income,
        expenses: val.expenses,
        netProfit: val.income - val.expenses,
      }));
    }

    if (period === "quarterly") {
      const map = new Map<string, { income: number; expenses: number }>();
      const getQuarter = (dateStr: string) => {
        const d = new Date(dateStr);
        const q = Math.floor(d.getMonth() / 3) + 1;
        return `${d.getFullYear()}-Q${q}`;
      };
      income.forEach((entry) => {
        if (entry.status !== "received") return;
        const key = getQuarter(entry.date_received);
        const cur = map.get(key) || { income: 0, expenses: 0 };
        cur.income += Number(entry.amount);
        map.set(key, cur);
      });
      expenses.forEach((entry) => {
        const key = getQuarter(entry.date);
        const cur = map.get(key) || { income: 0, expenses: 0 };
        cur.expenses += Number(entry.amount);
        map.set(key, cur);
      });
      const sorted = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
      return sorted.map(([key, val]) => ({
        period: key,
        income: val.income,
        expenses: val.expenses,
        netProfit: val.income - val.expenses,
      }));
    }

    // yearly
    const map = new Map<string, { income: number; expenses: number }>();
    income.forEach((entry) => {
      if (entry.status !== "received") return;
      const key = entry.date_received.slice(0, 4);
      const cur = map.get(key) || { income: 0, expenses: 0 };
      cur.income += Number(entry.amount);
      map.set(key, cur);
    });
    expenses.forEach((entry) => {
      const key = entry.date.slice(0, 4);
      const cur = map.get(key) || { income: 0, expenses: 0 };
      cur.expenses += Number(entry.amount);
      map.set(key, cur);
    });
    const sorted = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
    return sorted.map(([key, val]) => ({
      period: key,
      income: val.income,
      expenses: val.expenses,
      netProfit: val.income - val.expenses,
    }));
  }

  const data = buildPLData();

  const exportCSV = () => {
    const headers = ["Period", "Income (NGN)", "Expenses (NGN)", "Net Profit (NGN)"];
    const rows = data.map((d) => [d.period, d.income.toString(), d.expenses.toString(), d.netProfit.toString()]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const now = new Date();
    const label = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    a.download = `UltimaSpark_PL_Report_${label}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 bg-surface rounded-lg border border-border p-1">
          {(["monthly", "quarterly", "yearly"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors ${
                period === p
                  ? "bg-primary text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
        <Button variant="outline" onClick={exportCSV}>
          Export CSV
        </Button>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center">
          <p className="text-text-primary font-medium">No data to display</p>
          <p className="text-sm text-text-secondary mt-1">Add income and expense entries to see the P&amp;L chart</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-4">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#6b7280" }} />
              <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} />
              <Tooltip
                formatter={(value) => [`NGN ${Number(value).toLocaleString()}`, ""]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
              />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#00C9B1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#0D1B5E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Table */}
      {data.length > 0 && (
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs font-medium text-text-secondary">Period</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary text-right">Income</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary text-right">Expenses</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary text-right">Net Profit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.period} className="border-border">
                  <TableCell className="font-medium text-text-primary">{row.period}</TableCell>
                  <TableCell className="text-right text-emerald-600">{formatNGN(row.income)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatNGN(row.expenses)}</TableCell>
                  <TableCell className="text-right font-semibold text-text-primary">{formatNGN(row.netProfit)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────

export default function AdminFinancesPage() {
  const [income, setIncome] = useState<IncomeEntry[]>([]);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"income" | "expenses" | "pl">("income");
  const [logIncomeOpen, setLogIncomeOpen] = useState(false);
  const [logExpenseOpen, setLogExpenseOpen] = useState(false);

  // Filters
  const [incomeMonth, setIncomeMonth] = useState("");
  const [incomeStatus, setIncomeStatus] = useState("");
  const [incomePaymentMethod, setIncomePaymentMethod] = useState("");
  const [expenseMonth, setExpenseMonth] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");

  const loadData = async () => {
    setLoading(true);
    const [inc, exp] = await Promise.all([
      adminGetAllIncome(),
      adminGetAllExpenses(),
    ]);
    setIncome(inc);
    setExpenses(exp);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalIncome = income
    .filter((e) => e.status === "received")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Filter helpers
  const filteredIncome = income.filter((entry) => {
    if (incomeMonth && entry.date_received.slice(0, 7) !== incomeMonth) return false;
    if (incomeStatus && entry.status !== incomeStatus) return false;
    if (incomePaymentMethod && entry.payment_method !== incomePaymentMethod) return false;
    return true;
  });

  const filteredExpenses = expenses.filter((entry) => {
    if (expenseMonth && entry.date.slice(0, 7) !== expenseMonth) return false;
    if (expenseCategory && entry.category !== expenseCategory) return false;
    return true;
  });

  const incomeTotal = filteredIncome
    .filter((e) => e.status === "received")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const expenseTotal = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-2xl font-bold text-primary">Finances</h2>
        <p className="text-sm text-text-secondary sm:text-base">
          Track income, expenses, and profit-and-loss for your agency.
        </p>
      </header>

      {/* Summary Cards */}
      <SummaryCards totalIncome={totalIncome} totalExpenses={totalExpenses} />

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-4">
          {([
            { key: "income", label: "Income Log" },
            { key: "expenses", label: "Expense Log" },
            { key: "pl", label: "P&L Report" },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "text-primary border-b-2 border-primary"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="rounded-xl border border-border bg-surface p-6">
        {/* ── Income Log ── */}
        {activeTab === "income" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <div className="min-w-[140px]">
                  <label className="mb-1 block text-xs font-medium text-text-secondary">Month</label>
                  <Input type="month" value={incomeMonth} onChange={(e) => setIncomeMonth(e.target.value)} className="bg-surface" />
                </div>
                <div className="min-w-[140px]">
                  <label className="mb-1 block text-xs font-medium text-text-secondary">Status</label>
                  <Select value={incomeStatus} onChange={(e) => setIncomeStatus(e.target.value)}>
                    <option value="">All</option>
                    <option value="received">Received</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </Select>
                </div>
                <div className="min-w-[160px]">
                  <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Method</label>
                  <Select value={incomePaymentMethod} onChange={(e) => setIncomePaymentMethod(e.target.value)}>
                    <option value="">All</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="paystack">Paystack</option>
                    <option value="cash">Cash</option>
                  </Select>
                </div>
              </div>
              <Button className="bg-primary text-white hover:bg-primary/90" onClick={() => setLogIncomeOpen(true)}>
                + Log Income
              </Button>
            </div>

            {filteredIncome.length === 0 ? (
              <div className="rounded-lg border border-border p-6 text-center">
                <p className="text-text-primary font-medium">No income entries</p>
                <p className="text-sm text-text-secondary mt-1">Log your first payment to get started</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-xs font-medium text-text-secondary">Date Received</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Client</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Amount</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Currency</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Payment Method</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Payment Type</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIncome.map((entry) => (
                        <TableRow key={entry.id} className="border-border">
                          <TableCell className="text-text-primary">
                            {new Date(entry.date_received).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-text-primary">
                            {entry.clients?.name || "—"}
                          </TableCell>
                          <TableCell className="text-text-primary">
                            {Number(entry.amount).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-text-secondary">{entry.currency}</TableCell>
                          <TableCell className="text-text-secondary">
                            {entry.payment_method ? entry.payment_method.replace("_", " ") : "—"}
                          </TableCell>
                          <TableCell className="text-text-secondary">
                            {entry.payment_type ? entry.payment_type.replace("_", " ") : "—"}
                          </TableCell>
                          <TableCell>
                            <Badge value={entry.status} styles={INCOME_STATUS_STYLES} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-end pt-2">
                  <p className="text-sm text-text-secondary">
                    Showing {filteredIncome.length} entries · Total received:{" "}
                    <span className="text-emerald-500 font-semibold">{formatNGN(incomeTotal)}</span>
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Expense Log ── */}
        {activeTab === "expenses" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <div className="min-w-[140px]">
                  <label className="mb-1 block text-xs font-medium text-text-secondary">Month</label>
                  <Input type="month" value={expenseMonth} onChange={(e) => setExpenseMonth(e.target.value)} className="bg-surface" />
                </div>
                <div className="min-w-[160px]">
                  <label className="mb-1 block text-xs font-medium text-text-secondary">Category</label>
                  <Select value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)}>
                    <option value="">All</option>
                    <option value="tools">Tools</option>
                    <option value="hosting">Hosting</option>
                    <option value="api_costs">API Costs</option>
                    <option value="connectivity">Connectivity</option>
                    <option value="utilities">Utilities</option>
                    <option value="freelancer_pay">Freelancer Pay</option>
                    <option value="marketing">Marketing</option>
                    <option value="misc">Misc</option>
                  </Select>
                </div>
              </div>
              <Button className="bg-primary text-white hover:bg-primary/90" onClick={() => setLogExpenseOpen(true)}>
                + Log Expense
              </Button>
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="rounded-lg border border-border p-6 text-center">
                <p className="text-text-primary font-medium">No expense entries</p>
                <p className="text-sm text-text-secondary mt-1">Log your first expense to get started</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-xs font-medium text-text-secondary">Date</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Category</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Amount</TableHead>
                        <TableHead className="text-xs font-medium text-text-secondary">Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpenses.map((entry) => (
                        <TableRow key={entry.id} className="border-border">
                          <TableCell className="text-text-primary">
                            {new Date(entry.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge value={entry.category} styles={EXPENSE_CATEGORY_STYLES} />
                          </TableCell>
                          <TableCell className="text-text-primary">
                            {Number(entry.amount).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-text-secondary">
                            {entry.description || "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-end pt-2">
                  <p className="text-sm text-text-secondary">
                    Showing {filteredExpenses.length} entries · Total:{" "}
                    <span className="text-red-500 font-semibold">{formatNGN(expenseTotal)}</span>
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── P&L Report ── */}
        {activeTab === "pl" && <PLReport income={income} expenses={expenses} />}
      </div>

      {/* Dialogs */}
      {logIncomeOpen && (
        <LogIncomeDialog
          onClose={() => setLogIncomeOpen(false)}
          onSaved={() => {
            setLogIncomeOpen(false);
            loadData();
          }}
        />
      )}
      {logExpenseOpen && (
        <LogExpenseDialog
          onClose={() => setLogExpenseOpen(false)}
          onSaved={() => {
            setLogExpenseOpen(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
