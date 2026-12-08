"use client";

import { useEffect, useState } from "react";
import { deleteCoach, listCoachesForAdmin, saveCoach } from "@/app/actions/coaches";
import type { Coach } from "@/lib/coaches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const empty = { id: "", name: "", role: "", bio: "", photoUrl: "", socials: "" };

export function CoachesManager() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    setCoaches(await listCoachesForAdmin());
  };

  useEffect(() => {
    let cancelled = false;
    listCoachesForAdmin()
      .then((rows) => {
        if (!cancelled) setCoaches(rows);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load coaches.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const onSave = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    const result = await saveCoach(fd);
    setSaving(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setMessage(result.message ?? "Saved");
    setForm(empty);
    await reload();
  };

  const onDelete = async (id: string) => {
    if (!window.confirm(`Delete coach ${id}? Courses that point at this id will show no coach until you pick another.`)) return;
    const result = await deleteCoach(id);
    if (!result.success) {
      setError(result.error);
      return;
    }
    await reload();
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-text-secondary">
        Photos are a URL. This project does not have a Supabase Storage bucket for coach photos. Paste an image link, or leave it blank and the site shows a photo placeholder.
      </p>
      {error ? <p className="rounded-lg border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2 text-sm text-[#134e4a]">{error}</p> : null}
      {message ? <p className="text-sm font-semibold text-primary">{message}</p> : null}

      <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
        <p className="text-sm font-semibold text-text-primary">{form.id ? `Edit ${form.name || form.id}` : "New coach"}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="id, e.g. chibz" className="bg-bg text-sm" />
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="bg-bg text-sm" />
          <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Role" className="bg-bg text-sm" />
          <Input value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="Photo URL" className="bg-bg text-sm" />
        </div>
        <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" className="min-h-20 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm" />
        <textarea value={form.socials} onChange={(e) => setForm({ ...form, socials: e.target.value })} placeholder={"Socials, one per line: Label | https://..."} className="min-h-16 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <Button type="button" disabled={saving} onClick={() => void onSave()} className="bg-primary text-white">
            {saving ? "Saving…" : "Save coach"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setForm(empty)}>
            Clear
          </Button>
        </div>
      </div>

      <ul className="space-y-3">
        {coaches.map((coach) => (
          <li key={coach.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-text-primary">{coach.name}</p>
              <p className="text-sm text-text-secondary">{coach.role || "Role not set"} · id {coach.id}</p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    id: coach.id,
                    name: coach.name,
                    role: coach.role,
                    bio: coach.bio,
                    photoUrl: coach.photoUrl,
                    socials: coach.socials.map((item) => `${item.label} | ${item.href}`).join("\n"),
                  })
                }
              >
                Edit
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => void onDelete(coach.id)}>
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
