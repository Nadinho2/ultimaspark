import bundledData from "../../data/coaches.json";
import { promises as fs } from "fs";
import path from "path";
import {
  createSupabaseServiceRoleClient,
  isSupabaseCoursesConfigured,
} from "@/lib/supabase/service";

export const COACHES_TABLE = "UltimaSparkAcademyCoach";

export type CoachSocial = { label: string; href: string };

export type Coach = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  socials: CoachSocial[];
};

type CoachRow = {
  id: string;
  name: string | null;
  role: string | null;
  bio: string | null;
  photo_url: string | null;
  socials: unknown;
};

function asSocials(value: unknown): CoachSocial[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const label = "label" in item && typeof item.label === "string" ? item.label.trim() : "";
    const href = "href" in item && typeof item.href === "string" ? item.href.trim() : "";
    if (!label || !href) return [];
    return [{ label, href }];
  });
}

function fromRow(row: CoachRow): Coach | null {
  const id = row.id?.trim();
  const name = row.name?.trim() ?? "";
  if (!id || !name) return null;
  return {
    id,
    name,
    role: row.role?.trim() ?? "",
    bio: row.bio?.trim() ?? "",
    photoUrl: row.photo_url?.trim() ?? "",
    socials: asSocials(row.socials),
  };
}

async function readCoachesFile(): Promise<Coach[]> {
  try {
    if (process.env.ACADEMY_WORKER === "1") return structuredClone(bundledData) as Coach[];
    const raw = await fs.readFile(path.join(process.cwd(), "data", "coaches.json"), "utf8");
    const parsed = JSON.parse(raw) as Coach[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((coach) => coach?.id && coach?.name);
  } catch {
    return [];
  }
}

async function readCoachesTable(): Promise<Coach[] | null> {
  if (!isSupabaseCoursesConfigured()) return null;
  try {
    const supabase = createSupabaseServiceRoleClient();
    const { data, error } = await supabase
      .from(COACHES_TABLE)
      .select("id, name, role, bio, photo_url, socials")
      .order("name");
    if (error || !data) return null;
    return (data as CoachRow[]).map(fromRow).filter((coach): coach is Coach => coach !== null);
  } catch {
    return null;
  }
}

/** Coaches for public pages. The file is used when the table is missing or empty. */
export async function getCoaches(): Promise<Coach[]> {
  const fromFile = await readCoachesFile();
  const fromTable = await readCoachesTable();
  if (!fromTable || fromTable.length === 0) return fromFile;
  const merged = new Map(fromFile.map((coach) => [coach.id, coach]));
  for (const coach of fromTable) merged.set(coach.id, coach);
  return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function coachSocialsToJson(socials: CoachSocial[]) {
  return socials;
}
