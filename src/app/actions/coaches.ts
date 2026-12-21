"use server";

import { promises as fs } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/app/actions/admin";
import { COACHES_TABLE, getCoaches, type Coach, type CoachSocial } from "@/lib/coaches";
import { persistErrorMessage } from "@/lib/course-store";
import {
  createSupabaseServiceRoleClient,
  isSupabaseCoursesConfigured,
} from "@/lib/supabase/service";

export type CoachActionResult = { success: true; message?: string } | { success: false; error: string };

const MIGRATION_HELP =
  "The coaches table is not available yet. In Supabase SQL Editor, run supabase/migrations/20261208120000_course_marketing_and_coaches.sql, then try again. See docs/course-catalogue.md.";

function tableMissing(message: string) {
  return /relation|does not exist|schema cache|PGRST205|Could not find the table/i.test(message);
}

async function writeCoachesFile(coaches: Coach[]) {
  const file = path.join(process.cwd(), "data", "coaches.json");
  await fs.writeFile(file, JSON.stringify(coaches, null, 2), "utf8");
}

function readSocials(raw: string): CoachSocial[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const [label, href] = line.split("|").map((part) => part.trim());
      if (!label || !href) return [];
      return [{ label, href }];
    });
}

export async function listCoachesForAdmin(): Promise<Coach[]> {
  await requireAdmin();
  return getCoaches();
}

export async function saveCoach(formData: FormData): Promise<CoachActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const name = String(formData.get("name") ?? "").trim();
    if (!id || !name) return { success: false, error: "Coach id and name are required." };

    const coach: Coach = {
      id,
      name,
      role: String(formData.get("role") ?? "").trim(),
      bio: String(formData.get("bio") ?? "").trim(),
      photoUrl: String(formData.get("photoUrl") ?? "").trim(),
      socials: readSocials(String(formData.get("socials") ?? "")),
    };

    if (isSupabaseCoursesConfigured()) {
      const supabase = createSupabaseServiceRoleClient();
      const { error } = await supabase.from(COACHES_TABLE).upsert(
        {
          id: coach.id,
          name: coach.name,
          role: coach.role || null,
          bio: coach.bio || null,
          photo_url: coach.photoUrl || null,
          socials: coach.socials,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
      if (error) {
        if (tableMissing(error.message)) return { success: false, error: MIGRATION_HELP };
        return { success: false, error: error.message };
      }
    } else if (process.env.VERCEL === "1" || process.env.ACADEMY_WORKER === "1") {
      return { success: false, error: MIGRATION_HELP };
    } else {
      const coaches = await getCoaches();
      const next = coaches.filter((item) => item.id !== coach.id);
      next.push(coach);
      await writeCoachesFile(next.sort((a, b) => a.name.localeCompare(b.name)));
    }

    revalidatePath("/");
    revalidatePath("/courses");
    return { success: true, message: "Coach saved" };
  } catch (error) {
    return { success: false, error: persistErrorMessage(error, "Could not save coach") };
  }
}

export async function deleteCoach(id: string): Promise<CoachActionResult> {
  try {
    await requireAdmin();
    const coachId = id.trim();
    if (!coachId) return { success: false, error: "Missing coach id." };

    if (isSupabaseCoursesConfigured()) {
      const supabase = createSupabaseServiceRoleClient();
      const { error } = await supabase.from(COACHES_TABLE).delete().eq("id", coachId);
      if (error) {
        if (tableMissing(error.message)) return { success: false, error: MIGRATION_HELP };
        return { success: false, error: error.message };
      }
    } else if (process.env.VERCEL === "1" || process.env.ACADEMY_WORKER === "1") {
      return { success: false, error: MIGRATION_HELP };
    } else {
      const coaches = (await getCoaches()).filter((coach) => coach.id !== coachId);
      await writeCoachesFile(coaches);
    }

    revalidatePath("/");
    return { success: true, message: "Coach deleted" };
  } catch (error) {
    return { success: false, error: persistErrorMessage(error, "Could not delete coach") };
  }
}
