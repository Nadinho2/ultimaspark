import { getCoaches, type Coach } from "@/lib/coaches";
import { outlineWeeks, type OutlineWeek } from "@/lib/course-outline";
import { getCourses, type Course, type CourseFaqItem } from "@/lib/courses";
import { optionIsOffered } from "@/lib/learning-offers";
import { formatNaira } from "@/lib/site";

export type CatalogueCourse = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  format: string;
  schedule: string;
  priceGroupNgn: number | null;
  priceOneOnOneNgn: number | null;
  groupEnabled: boolean;
  oneOnOneEnabled: boolean;
  selfPacedEnabled: boolean;
  priceSelfPacedNgn: number | null;
  cohorts: string[];
  startingPriceLabel: string;
  coverImageUrl: string;
  featured: boolean;
  displayOrder: number;
  published: boolean;
  audience: string;
  outcomes: string[];
  faq: CourseFaqItem[];
  coach: Coach | null;
  weeks: OutlineWeek[];
  weekCount: number;
};

function money(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return Math.round(value);
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[^\d.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) return Math.round(parsed);
  }
  return null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function faqItems(value: unknown): CourseFaqItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const q = "q" in item && typeof item.q === "string" ? item.q.trim() : "";
    const a = "a" in item && typeof item.a === "string" ? item.a.trim() : "";
    if (!q || !a) return [];
    return [{ q, a }];
  });
}

function outcomes(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
}

export function startingPriceLabel(group: number | null, oneOnOne: number | null, selfPaced: number | null = null): string {
  const amounts = [group, oneOnOne, selfPaced].filter((amount): amount is number => amount !== null);
  if (amounts.length === 0) return "Ask for price";
  return `From ${formatNaira(Math.min(...amounts))}`;
}

export function toCatalogueCourse(course: Course, coaches: Coach[]): CatalogueCourse {
  const group = money(course.priceGroupNgn);
  const one = money(course.priceOneOnOneNgn);
  const selfPaced = money(course.priceSelfPacedNgn);
  const coachId = text(course.coachId);
  const coach = coachId ? coaches.find((item) => item.id === coachId) ?? null : null;
  const weeks = outlineWeeks(course);
  const written = weeks.filter((week) => week.status !== "empty").length;
  return {
    slug: course.slug,
    title: course.title,
    summary: text(course.summary) || text(course.description),
    description: text(course.description),
    category: text(course.category),
    level: text(course.level),
    duration: text(course.duration) || (course.weeks > 0 ? `${course.weeks} weeks` : ""),
    format: text(course.format),
    schedule: text(course.schedule),
    priceGroupNgn: group,
    priceOneOnOneNgn: one,
    groupEnabled: optionIsOffered(course.groupEnabled, group),
    oneOnOneEnabled: optionIsOffered(course.oneOnOneEnabled, one),
    selfPacedEnabled: optionIsOffered(course.selfPacedEnabled, selfPaced),
    priceSelfPacedNgn: selfPaced,
    cohorts: (course.cohorts ?? []).filter((id) => id.trim().length > 0),
    startingPriceLabel: startingPriceLabel(group, one, selfPaced),
    coverImageUrl: text(course.coverImageUrl),
    featured: course.featured === true,
    displayOrder: typeof course.displayOrder === "number" ? course.displayOrder : 100,
    published: course.published !== false && course.slug.trim().length > 0 && course.title.trim().length > 0,
    audience: text(course.audience),
    outcomes: outcomes(course.outcomes),
    faq: faqItems(course.faq),
    coach,
    weeks,
    weekCount: written > 0 ? written : course.weeks,
  };
}

/** Older courses. Hidden from the public site even if a database row is still there. */
export const RETIRED_COURSE_SLUGS = new Set(["ai-automation", "vibe-coding", "n8n"]);

export async function getPublishedCourses(): Promise<CatalogueCourse[]> {
  const [courses, coaches] = await Promise.all([getCourses(), getCoaches()]);
  return courses
    .map((course) => toCatalogueCourse(course, coaches))
    .filter((course) => course.published && !RETIRED_COURSE_SLUGS.has(course.slug))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
}

/** Homepage cards. Featured courses win. If none are flagged, show the first published ones. */
export function featuredCourses(courses: CatalogueCourse[], limit = 6): CatalogueCourse[] {
  const featured = courses.filter((course) => course.featured);
  const source = featured.length > 0 ? featured : courses;
  return source.slice(0, limit);
}
