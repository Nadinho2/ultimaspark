"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { adminListClients, adminCreateClient } from "@/app/actions/admin";
import type { Client } from "@/lib/supabase/types";

const STATUS_STYLES: Record<Client["status"], string> = {
  active: "border-green-500/40 bg-green-500/10 text-green-500",
  completed: "border-blue-500/40 bg-blue-500/10 text-blue-500",
  paused: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500",
  churned: "border-red-500/40 bg-red-500/10 text-red-500",
};

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-border/40 ${className}`} />;
}

function Badge({ value }: { value: Client["status"] }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        STATUS_STYLES[value] ?? "border-border bg-bg text-text-secondary"
      }`}
    >
      {value}
    </span>
  );
}

function AddClientDialog({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    businessType: "",
    country: "",
    whatsapp: "",
    email: "",
    acquisitionSource: "",
    status: "active" as Client["status"],
    notes: "",
  });

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setError("Client name is required");
      return;
    }
    setError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("businessType", form.businessType.trim());
      formData.append("country", form.country.trim());
      formData.append("whatsapp", form.whatsapp.trim());
      formData.append("email", form.email.trim());
      formData.append("acquisitionSource", form.acquisitionSource);
      formData.append("status", form.status);
      formData.append("notes", form.notes.trim());

      const res = await adminCreateClient(formData);
      if (res.success) {
        onAdded();
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-text-secondary">Name *</label>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Business Type</label>
            <Input value={form.businessType} onChange={(e) => set("businessType", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Country</label>
            <Input value={form.country} onChange={(e) => set("country", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">WhatsApp</label>
            <Input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Email</label>
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Acquisition Source</label>
            <Select value={form.acquisitionSource} onChange={(e) => set("acquisitionSource", e.target.value)}>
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
            <Select value={form.status} onChange={(e) => set("status", e.target.value as Client["status"])}>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="paused">Paused</option>
              <option value="churned">Churned</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-text-secondary">Notes</label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>
        {error && (
          <p className="text-xs text-red-500">
            <span className="font-semibold">Error:</span> {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-primary text-white hover:bg-primary/90" disabled={isPending} onClick={handleSubmit}>
            {isPending ? "Adding..." : "Add Client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ClientsTable() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const data = await adminListClients();
      if (!cancelled) {
        setClients(data);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      !searchQuery || client.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || client.status === statusFilter;
    const matchesSource = !sourceFilter || client.acquisition_source === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div className="min-w-[180px]">
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Search
            </label>
            <Input
              placeholder="Search by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-surface"
            />
          </div>
          <div className="min-w-[140px]">
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Status
            </label>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="paused">Paused</option>
              <option value="churned">Churned</option>
            </Select>
          </div>
          <div className="min-w-[160px]">
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Acquisition Source
            </label>
            <Select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option value="">All</option>
              <option value="referral">Referral</option>
              <option value="cold_outreach">Cold Outreach</option>
              <option value="sparkleads">SparkleAds</option>
              <option value="social">Social</option>
              <option value="inbound">Inbound</option>
            </Select>
          </div>
        </div>
        <Button className="bg-primary text-white hover:bg-primary/90" onClick={() => setAddOpen(true)}>
          + Add Client
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-text-primary font-medium">No clients found</p>
          <p className="text-sm text-text-secondary mt-1">Add your first client to get started</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs font-medium text-text-secondary">Name</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Business Type</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Country</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Acquisition Source</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Status</TableHead>
                <TableHead className="text-xs font-medium text-text-secondary">Date Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow
                  key={client.id}
                  className="border-border hover:bg-bg/50 cursor-pointer"
                  onClick={() => router.push(`/admin/clients/${client.id}`)}
                >
                  <TableCell className="font-medium text-text-primary">{client.name}</TableCell>
                  <TableCell className="text-text-secondary">{client.business_type || "—"}</TableCell>
                  <TableCell className="text-text-secondary">{client.country || "—"}</TableCell>
                  <TableCell className="text-text-secondary">
                    {client.acquisition_source ? client.acquisition_source.replace("_", " ") : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge value={client.status} />
                  </TableCell>
                  <TableCell className="text-text-secondary text-xs">
                    {new Date(client.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {addOpen && (
        <AddClientDialog
          onClose={() => setAddOpen(false)}
          onAdded={() => {
            setAddOpen(false);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
