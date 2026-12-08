import { CoachesManager } from "@/components/admin/CoachesManager";

export const metadata = { title: "Coaches" };

export default function AdminCoachesPage() {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-text-primary">Coaches</h2>
      <p className="max-w-2xl text-sm text-text-secondary">
        Create a coach here, then choose that coach on the course&apos;s public page fields. The public site reads this list. If the coaches table has not been created yet, saving on Vercel will tell you which migration to run.
      </p>
      <CoachesManager />
    </section>
  );
}
