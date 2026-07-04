import { ClientsTable } from "@/components/admin/ClientsTable";

export const metadata = {
  title: "Clients Admin",
};

export const dynamic = "force-dynamic";

export default function AdminClientsPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-2xl font-bold text-primary">Clients</h2>
        <p className="text-sm text-text-secondary sm:text-base">
          Manage your clients, track jobs, income, and expenses.
        </p>
      </header>
      <ClientsTable />
    </div>
  );
}
