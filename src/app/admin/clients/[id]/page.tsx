"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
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
  adminGetClient,
  adminUpdateClient,
  adminGetJobs,
  adminAddJob,
  adminGetIncomeEntries,
  adminAddIncomeEntry,
  adminGetInvoices,
  adminGetNextInvoiceNumber,
  adminAddInvoice,
  adminUpdateInvoiceStatus,
  adminUpdateInvoice,
} from "@/app/actions/admin";
import { jsPDF } from "jspdf";
import type { Client, Job, IncomeEntry, Invoice } from "@/lib/supabase/types";

const CLIENT_STATUS_STYLES: Record<Client["status"], string> = {
  active: "border-green-500/40 bg-green-500/10 text-green-500",
  completed: "border-blue-500/40 bg-blue-500/10 text-blue-500",
  paused: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500",
  churned: "border-red-500/40 bg-red-500/10 text-red-500",
};

const JOB_PAYMENT_STATUS_STYLES: Record<Job["payment_status"], string> = {
  paid: "border-green-500/40 bg-green-500/10 text-green-500",
  part_paid: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500",
  pending: "border-red-500/40 bg-red-500/10 text-red-500",
};

const INVOICE_STATUS_STYLES: Record<Invoice["status"], string> = {
  draft: "border-gray-500/40 bg-gray-500/10 text-gray-500",
  sent: "border-blue-500/40 bg-blue-500/10 text-blue-500",
  paid: "border-green-500/40 bg-green-500/10 text-green-500",
};

const STATUS_BADGE = ({ value, styles }: { value: string; styles: Record<string, string> }) => {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${styles[value]}`}>
      {value.replace("_", " ")}
    </span>
  );
};

const SKELETON = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded bg-border/40 ${className}`} />
);

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const clientId = params.id;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [client, setClient] = useState<Client | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"jobs" | "income" | "invoices">("jobs");

  // Dialog states
  const [editClientOpen, setEditClientOpen] = useState(false);
  const [addJobOpen, setAddJobOpen] = useState(false);
  const [logPaymentOpen, setLogPaymentOpen] = useState(false);
  const [generateInvoiceOpen, setGenerateInvoiceOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load data
  const loadData = async () => {
    setLoading(true);
    const [clientData, jobsData, incomeData, invoicesData] = await Promise.all([
      adminGetClient(clientId),
      adminGetJobs(clientId),
      adminGetIncomeEntries(clientId),
      adminGetInvoices(clientId),
    ]);
    setClient(clientData);
    setJobs(jobsData);
    setIncomeEntries(incomeData);
    setInvoices(invoicesData);
    setLoading(false);
  };

  useEffect(() => {
    if (clientId) {
      loadData();
    }
  }, [clientId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <SKELETON className="h-6 w-20" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-6 space-y-4">
          <SKELETON className="h-8 w-64" />
          <div className="grid grid-cols-2 gap-4">
            <SKELETON className="h-16" />
            <SKELETON className="h-16" />
            <SKELETON className="h-16" />
            <SKELETON className="h-16" />
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-text-primary font-medium">Client not found</p>
        <Link href="/admin/clients" className="mt-4 inline-block text-primary hover:underline">
          Back to clients
        </Link>
      </div>
    );
  }

  const totalIncome = incomeEntries
    .filter((e) => e.status === "received")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => router.back()}>
            ← Back
          </Button>
          <h1 className="text-2xl font-bold text-text-primary">{client.name}</h1>
        </div>
        <Button onClick={() => setEditClientOpen(true)}>Edit</Button>
      </div>

      {/* Client Info Card */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Business Type</p>
            <p className="text-text-primary">{client.business_type || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Country</p>
            <p className="text-text-primary">{client.country || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">WhatsApp</p>
            <p className="text-text-primary">{client.whatsapp || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Email</p>
            <p className="text-text-primary">{client.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Acquisition Source</p>
            <p className="text-text-primary">
              {client.acquisition_source ? client.acquisition_source.replace("_", " ") : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Status</p>
            <STATUS_BADGE value={client.status} styles={CLIENT_STATUS_STYLES} />
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Date Added</p>
            <p className="text-text-primary">{new Date(client.created_at).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Notes</p>
            <p className="text-text-primary">{client.notes || "—"}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-4">
          {(["jobs", "income", "invoices"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "text-primary border-b-2 border-primary"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="rounded-xl border border-border bg-surface p-6">
        {activeTab === "jobs" && (
          <JobsTab
            jobs={jobs}
            onAddJob={() => setAddJobOpen(true)}
            refresh={loadData}
            clientId={clientId}
          />
        )}
        {activeTab === "income" && (
          <IncomeTab
            incomeEntries={incomeEntries}
            totalIncome={totalIncome}
            onLogPayment={() => setLogPaymentOpen(true)}
            refresh={loadData}
            clientId={clientId}
            jobs={jobs}
          />
        )}
        {activeTab === "invoices" && (
          <InvoicesTab
            invoices={invoices}
            onGenerateInvoice={() => {
              setSelectedInvoice(null);
              setGenerateInvoiceOpen(true);
            }}
            onViewInvoice={(invoice) => {
              setSelectedInvoice(invoice);
              setGenerateInvoiceOpen(true);
            }}
            refresh={loadData}
            clientId={clientId}
          />
        )}
      </div>

      {/* Edit Client Dialog */}
      {editClientOpen && (
        <EditClientDialog
          client={client}
          onClose={() => setEditClientOpen(false)}
          onSave={async (formData) => {
            setError(null);
            startTransition(async () => {
              const result = await adminUpdateClient(clientId, formData);
              if (result.success) {
                setEditClientOpen(false);
                await loadData();
              } else {
                setError(result.error);
              }
            });
          }}
          isPending={isPending}
          error={error}
        />
      )}

      {/* Add Job Dialog */}
      {addJobOpen && (
        <AddJobDialog
          clientId={clientId}
          onClose={() => setAddJobOpen(false)}
          onSave={async (formData) => {
            setError(null);
            startTransition(async () => {
              const result = await adminAddJob(formData);
              if (result.success) {
                setAddJobOpen(false);
                await loadData();
              } else {
                setError(result.error);
              }
            });
          }}
          isPending={isPending}
          error={error}
        />
      )}

      {/* Log Payment Dialog */}
      {logPaymentOpen && (
        <LogPaymentDialog
          clientId={clientId}
          jobs={jobs}
          onClose={() => setLogPaymentOpen(false)}
          onSave={async (formData) => {
            setError(null);
            startTransition(async () => {
              const result = await adminAddIncomeEntry(formData);
              if (result.success) {
                setLogPaymentOpen(false);
                await loadData();
              } else {
                setError(result.error);
              }
            });
          }}
          isPending={isPending}
          error={error}
        />
      )}

      {/* Generate Invoice Dialog */}
      {generateInvoiceOpen && (
        <GenerateInvoiceDialog
          clientId={clientId}
          client={client}
          jobs={jobs}
          existingInvoice={selectedInvoice}
          onClose={() => {
            setGenerateInvoiceOpen(false);
            setSelectedInvoice(null);
          }}
          refresh={loadData}
        />
      )}
    </div>
  );
}

function JobsTab({
  jobs,
  onAddJob,
}: {
  jobs: Job[];
  onAddJob: () => void;
  refresh: () => void;
  clientId: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-text-primary">Jobs</h2>
        <Button onClick={onAddJob}>+ Add Job</Button>
      </div>
      {jobs.length === 0 ? (
        <div className="rounded-lg border border-border p-6 text-center">
          <p className="text-text-primary font-medium">No jobs yet</p>
          <p className="text-sm text-text-secondary mt-1">Add a job to get started</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs font-medium text-text-secondary">Job Title</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Amount</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Payment Status</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Start Date</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">End Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job.id} className="border-border">
                  <TableCell className="font-medium text-text-primary">{job.title}</TableCell>
                  <TableCell className="text-text-primary">
                    {job.currency} {Number(job.amount).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <STATUS_BADGE value={job.payment_status} styles={JOB_PAYMENT_STATUS_STYLES} />
                  </TableCell>
                  <TableCell className="text-text-secondary">
                    {job.start_date ? new Date(job.start_date).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-text-secondary">
                    {job.end_date ? new Date(job.end_date).toLocaleDateString() : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function IncomeTab({
  incomeEntries,
  totalIncome,
  onLogPayment,
  jobs,
  clientId,
}: {
  incomeEntries: IncomeEntry[];
  totalIncome: number;
  onLogPayment: () => void;
  refresh: () => void;
  clientId: string;
  jobs: Job[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Income</h2>
          <p className="text-sm text-text-secondary">
            Total Received: <span className="text-primary font-semibold">NGN {totalIncome.toLocaleString()}</span>
          </p>
        </div>
        <Button onClick={onLogPayment}>+ Log Payment</Button>
      </div>
      {incomeEntries.length === 0 ? (
        <div className="rounded-lg border border-border p-6 text-center">
          <p className="text-text-primary font-medium">No payments yet</p>
          <p className="text-sm text-text-secondary mt-1">Log a payment to get started</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs font-medium text-text-secondary">Date Received</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Amount</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Currency</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Payment Method</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Payment Type</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incomeEntries.map((entry) => (
                <TableRow key={entry.id} className="border-border">
                  <TableCell className="text-text-primary">
                    {new Date(entry.date_received).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-text-primary">
                    {entry.currency} {Number(entry.amount).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-text-secondary">{entry.currency}</TableCell>
                  <TableCell className="text-text-secondary">
                    {entry.payment_method ? entry.payment_method.replace("_", " ") : "—"}
                  </TableCell>
                  <TableCell className="text-text-secondary">
                    {entry.payment_type ? entry.payment_type.replace("_", " ") : "—"}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      entry.status === "received"
                        ? "border-green-500/40 bg-green-500/10 text-green-500"
                        : entry.status === "pending"
                          ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-500"
                          : "border-red-500/40 bg-red-500/10 text-red-500"
                    }`}>
                      {entry.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function InvoicesTab({
  invoices,
  onGenerateInvoice,
  onViewInvoice,
}: {
  invoices: Invoice[];
  onGenerateInvoice: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  refresh: () => void;
  clientId: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-text-primary">Invoices</h2>
        <Button onClick={onGenerateInvoice}>Generate Invoice</Button>
      </div>
      {invoices.length === 0 ? (
        <div className="rounded-lg border border-border p-6 text-center">
          <p className="text-text-primary font-medium">No invoices yet</p>
          <p className="text-sm text-text-secondary mt-1">Generate an invoice to get started</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs font-medium text-text-secondary">Invoice Number</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Issue Date</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Due Date</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Total Amount</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Status</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id} className="border-border">
                  <TableCell className="font-medium text-text-primary">{invoice.invoice_number}</TableCell>
                  <TableCell className="text-text-secondary">
                    {invoice.issue_date ? new Date(invoice.issue_date).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-text-secondary">
                    {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-text-primary">
                    {invoice.currency} {Number(invoice.total_amount).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <STATUS_BADGE value={invoice.status} styles={INVOICE_STATUS_STYLES} />
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={() => onViewInvoice(invoice)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function EditClientDialog({
  client,
  onClose,
  onSave,
  isPending,
  error,
}: {
  client: Client;
  onClose: () => void;
  onSave: (formData: FormData) => void;
  isPending: boolean;
  error: string | null;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSave(new FormData(e.currentTarget));
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Name</label>
              <Input name="name" defaultValue={client.name} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Business Type</label>
              <Input name="businessType" defaultValue={client.business_type || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Country</label>
              <Input name="country" defaultValue={client.country || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">WhatsApp</label>
              <Input name="whatsapp" defaultValue={client.whatsapp || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Email</label>
              <Input name="email" type="email" defaultValue={client.email || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Acquisition Source</label>
              <Select name="acquisitionSource" defaultValue={client.acquisition_source || ""}>
                <option value="">Select...</option>
                <option value="referral">Referral</option>
                <option value="cold_outreach">Cold Outreach</option>
                <option value="sparkleads">SparkleAds</option>
                <option value="social">Social</option>
                <option value="inbound">Inbound</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Status</label>
              <Select name="status" defaultValue={client.status}>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
                <option value="churned">Churned</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Notes</label>
              <Textarea name="notes" defaultValue={client.notes || ""} />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddJobDialog({
  clientId,
  onClose,
  onSave,
  isPending,
  error,
}: {
  clientId: string;
  onClose: () => void;
  onSave: (formData: FormData) => void;
  isPending: boolean;
  error: string | null;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("clientId", clientId);
    onSave(formData);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Job</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Job Title *</label>
              <Input name="title" required />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Description</label>
              <Textarea name="description" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Stack Used</label>
              <Input name="stackUsed" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Start Date</label>
              <Input name="startDate" type="date" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">End Date</label>
              <Input name="endDate" type="date" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Amount</label>
              <Input name="amount" type="number" step="0.01" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
              <Select name="currency" defaultValue="NGN">
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Status</label>
              <Select name="paymentStatus" defaultValue="pending">
                <option value="pending">Pending</option>
                <option value="part_paid">Part Paid</option>
                <option value="paid">Paid</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Type</label>
              <Select name="paymentType">
                <option value="">Select...</option>
                <option value="full">Full</option>
                <option value="deposit">Deposit</option>
                <option value="balance">Balance</option>
                <option value="retainer">Retainer</option>
              </Select>
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Adding..." : "Add Job"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function LogPaymentDialog({
  clientId,
  jobs,
  onClose,
  onSave,
  isPending,
  error,
}: {
  clientId: string;
  jobs: Job[];
  onClose: () => void;
  onSave: (formData: FormData) => void;
  isPending: boolean;
  error: string | null;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("clientId", clientId);
    onSave(formData);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Payment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Date Received *</label>
              <Input name="dateReceived" type="date" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Amount *</label>
              <Input name="amount" type="number" step="0.01" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
              <Select name="currency" defaultValue="NGN">
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Method</label>
              <Select name="paymentMethod">
                <option value="">Select...</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="paystack">Paystack</option>
                <option value="cash">Cash</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Payment Type</label>
              <Select name="paymentType">
                <option value="">Select...</option>
                <option value="full">Full</option>
                <option value="deposit">Deposit</option>
                <option value="balance">Balance</option>
                <option value="retainer">Retainer</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Status</label>
              <Select name="status" defaultValue="received">
                <option value="received">Received</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Link to Job</label>
              <Select name="jobId">
                <option value="">Select...</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>{job.title}</option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">Notes</label>
              <Textarea name="notes" />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Logging..." : "Log Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function GenerateInvoiceDialog({
  clientId,
  client,
  jobs,
  existingInvoice,
  onClose,
  refresh,
}: {
  clientId: string;
  client: Client;
  jobs: Job[];
  existingInvoice: Invoice | null;
  onClose: () => void;
  refresh: () => void;
}) {
  const isEditing = !!existingInvoice;

  const [invoiceNumber, setInvoiceNumber] = useState(existingInvoice?.invoice_number ?? "");
  const [invoiceLoading, setInvoiceLoading] = useState(!isEditing);
  const [issueDate, setIssueDate] = useState(existingInvoice?.issue_date ?? "");
  const [dueDate, setDueDate] = useState(existingInvoice?.due_date ?? "");
  const [currency, setCurrency] = useState<"NGN" | "USD">((existingInvoice?.currency as "NGN" | "USD") ?? "NGN");
  const [bankDetails, setBankDetails] = useState(existingInvoice?.bank_details ?? "");
  const [lineItems, setLineItems] = useState<{ description: string; amount: number }[]>(
    existingInvoice?.line_items?.length
      ? existingInvoice.line_items.map((li: { description: string; amount: number }) => ({
          description: li.description,
          amount: Number(li.amount),
        }))
      : [{ description: "", amount: 0 }]
  );
  const [selectedJobId, setSelectedJobId] = useState<string | null>(existingInvoice?.job_id ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedInvoiceId, setSavedInvoiceId] = useState<string | null>(existingInvoice?.id ?? null);
  const [error, setError] = useState<string | null>(null);

  // Initialize invoice number on mount (only for new invoices)
  useEffect(() => {
    if (isEditing) {
      setInvoiceLoading(false);
      return;
    }
    const init = async () => {
      try {
        const nextNum = await adminGetNextInvoiceNumber();
        setInvoiceNumber(nextNum);
      } catch (err) {
        console.error(err);
        // Fallback: generate a timestamp-based number
        setInvoiceNumber(`US-${Date.now().toString().slice(-6)}`);
      } finally {
        setInvoiceLoading(false);
      }
    };
    init();
  }, []);

  // Auto-populate from selected job
  useEffect(() => {
    if (selectedJobId) {
      const job = jobs.find((j) => j.id === selectedJobId);
      if (job) {
        setLineItems([{ description: job.title, amount: Number(job.amount) }]);
        setCurrency(job.currency);
      }
    }
  }, [selectedJobId, jobs]);

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { description: "", amount: 0 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    const newItems = lineItems.filter((_, i) => i !== index);
    setLineItems(newItems);
  };

  const handleLineItemChange = (index: number, field: "description" | "amount", value: string | number) => {
    const newItems = [...lineItems];
    if (field === "description") {
      newItems[index].description = value as string;
    } else {
      newItems[index].amount = Number(value) || 0;
    }
    setLineItems(newItems);
  };

  const totalAmount = lineItems.reduce((sum, item) => sum + Number(item.amount), 0);

  const doSaveInvoice = async (): Promise<string | null> => {
    setIsSaving(true);
    setError(null);
    try {
      const payload = {
        clientId,
        jobId: selectedJobId,
        invoiceNumber,
        issueDate: issueDate || null,
        dueDate: dueDate || null,
        lineItems,
        totalAmount,
        currency,
        status: "draft" as const,
        bankDetails: bankDetails || null,
      };

      if (isEditing && savedInvoiceId) {
        const result = await adminUpdateInvoice({
          invoiceId: savedInvoiceId,
          ...payload,
        });
        if (result.success) {
          refresh();
          return savedInvoiceId;
        } else {
          setError(result.error);
          return null;
        }
      } else {
        const result = await adminAddInvoice(payload);
        if (result.success) {
          const newId = result.invoiceId || null;
          setSavedInvoiceId(newId);
          refresh();
          return newId;
        } else {
          setError(result.error);
          return null;
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to save invoice");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveInvoice = () => {
    doSaveInvoice();
  };

  const handleDownloadPDF = () => {
    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = 210;
      const margin = 15;
      let y = 0;

      // ── Header Bar ──
      pdf.setFillColor(13, 27, 94); // Deep Navy #0D1B5E
      pdf.rect(0, 0, pageW, 32, "F");
      pdf.setTextColor(0, 201, 177); // Cyan #00C9B1
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.text("UltimaSpark Agency", margin, 14);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(200, 200, 200);
      pdf.text("AI Automation for Sellers", margin, 22);

      y = 40;

      // ── Invoice To / Invoice # ──
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "bold");
      pdf.text("INVOICE TO:", margin, y);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(40, 40, 40);
      pdf.setFontSize(12);
      pdf.text(client.name, margin, y + 6);
      pdf.setFontSize(9);
      pdf.setTextColor(100, 100, 100);
      if (client.email) pdf.text(client.email, margin, y + 11);
      if (client.whatsapp) pdf.text(client.whatsapp, margin, y + 16);

      // Right side: Invoice Number
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "bold");
      pdf.text("INVOICE #", pageW - margin, y, { align: "right" });
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(40, 40, 40);
      pdf.setFontSize(14);
      pdf.text(invoiceNumber || "—", pageW - margin, y + 7, { align: "right" });
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100, 100, 100);
      if (issueDate) {
        pdf.text(`Issued: ${new Date(issueDate).toLocaleDateString()}`, pageW - margin, y + 13, { align: "right" });
      }
      if (dueDate) {
        pdf.text(`Due: ${new Date(dueDate).toLocaleDateString()}`, pageW - margin, y + 18, { align: "right" });
      }

      y = Math.max(y + (client.email || client.whatsapp ? 24 : 16), y + 24);

      // ── Line Items Table ──
      const colDescX = margin;
      const colAmtX = pageW - margin;
      const tableTop = y + 4;

      pdf.setDrawColor(220, 220, 220);
      pdf.setLineWidth(0.3);
      pdf.line(margin, tableTop, pageW - margin, tableTop);

      pdf.setTextColor(100, 100, 100);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.text("DESCRIPTION", colDescX, tableTop + 6);
      pdf.text("AMOUNT", colAmtX, tableTop + 6, { align: "right" });

      pdf.line(margin, tableTop + 8, pageW - margin, tableTop + 8);

      let rowY = tableTop + 14;
      const validItems = lineItems.filter((li) => li.description.trim() || li.amount > 0);

      if (validItems.length === 0) {
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(150, 150, 150);
        pdf.text("No line items", colDescX, rowY);
        rowY += 8;
      } else {
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(50, 50, 50);
        pdf.setFontSize(9);
        for (const item of validItems) {
          pdf.text(item.description || "—", colDescX, rowY);
          pdf.text(`${currency} ${Number(item.amount).toLocaleString()}`, colAmtX, rowY, { align: "right" });
          rowY += 7;
        }
      }

      // ── Totals ──
      rowY += 2;
      pdf.setDrawColor(220, 220, 220);
      pdf.line(margin, rowY, pageW - margin, rowY);
      rowY += 7;

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(50, 50, 50);
      pdf.setFontSize(9);
      pdf.text("SUBTOTAL:", colAmtX - 35, rowY, { align: "right" });
      pdf.text(`${currency} ${totalAmount.toLocaleString()}`, colAmtX, rowY, { align: "right" });
      rowY += 7;

      pdf.setFontSize(12);
      pdf.text("TOTAL:", colAmtX - 35, rowY, { align: "right" });
      pdf.text(`${currency} ${totalAmount.toLocaleString()}`, colAmtX, rowY, { align: "right" });

      // ── Bank Details ──
      if (bankDetails.trim()) {
        rowY += 14;
        pdf.setDrawColor(220, 220, 220);
        pdf.line(margin, rowY, pageW - margin, rowY);
        rowY += 7;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);
        pdf.text("PAYMENT DETAILS", margin, rowY);
        rowY += 6;
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(50, 50, 50);
        pdf.setFontSize(8);
        const lines = pdf.splitTextToSize(bankDetails, pageW - margin * 2);
        pdf.text(lines, margin, rowY);
      }

      // ── Footer ──
      pdf.setFont("helvetica", "italic");
      pdf.setFontSize(7);
      pdf.setTextColor(150, 150, 150);
      pdf.text("Thank you for your business • UltimaSpark Agency", pageW / 2, 285, { align: "center" });

      pdf.save(`${invoiceNumber || "invoice"}_${client.name.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error(err);
      setError("Failed to download PDF. Check console for details.");
    }
  };

  const handleMarkAsSent = async () => {
    const invId = savedInvoiceId || (await doSaveInvoice());
    if (invId) {
      await adminUpdateInvoiceStatus(invId, "sent");
      refresh();
    }
  };

  const handleMarkAsPaid = async () => {
    const invId = savedInvoiceId || (await doSaveInvoice());
    if (invId) {
      await adminUpdateInvoiceStatus(invId, "paid");
      refresh();
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Invoice" : "Generate Invoice"}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
          {/* Left Panel: Invoice Form */}
          <div className="space-y-4">
            {error && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Invoice Number</label>
              <Input
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder={invoiceLoading ? "Generating..." : "US-001"}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Link to Job</label>
              <Select
                value={selectedJobId || ""}
                onChange={(e) => setSelectedJobId(e.target.value || null)}
              >
                <option value="">None</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>{job.title}</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Issue Date</label>
                <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Due Date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
              <Select value={currency} onChange={(e) => setCurrency(e.target.value as "NGN" | "USD")}>
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </Select>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-medium text-text-secondary">Line Items</label>
                <Button size="sm" variant="outline" onClick={handleAddLineItem}>
                  + Add Row
                </Button>
              </div>
              {lineItems.map((item, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => handleLineItemChange(index, "description", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) => handleLineItemChange(index, "amount", e.target.value)}
                    className="w-40"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveLineItem(index)}
                    disabled={lineItems.length <= 1}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Bank Details</label>
              <Textarea
                value={bankDetails}
                onChange={(e) => setBankDetails(e.target.value)}
                placeholder="Enter bank account details..."
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={handleSaveInvoice} disabled={isSaving}>
                {isSaving ? "Saving..." : isEditing ? "Update Invoice" : "Save Invoice"}
              </Button>
              <Button onClick={handleDownloadPDF} variant="secondary">
                Download PDF
              </Button>
              <Button onClick={handleMarkAsSent} variant="outline">
                Mark as Sent
              </Button>
              <Button onClick={handleMarkAsPaid} variant="outline" className="border-green-500 text-green-500">
                Mark as Paid
              </Button>
            </div>
          </div>

          {/* Right Panel: Live Invoice Preview */}
          <div className="bg-white rounded-lg border shadow-sm">
            <div className="p-8">
              {/* Header */}
              <div className="bg-[#0D1B5E] text-white p-6 rounded-t-lg mb-6">
                <h1 className="text-2xl font-bold text-[#00C9B1]">UltimaSpark Agency</h1>
                <p className="text-sm text-gray-200 mt-1">AI Automation for Sellers</p>
              </div>

              {/* Invoice Metadata */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Invoice To:</h3>
                  <p className="font-medium text-gray-800 mt-1">{client.name}</p>
                  {client.email && <p className="text-sm text-gray-600">{client.email}</p>}
                  {client.whatsapp && <p className="text-sm text-gray-600">{client.whatsapp}</p>}
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Invoice #</p>
                  <p className="text-xl font-bold text-gray-800">{invoiceNumber}</p>
                  {issueDate && (
                    <p className="text-sm text-gray-600 mt-1">
                      Issued: {new Date(issueDate).toLocaleDateString()}
                    </p>
                  )}
                  {dueDate && (
                    <p className="text-sm text-gray-600">
                      Due: {new Date(dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <div className="mb-8">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-sm font-semibold text-gray-600">Description</th>
                      <th className="text-right py-2 text-sm font-semibold text-gray-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 text-gray-700">{item.description || "—"}</td>
                        <td className="py-2 text-right text-gray-700">
                          {currency} {Number(item.amount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end mb-8">
                <div className="w-48">
                  <div className="flex justify-between py-1">
                    <span className="font-semibold text-gray-700">Subtotal:</span>
                    <span className="text-gray-700">{currency} {totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 border-t border-gray-200 mt-1 pt-2">
                    <span className="text-lg font-bold text-gray-800">Total:</span>
                    <span className="text-lg font-bold text-gray-800">{currency} {totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Bank Details */}
              {bankDetails && (
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Payment Details</h4>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{bankDetails}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
