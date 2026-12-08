import type { Course } from "@/lib/courses";

const MONTH_NAMES: Record<string, string> = {
  jan: "January",
  january: "January",
  feb: "February",
  february: "February",
  mar: "March",
  march: "March",
  apr: "April",
  april: "April",
  may: "May",
  jun: "June",
  june: "June",
  jul: "July",
  july: "July",
  aug: "August",
  august: "August",
  sep: "September",
  sept: "September",
  september: "September",
  oct: "October",
  october: "October",
  nov: "November",
  november: "November",
  dec: "December",
  december: "December",
};

/** Student-facing name for a cohort id stored on the course. */
export function formatCohortLabel(id: string): string {
  const trimmed = id.trim();
  const lower = trimmed.toLowerCase();
  if (MONTH_NAMES[lower]) return `${MONTH_NAMES[lower]} class`;

  const monthYear = lower.match(
    /(january|february|march|april|may|june|july|august|september|october|november|december)\s*(\d{4})/,
  );
  if (monthYear) {
    const month = MONTH_NAMES[monthYear[1]] ?? monthYear[1];
    return `${month} ${monthYear[2]} class`;
  }

  return trimmed.replace(/[-_]+/g, " ");
}

export function courseWeekCount(course: Course): number {
  const detailed = course.weeksDetail?.length ?? 0;
  return detailed > 0 ? detailed : course.weeks;
}

export function countCourseTopics(course: Course): number {
  return (
    course.weeksDetail?.reduce((sum, week) => sum + (week.topics?.length ?? 0), 0) ??
    0
  );
}

export function courseCohorts(course: Course): string[] {
  return (course.cohorts ?? []).map((id) => id.trim()).filter(Boolean);
}
