"use server";

import { revalidatePath } from "next/cache";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { Resend } from "resend";
import { render } from "@react-email/render";
import NewVideoAdded from "@/emails/NewVideoAdded";
import * as React from "react";
import {
  extractYouTubeId,
  type Course,
  type CourseWeek,
  type TopicQuizConfig,
} from "@/lib/courses";
import {
  readCourses,
  writeCourses,
  persistErrorMessage,
} from "@/lib/course-store";
import { ADMIN_ROLE_HELP, userHasAdminRole } from "@/lib/admin-role";
import { normalizeEnrolledCourseSlugs } from "@/lib/course-enrollment";
import { createClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";
import type { Client, Job, IncomeEntry, ExpenseEntry, Invoice } from "@/lib/supabase/types";

function supabaseAdmin() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return createSupabaseServiceRoleClient();
  }
  return createClient();
}
import { listAllClerkUsers } from "@/lib/clerk-list-all-users";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

type AdminResult =
  | { success: true; message?: string }
  | { success: false; error: string };

/**
 * Clerk `publicMetadata.enrolledCourses` should be string[], but manual edits or
 * older writes may store comma-separated text; normalize for admin UI.
 */
function enrolledCoursesFromMetadata(raw: unknown): string[] {
  const fromArray = normalizeEnrolledCourseSlugs(raw);
  if (fromArray.length > 0) return fromArray;
  if (typeof raw === "string") {
    const t = raw.trim();
    if (!t) return [];
    if (t.startsWith("[")) {
      try {
        const parsed = JSON.parse(t) as unknown;
        return normalizeEnrolledCourseSlugs(parsed);
      } catch {
        return [];
      }
    }
    return t
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Not authenticated");
  }
  const client = await clerkClient();
  const me = await client.users.getUser(userId);
  if (!userHasAdminRole(me)) {
    throw new Error(`Not authorized. ${ADMIN_ROLE_HELP}`);
  }
  return { client, userId };
}

function findWeekNumberForTopic(course: Course, topicId: string): number {
  const weeks = course.weeksDetail ?? [];
  for (let i = 0; i < weeks.length; i += 1) {
    if ((weeks[i].topics ?? []).some((t) => t.id === topicId)) {
      return i + 1;
    }
  }
  return 1;
}

/** Notify learners (or admin/test in opt-out mode) when a lesson video is published. */
async function notifyEnrolledNewLessonVideo(opts: {
  client: Awaited<ReturnType<typeof clerkClient>>;
  adminUserId: string | null;
  courseSlug: string;
  courseTitle: string;
  week: number;
  youtubeId: string;
  topicId?: string | null;
  videoTitleFallback?: string;
}): Promise<void> {
  if (!resend) return;

  const videoLink = `https://youtube.com/watch?v=${encodeURIComponent(
    opts.youtubeId,
  )}`;
  const videoTitle =
    opts.topicId != null
      ? `New lesson video (${opts.topicId})`
      : (opts.videoTitleFallback ?? `Week ${opts.week}`);

  // Default: email all enrolled learners. Set SEND_VIDEO_EMAILS_TO_ALL=false for admin/test-only.
  const sendToAll = process.env.SEND_VIDEO_EMAILS_TO_ALL !== "false";
  const testEmail = process.env.VIDEO_EMAIL_TEST_TO?.trim() ?? null;

  try {
    if (!sendToAll) {
      const adminUser = opts.adminUserId
        ? await opts.client.users.getUser(opts.adminUserId)
        : null;
      const toEmail =
        testEmail ??
        adminUser?.emailAddresses?.[0]?.emailAddress ??
        adminUser?.primaryEmailAddress?.emailAddress ??
        null;
      const displayName =
        adminUser?.firstName ?? adminUser?.username ?? "Team";
      if (!toEmail) {
        console.warn(
          "[new video email] No recipient: set VIDEO_EMAIL_TEST_TO, ensure admin has an email, or leave SEND_VIDEO_EMAILS_TO_ALL unset (defaults to notifying enrolled learners).",
        );
        return;
      }
      const html = await render(
        React.createElement(NewVideoAdded, {
          name: displayName,
          course: opts.courseTitle,
          week: opts.week,
          videoTitle,
          videoLink,
        }),
      );
      await resend.emails.send({
        from: "UltimaSpark Academy <noreply@ultimaspark.com>",
        to: toEmail,
        subject: `New video in Week ${opts.week} of ${opts.courseTitle}`,
        html,
      });
      return;
    }

    const users = await listAllClerkUsers(opts.client);
    for (const u of users) {
      const enrolled =
        (u.publicMetadata.enrolledCourses as string[] | undefined) ?? [];
      if (!enrolled.includes(opts.courseSlug)) continue;
      const toEmail =
        u.emailAddresses?.[0]?.emailAddress ??
        u.primaryEmailAddress?.emailAddress ??
        null;
      if (!toEmail) continue;
      const displayName = u.firstName ?? u.username ?? "Student";
      const html = await render(
        React.createElement(NewVideoAdded, {
          name: displayName,
          course: opts.courseTitle,
          week: opts.week,
          videoTitle,
          videoLink,
        }),
      );
      try {
        await resend.emails.send({
          from: "UltimaSpark Academy <noreply@ultimaspark.com>",
          to: toEmail,
          subject: `New video in Week ${opts.week} of ${opts.courseTitle}`,
          html,
        });
      } catch (err) {
        console.error(
          `notifyEnrolledNewLessonVideo failed for user ${u.id}:`,
          err,
        );
      }
    }
  } catch (err) {
    console.error("notifyEnrolledNewLessonVideo error:", err);
  }
}

export async function adminListUsers() {
  const { client } = await requireAdmin();
  const users = await listAllClerkUsers(client);

  type AdminUserRow = {
    id: string;
    name: string | null;
    email: string | null;
    role: string | null;
    enrolledCourses: string[];
    enrollmentTypes: Record<string, "subscription" | "cohort" | "one_on_one">;
    cohortAssignments: Record<string, string>;
    pendingEnrollments: {
      courseSlug: string;
      requestedAt: string;
      enrollmentType?: "subscription" | "cohort" | "one_on_one";
    }[];
    progressSummary: Record<string, { completedTopics: number; completedWeeks: number }>;
  };

  const rows: AdminUserRow[] = [];

  for (const u of users) {
    const name =
      [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || null;
    const primaryEmail =
      u.emailAddresses?.[0]?.emailAddress ??
      u.primaryEmailAddress?.emailAddress ??
      null;
    const role =
      (u.publicMetadata.role as string | undefined) ??
      ((u.unsafeMetadata as any)?.role as string | undefined) ??
      null;
    const enrolled = enrolledCoursesFromMetadata(
      u.publicMetadata.enrolledCourses,
    );
    const pending =
      (u.publicMetadata.pendingEnrollments as
        | {
            courseSlug: string;
            requestedAt: string;
            message?: string;
            enrollmentType?: "subscription" | "cohort" | "one_on_one";
          }[]
        | undefined) ?? [];
    const enrollmentTypes =
      (u.publicMetadata.enrollmentTypes as
        | Record<string, "subscription" | "cohort" | "one_on_one">
        | undefined) ?? {};
    const cohortAssignments =
      (u.publicMetadata.cohortAssignments as Record<string, string> | undefined) ?? {};
    const progress =
      (u.publicMetadata.progress as
        | Record<
            string,
            { completedWeeks?: number[]; completedTopics?: string[] }
          >
        | undefined) ?? {};

    const summary: Record<
      string,
      { completedTopics: number; completedWeeks: number }
    > = {};
    for (const [slug, p] of Object.entries(progress)) {
      summary[slug] = {
        completedTopics: p.completedTopics?.length ?? 0,
        completedWeeks: p.completedWeeks?.length ?? 0,
      };
    }

    rows.push({
      id: u.id,
      name,
      email: primaryEmail,
      role: role ?? null,
      enrolledCourses: enrolled,
      enrollmentTypes,
      cohortAssignments,
      pendingEnrollments: pending.map((p) => ({
        courseSlug: p.courseSlug,
        requestedAt: p.requestedAt,
        enrollmentType: p.enrollmentType,
      })),
      progressSummary: summary,
    });
  }

  return rows;
}

export async function removeCourseFromUser(
  userId: string,
  courseSlug: string,
): Promise<AdminResult> {
  try {
    const { client } = await requireAdmin();
    const user = await client.users.getUser(userId);
    const enrolled = enrolledCoursesFromMetadata(
      user.publicMetadata.enrolledCourses,
    );
    const updatedEnrolled = enrolled.filter((c) => c !== courseSlug);

    const progress =
      (user.publicMetadata.progress as Record<string, unknown> | undefined) ??
      {};
    const updatedProgress = { ...progress };
    delete (updatedProgress as any)[courseSlug];

    const enrollmentTypes = {
      ...((user.publicMetadata.enrollmentTypes as
        | Record<string, "subscription" | "cohort" | "one_on_one">
        | undefined) ?? {}),
    };
    delete enrollmentTypes[courseSlug];

    const cohortAssignments = {
      ...((user.publicMetadata.cohortAssignments as
        | Record<string, string>
        | undefined) ?? {}),
    };
    delete cohortAssignments[courseSlug];

    const enrollmentDates = {
      ...((user.publicMetadata.enrollmentDates as
        | Record<string, string>
        | undefined) ?? {}),
    };
    delete enrollmentDates[courseSlug];

    const liveSessionVideos = {
      ...((user.publicMetadata.liveSessionVideos as
        | Record<string, unknown>
        | undefined) ?? {}),
    };
    delete liveSessionVideos[courseSlug];

    const claimedCertificates =
      (user.publicMetadata.claimedCertificates as string[] | undefined) ??
      [];
    const updatedCertificates = claimedCertificates.filter(
      (s) => s !== courseSlug,
    );

    const pendingEnrollments =
      (user.publicMetadata.pendingEnrollments as
        | { courseSlug: string; requestedAt: string }[]
        | undefined) ?? [];
    const updatedPending = pendingEnrollments.filter(
      (p) => p.courseSlug !== courseSlug,
    );

    await client.users.updateUserMetadata(userId, {
      publicMetadata: {
        ...user.publicMetadata,
        enrolledCourses: updatedEnrolled,
        progress: updatedProgress,
        enrollmentTypes,
        cohortAssignments,
        enrollmentDates,
        liveSessionVideos,
        claimedCertificates: updatedCertificates,
        pendingEnrollments: updatedPending,
      },
    });

    revalidatePath("/dashboard");

    return { success: true, message: "Course removed from user" };
  } catch (err) {
    console.error("removeCourseFromUser error", err);
    return { success: false, error: "Failed to remove course" };
  }
}

export async function adminListCourses() {
  await requireAdmin();
  const courses = await readCourses();

  const client = await clerkClient();
  const users = await listAllClerkUsers(client);

  const enrolledCounts: Record<string, number> = {};
  for (const c of courses) {
    enrolledCounts[c.slug] = 0;
  }
  for (const u of users) {
    const enrolled =
      (u.publicMetadata.enrolledCourses as string[] | undefined) ?? [];
    for (const slug of enrolled) {
      if (slug in enrolledCounts) {
        enrolledCounts[slug] += 1;
      }
    }
  }

  return courses.map((c) => ({
    ...c,
    enrolledCount: enrolledCounts[c.slug] ?? 0,
  }));
}

export async function createCourse(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const title = (formData.get("title") as string | null)?.trim();
    let slug = (formData.get("slug") as string | null)?.trim();
    const description = (formData.get("description") as string | null)?.trim() ?? "";
    const weeksStr = (formData.get("weeks") as string | null) ?? "6";
    const weeks = Number.parseInt(weeksStr, 10) || 6;

    if (!title) {
      return { success: false, error: "Title is required" };
    }
    if (!slug) {
      slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    const courses = await readCourses();
    if (courses.some((c) => c.slug === slug)) {
      return { success: false, error: "Course slug already exists" };
    }

    courses.push({
      slug,
      title,
      description,
      weeks,
      summary: description,
      published: true,
      featured: false,
      displayOrder: 100,
    });
    await writeCourses(courses);
    return { success: true, message: "Course created" };
  } catch (err) {
    console.error("createCourse error", err);
    return { success: false, error: persistErrorMessage(err, "Failed to create course") };
  }
}

export async function updateCourse(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const originalSlug = (formData.get("originalSlug") as string | null)?.trim();
    const title = (formData.get("title") as string | null)?.trim();
    const slug = (formData.get("slug") as string | null)?.trim();
    const description =
      (formData.get("description") as string | null)?.trim() ?? "";
    const weeksStr = (formData.get("weeks") as string | null) ?? "6";
    const weeks = Number.parseInt(weeksStr, 10) || 6;

    if (!originalSlug) {
      return { success: false, error: "Missing course identifier" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === originalSlug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }

    const nextSlug = slug && slug.length > 0 ? slug : originalSlug;
    if (nextSlug !== originalSlug && courses.some((c) => c.slug === nextSlug)) {
      return { success: false, error: "New slug already in use" };
    }

    const existing = courses[idx];
    const next: typeof existing = {
      ...existing,
      slug: nextSlug,
      title: title && title.length > 0 ? title : existing.title,
      description,
      weeks,
    };
    if (formData.get("marketing") === "1") {
      const readText = (key: string) => {
        const value = formData.get(key);
        return typeof value === "string" ? value.trim() : "";
      };
      const readMoney = (key: string) => {
        const raw = readText(key).replace(/[^\d]/g, "");
        if (!raw) return null;
        const amount = Number(raw);
        return Number.isFinite(amount) && amount > 0 ? amount : null;
      };
      let faq: { q: string; a: string }[] = [];
      try {
        const parsed = JSON.parse(readText("faq") || "[]") as { q?: string; a?: string }[];
        if (Array.isArray(parsed)) {
          faq = parsed.flatMap((item) => {
            const q = item?.q?.trim() ?? "";
            const a = item?.a?.trim() ?? "";
            return q && a ? [{ q, a }] : [];
          });
        }
      } catch {
        faq = existing.faq ?? [];
      }
      next.summary = readText("summary");
      next.category = readText("category");
      next.level = readText("level");
      next.duration = readText("duration");
      next.format = readText("format");
      next.schedule = readText("schedule");
      next.priceGroupNgn = readMoney("priceGroupNgn");
      next.priceOneOnOneNgn = readMoney("priceOneOnOneNgn");
      next.priceSelfPacedNgn = readMoney("priceSelfPacedNgn");
      next.selfPacedEnabled = formData.get("selfPacedEnabled") === "on";
      next.groupEnabled = formData.get("groupEnabled") === "on";
      next.oneOnOneEnabled = formData.get("oneOnOneEnabled") === "on";
      next.coverImageUrl = readText("coverImageUrl");
      next.displayOrder = Number(readText("displayOrder")) || 100;
      next.coachId = readText("coachId");
      next.audience = readText("audience");
      next.outcomes = readText("outcomes").split("\n").map((line) => line.trim()).filter(Boolean);
      next.faq = faq;
      next.featured = formData.get("featured") === "on";
      next.published = formData.get("published") === "on";
    }
    courses[idx] = next;

    await writeCourses(courses);

    // Note: not renaming users' metadata slugs here for simplicity.
    return { success: true, message: "Course updated" };
  } catch (err) {
    console.error("updateCourse error", err);
    return { success: false, error: persistErrorMessage(err, "Failed to update course") };
  }
}

export async function deleteCourse(slug: string): Promise<AdminResult> {
  try {
    const { client } = await requireAdmin();
    const courses = await readCourses();
    const next = courses.filter((c) => c.slug !== slug);
    await writeCourses(next);

    // Clean up user metadata
    const users = await listAllClerkUsers(client);
    for (const u of users) {
      const enrolled =
        (u.publicMetadata.enrolledCourses as string[] | undefined) ?? [];
      const pending =
        (u.publicMetadata.pendingEnrollments as
          | { courseSlug: string; requestedAt: string; message?: string }[]
          | undefined) ?? [];
      const progress =
        (u.publicMetadata.progress as Record<string, unknown> | undefined) ??
        {};

      const updatedEnrolled = enrolled.filter((c) => c !== slug);
      const updatedPending = pending.filter((p) => p.courseSlug !== slug);
      const updatedProgress = { ...progress };
      delete (updatedProgress as Record<string, unknown>)[slug];

      const enrollmentTypes = {
        ...((u.publicMetadata.enrollmentTypes as
          | Record<string, "subscription" | "cohort" | "one_on_one">
          | undefined) ?? {}),
      };
      delete enrollmentTypes[slug];

      const cohortAssignments = {
        ...((u.publicMetadata.cohortAssignments as
          | Record<string, string>
          | undefined) ?? {}),
      };
      delete cohortAssignments[slug];

      const enrollmentDates = {
        ...((u.publicMetadata.enrollmentDates as
          | Record<string, string>
          | undefined) ?? {}),
      };
      delete enrollmentDates[slug];

      const liveSessionVideos = {
        ...((u.publicMetadata.liveSessionVideos as
          | Record<string, unknown>
          | undefined) ?? {}),
      };
      delete liveSessionVideos[slug];

      const claimedCertificates =
        (u.publicMetadata.claimedCertificates as string[] | undefined) ?? [];
      const updatedCertificates = claimedCertificates.filter((s) => s !== slug);

      await client.users.updateUserMetadata(u.id, {
        publicMetadata: {
          ...u.publicMetadata,
          enrolledCourses: updatedEnrolled,
          pendingEnrollments: updatedPending,
          progress: updatedProgress,
          enrollmentTypes,
          cohortAssignments,
          enrollmentDates,
          liveSessionVideos,
          claimedCertificates: updatedCertificates,
        },
      });
    }

    revalidatePath("/dashboard");

    return { success: true, message: "Course deleted" };
  } catch (err) {
    console.error("deleteCourse error", err);
    return { success: false, error: persistErrorMessage(err, "Failed to delete course") };
  }
}

export async function addCourseVideo(formData: FormData): Promise<AdminResult> {
  try {
    const { client, userId: adminUserId } = await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim();
    const topicId = (formData.get("topicId") as string | null)?.trim();
    const weekStr = (formData.get("week") as string | null) ?? "1";
    const week = Number.parseInt(weekStr, 10) || 1;
    const title =
      (formData.get("title") as string | null)?.trim() ?? `Week ${week}`;
    const youtubeIdInput =
      (formData.get("youtubeId") as string | null)?.trim() ?? "";
    const youtubeId = extractYouTubeId(youtubeIdInput);

    if (!slug || !youtubeId) {
      return { success: false, error: "Slug and YouTube ID are required" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }

    const course = courses[idx];
    const weeksDetail = course.weeksDetail ?? [];
    let updatedByTopic = false;

    // Preferred mode: assign video to a specific topic.
    if (topicId && weeksDetail.length > 0) {
      const updatedWeeks = weeksDetail.map((w) => ({
        ...w,
        topics: (w.topics ?? []).map((t) =>
          t.id === topicId ? { ...t, videoId: youtubeId } : t,
        ),
      }));
      const foundTopic = updatedWeeks.some((w) =>
        (w.topics ?? []).some((t) => t.id === topicId),
      );
      if (foundTopic) {
        courses[idx] = { ...course, weeksDetail: updatedWeeks };
        updatedByTopic = true;
      }
    }

    // Back-compat mode: keep legacy week videos list for older records.
    if (!updatedByTopic) {
      const videos = course.videos ?? [];
      videos.push({ week, title, youtubeId });
      courses[idx] = { ...course, videos };
    }
    await writeCourses(courses);

    await notifyEnrolledNewLessonVideo({
      client,
      adminUserId,
      courseSlug: slug,
      courseTitle: course.title,
      week,
      youtubeId,
      topicId: topicId || null,
      videoTitleFallback: title,
    });

    return { success: true, message: "Video added" };
  } catch (err) {
    console.error("addCourseVideo error", err);
    return { success: false, error: persistErrorMessage(err, "Failed to add video") };
  }
}

export async function removeCourseVideo(
  slug: string,
  youtubeId: string,
): Promise<AdminResult> {
  try {
    await requireAdmin();
    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }

    const course = courses[idx];
    const videos = (course.videos ?? []).filter(
      (v) => v.youtubeId !== youtubeId,
    );
    courses[idx] = { ...course, videos };
    await writeCourses(courses);

    return { success: true, message: "Video removed" };
  } catch (err) {
    console.error("removeCourseVideo error", err);
    return { success: false, error: "Failed to remove video" };
  }
}

export async function updateCourseCurriculum(
  formData: FormData,
): Promise<AdminResult> {
  try {
    await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim();
    const weeksDetailRaw = formData.get("weeksDetail") as string | null;

    if (!slug) {
      return { success: false, error: "Slug is required" };
    }
    if (!weeksDetailRaw) {
      return { success: false, error: "Curriculum payload missing" };
    }

    let weeksDetail: CourseWeek[];
    try {
      weeksDetail = JSON.parse(weeksDetailRaw) as CourseWeek[];
    } catch {
      return { success: false, error: "Invalid curriculum JSON" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }

    const existing = courses[idx];
    courses[idx] = {
      ...existing,
      weeksDetail,
    };

    await writeCourses(courses);
    return { success: true, message: "Curriculum updated" };
  } catch (err) {
    console.error("updateCourseCurriculum error", err);
    return { success: false, error: persistErrorMessage(err, "Failed to update curriculum") };
  }
}

export async function addLiveSessionVideo(formData: FormData): Promise<AdminResult> {
  try {
    const { client } = await requireAdmin();
    const courseSlug = (formData.get("courseSlug") as string | null)?.trim();
    const cohortId = (formData.get("cohortId") as string | null)?.trim();
    const weekKey = (formData.get("weekKey") as string | null)?.trim();
    const topicId = (formData.get("topicId") as string | null)?.trim() || "__general__";
    const youtubeIdInput = (formData.get("youtubeId") as string | null)?.trim();

    if (!courseSlug || !cohortId || !weekKey || !youtubeIdInput) {
      return {
        success: false,
        error: "courseSlug, cohortId, weekKey and youtubeId are required",
      };
    }

    const youtubeId = extractYouTubeId(youtubeIdInput);

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === courseSlug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }
    const course = courses[idx];
    const cohortLiveVideos = course.cohortLiveVideos ?? {};
    const existingCohortVideos = cohortLiveVideos[cohortId] ?? {};
    const currentWeekBucket = existingCohortVideos[weekKey];
    const normalizedWeekBucket: Record<string, string[]> = Array.isArray(currentWeekBucket)
      ? { __general__: currentWeekBucket }
      : (currentWeekBucket ?? {});
    const existingTopicVideos = normalizedWeekBucket[topicId] ?? [];
    if (!existingTopicVideos.includes(youtubeId)) {
      normalizedWeekBucket[topicId] = [...existingTopicVideos, youtubeId];
    }
    courses[idx] = {
      ...course,
      cohortLiveVideos: {
        ...cohortLiveVideos,
        [cohortId]: {
          ...existingCohortVideos,
          [weekKey]: normalizedWeekBucket,
        },
      },
      cohorts: Array.from(new Set([...(course.cohorts ?? []), cohortId])),
    };
    await writeCourses(courses);

    const users = await listAllClerkUsers(client);

    for (const u of users) {
      const enrolledCourses =
        (u.publicMetadata.enrolledCourses as string[] | undefined) ?? [];
      const enrollmentTypes =
        (u.publicMetadata.enrollmentTypes as
          | Record<string, "subscription" | "cohort" | "one_on_one">
          | undefined) ?? {};
      const cohortAssignments =
        (u.publicMetadata.cohortAssignments as Record<string, string> | undefined) ?? {};

      if (!enrolledCourses.includes(courseSlug)) continue;
      if (enrollmentTypes[courseSlug] !== "cohort") continue;
      if (cohortAssignments[courseSlug] !== cohortId) continue;

      const liveSessionVideos =
        (u.publicMetadata.liveSessionVideos as
          | Record<string, Record<string, Record<string, string[]>>>
          | undefined) ?? {};

      const courseVideos = liveSessionVideos[courseSlug] ?? {};
      const cohortVideos = courseVideos[cohortId] ?? {};
      const existingUserWeekVideos = cohortVideos[weekKey];
      const normalizedUserWeekVideos: Record<string, string[]> = Array.isArray(existingUserWeekVideos)
        ? { __general__: existingUserWeekVideos }
        : (existingUserWeekVideos ?? {});
      const existingUserTopicVideos = normalizedUserWeekVideos[topicId] ?? [];
      if (!existingUserTopicVideos.includes(youtubeId)) {
        normalizedUserWeekVideos[topicId] = [...existingUserTopicVideos, youtubeId];
      }

      await client.users.updateUserMetadata(u.id, {
        publicMetadata: {
          ...u.publicMetadata,
          liveSessionVideos: {
            ...liveSessionVideos,
            [courseSlug]: {
              ...courseVideos,
              [cohortId]: {
                ...cohortVideos,
                [weekKey]: normalizedUserWeekVideos,
              },
            },
          },
        },
      });
    }

    return { success: true, message: "Live session video saved for this cohort" };
  } catch (err) {
    console.error("addLiveSessionVideo error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to add live session video"),
    };
  }
}

export async function createCourseCohort(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const courseSlug = (formData.get("courseSlug") as string | null)?.trim();
    const cohortId = (formData.get("cohortId") as string | null)?.trim();
    if (!courseSlug || !cohortId) {
      return { success: false, error: "courseSlug and cohortId are required" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === courseSlug);
    if (idx === -1) {
      return { success: false, error: "Course not found" };
    }

    const course = courses[idx];
    const cohorts = course.cohorts ?? [];
    if (!cohorts.includes(cohortId)) {
      courses[idx] = {
        ...course,
        cohorts: [...cohorts, cohortId],
        cohortLiveVideos: {
          ...(course.cohortLiveVideos ?? {}),
          [cohortId]: (course.cohortLiveVideos ?? {})[cohortId] ?? {},
        },
      };
      await writeCourses(courses);
    }

    return { success: true, message: "Cohort created" };
  } catch (err) {
    console.error("createCourseCohort error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to create cohort"),
    };
  }
}

export async function updateCohortLiveVideo(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const courseSlug = (formData.get("courseSlug") as string | null)?.trim();
    const cohortId = (formData.get("cohortId") as string | null)?.trim();
    const weekKey = (formData.get("weekKey") as string | null)?.trim();
    const topicId = ((formData.get("topicId") as string | null)?.trim() || "__general__");
    const oldYoutubeId = (formData.get("oldYoutubeId") as string | null)?.trim();
    const newYoutubeId = (formData.get("newYoutubeId") as string | null)?.trim();

    if (!courseSlug || !cohortId || !weekKey || !oldYoutubeId || !newYoutubeId) {
      return {
        success: false,
        error: "courseSlug, cohortId, weekKey, oldYoutubeId and newYoutubeId are required",
      };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === courseSlug);
    if (idx === -1) return { success: false, error: "Course not found" };

    const course = courses[idx];
    const cohortLiveVideos = course.cohortLiveVideos ?? {};
    const cohortVideos = cohortLiveVideos[cohortId] ?? {};
    const weekBucket = cohortVideos[weekKey];
    const normalizedWeekBucket: Record<string, string[]> = Array.isArray(weekBucket)
      ? { __general__: weekBucket }
      : (weekBucket ?? {});
    const topicVideos = normalizedWeekBucket[topicId] ?? [];
    const videoIdx = topicVideos.findIndex((v) => v === oldYoutubeId);
    if (videoIdx === -1) return { success: false, error: "Video not found" };
    topicVideos[videoIdx] = newYoutubeId;
    normalizedWeekBucket[topicId] = topicVideos;

    courses[idx] = {
      ...course,
      cohortLiveVideos: {
        ...cohortLiveVideos,
        [cohortId]: {
          ...cohortVideos,
          [weekKey]: normalizedWeekBucket,
        },
      },
    };
    await writeCourses(courses);
    return { success: true, message: "Cohort video updated" };
  } catch (err) {
    console.error("updateCohortLiveVideo error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to update cohort video"),
    };
  }
}

export async function deleteCohortLiveVideo(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const courseSlug = (formData.get("courseSlug") as string | null)?.trim();
    const cohortId = (formData.get("cohortId") as string | null)?.trim();
    const weekKey = (formData.get("weekKey") as string | null)?.trim();
    const topicId = ((formData.get("topicId") as string | null)?.trim() || "__general__");
    const youtubeId = (formData.get("youtubeId") as string | null)?.trim();

    if (!courseSlug || !cohortId || !weekKey || !youtubeId) {
      return { success: false, error: "courseSlug, cohortId, weekKey and youtubeId are required" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === courseSlug);
    if (idx === -1) return { success: false, error: "Course not found" };

    const course = courses[idx];
    const cohortLiveVideos = course.cohortLiveVideos ?? {};
    const cohortVideos = cohortLiveVideos[cohortId] ?? {};
    const weekBucket = cohortVideos[weekKey];
    const normalizedWeekBucket: Record<string, string[]> = Array.isArray(weekBucket)
      ? { __general__: weekBucket }
      : (weekBucket ?? {});
    const topicVideos = normalizedWeekBucket[topicId] ?? [];
    normalizedWeekBucket[topicId] = topicVideos.filter((v) => v !== youtubeId);

    courses[idx] = {
      ...course,
      cohortLiveVideos: {
        ...cohortLiveVideos,
        [cohortId]: {
          ...cohortVideos,
          [weekKey]: normalizedWeekBucket,
        },
      },
    };
    await writeCourses(courses);
    return { success: true, message: "Cohort video deleted" };
  } catch (err) {
    console.error("deleteCohortLiveVideo error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to delete cohort video"),
    };
  }
}

export async function setTopicVideoId(formData: FormData): Promise<AdminResult> {
  try {
    const { client, userId: adminUserId } = await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim();
    const topicId = (formData.get("topicId") as string | null)?.trim();
    const raw = (formData.get("youtubeId") as string | null)?.trim() ?? "";
    const youtubeId = raw ? extractYouTubeId(raw) : "";

    if (!slug || !topicId) {
      return { success: false, error: "slug and topicId are required" };
    }
    if (raw && !youtubeId) {
      return { success: false, error: "Could not parse a valid YouTube ID from that input" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) return { success: false, error: "Course not found" };

    const course = courses[idx];
    const weeksDetail = course.weeksDetail ?? [];

    let oldVideoId: string | undefined;
    for (const w of weeksDetail) {
      const hit = (w.topics ?? []).find((t) => t.id === topicId);
      if (hit) {
        oldVideoId = hit.videoId;
        break;
      }
    }

    let found = false;
    const updatedWeeks = weeksDetail.map((w) => ({
      ...w,
      topics: (w.topics ?? []).map((t) => {
        if (t.id !== topicId) return t;
        found = true;
        if (!youtubeId) {
          const { videoId: _removed, ...rest } = t;
          return rest;
        }
        return { ...t, videoId: youtubeId };
      }),
    }));

    if (!found) {
      return { success: false, error: "Topic not found in curriculum" };
    }

    courses[idx] = { ...course, weeksDetail: updatedWeeks };
    await writeCourses(courses);

    if (youtubeId && youtubeId !== oldVideoId) {
      const weekNum = findWeekNumberForTopic(course, topicId);
      await notifyEnrolledNewLessonVideo({
        client,
        adminUserId,
        courseSlug: slug,
        courseTitle: course.title,
        week: weekNum,
        youtubeId,
        topicId,
      });
    }

    return { success: true, message: "Topic video updated" };
  } catch (err) {
    console.error("setTopicVideoId error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to update topic video"),
    };
  }
}

const QUIZ_OPTION_KEYS = ["a", "b", "c", "d"] as const;

export async function setTopicQuiz(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim();
    const topicId = (formData.get("topicId") as string | null)?.trim();
    const clear = (formData.get("clear") as string | null) === "1";

    if (!slug || !topicId) {
      return { success: false, error: "slug and topicId are required" };
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) return { success: false, error: "Course not found" };

    const course = courses[idx];
    const weeksDetail = course.weeksDetail ?? [];

    if (clear) {
      let foundTopic = false;
      const updatedWeeks = weeksDetail.map((w) => ({
        ...w,
        topics: (w.topics ?? []).map((t) => {
          if (t.id !== topicId) return t;
          foundTopic = true;
          const { topicQuiz: _removed, ...rest } = t;
          return rest;
        }),
      }));
      if (!foundTopic) {
        return { success: false, error: "Topic not found in curriculum" };
      }
      courses[idx] = { ...course, weeksDetail: updatedWeeks };
      await writeCourses(courses);
      return { success: true, message: "Topic quiz removed" };
    }

    const question = (formData.get("question") as string | null)?.trim() ?? "";
    const correctAnswer = (
      (formData.get("correctAnswer") as string | null) ?? "a"
    )
      .trim()
      .toLowerCase()
      .slice(0, 1);

    const labels = QUIZ_OPTION_KEYS.map(
      (k) =>
        (formData.get(`label${k.toUpperCase()}`) as string | null)?.trim() ??
        "",
    );

    if (!question) {
      return { success: false, error: "Quiz question is required" };
    }
    if (!/^[a-d]$/.test(correctAnswer)) {
      return { success: false, error: "Correct answer must be a, b, c, or d" };
    }
    if (labels.some((l) => !l)) {
      return { success: false, error: "All four answer labels are required" };
    }

    const topicQuiz: TopicQuizConfig = {
      question,
      correctAnswer,
      options: QUIZ_OPTION_KEYS.map((value, i) => ({
        value,
        label: labels[i]!,
      })),
    };

    let found = false;
    const updatedWeeks = weeksDetail.map((w) => ({
      ...w,
      topics: (w.topics ?? []).map((t) => {
        if (t.id !== topicId) return t;
        found = true;
        return { ...t, topicQuiz };
      }),
    }));

    if (!found) {
      return { success: false, error: "Topic not found in curriculum" };
    }

    courses[idx] = { ...course, weeksDetail: updatedWeeks };
    await writeCourses(courses);
    return { success: true, message: "Topic quiz saved" };
  } catch (err) {
    console.error("setTopicQuiz error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to save topic quiz"),
    };
  }
}

export async function updateTopicInstructorNotes(
  formData: FormData,
): Promise<AdminResult> {
  try {
    await requireAdmin();
    const slug = (formData.get("slug") as string | null)?.trim();
    const raw = formData.get("notes") as string | null;
    if (!slug) {
      return { success: false, error: "slug is required" };
    }

    let parsed: Record<string, string> = {};
    if (raw && raw.trim().length > 0) {
      try {
        parsed = JSON.parse(raw) as Record<string, string>;
      } catch {
        return { success: false, error: "Invalid notes JSON" };
      }
    }

    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const key = k.trim();
      if (!key) continue;
      const text = typeof v === "string" ? v.trim() : "";
      if (text.length > 0) cleaned[key] = text;
    }

    const courses = await readCourses();
    const idx = courses.findIndex((c) => c.slug === slug);
    if (idx === -1) return { success: false, error: "Course not found" };

    const course = courses[idx];
    courses[idx] = {
      ...course,
      topicInstructorNotes:
        Object.keys(cleaned).length > 0 ? cleaned : undefined,
    };
    await writeCourses(courses);
    return { success: true, message: "Instructor notes saved" };
  } catch (err) {
    console.error("updateTopicInstructorNotes error", err);
    return {
      success: false,
      error: persistErrorMessage(err, "Failed to save instructor notes"),
    };
  }
}

// Clients and Income Tracker Actions
export async function adminListClients(): Promise<Client[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data as Client[];
}

export async function adminCreateClient(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const name = (formData.get("name") as string | null)?.trim();
    const businessType = (formData.get("businessType") as string | null)?.trim() || null;
    const country = (formData.get("country") as string | null)?.trim() || null;
    const whatsapp = (formData.get("whatsapp") as string | null)?.trim() || null;
    const email = (formData.get("email") as string | null)?.trim() || null;
    const acquisitionSource = (formData.get("acquisitionSource") as Client["acquisition_source"]) || null;
    const status = (formData.get("status") as Client["status"]) || "active";
    const notes = (formData.get("notes") as string | null)?.trim() || null;

    if (!name) return { success: false, error: "Client name is required" };

    const supabase = await supabaseAdmin();
    const { error } = await supabase.from("clients").insert([{
      name,
      business_type: businessType,
      country,
      whatsapp,
      email,
      acquisition_source: acquisitionSource,
      status,
      notes,
    }]);

    if (error) throw error;
    revalidatePath("/admin/clients");
    return { success: true, message: "Client created" };
  } catch (err) {
    console.error("adminCreateClient error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to create client" };
  }
}

// Client Detail Actions
export async function adminGetClient(clientId: string): Promise<Client | null> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data as Client | null;
}

export async function adminUpdateClient(clientId: string, formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const name = (formData.get("name") as string | null)?.trim();
    const businessType = (formData.get("businessType") as string | null)?.trim() || null;
    const country = (formData.get("country") as string | null)?.trim() || null;
    const whatsapp = (formData.get("whatsapp") as string | null)?.trim() || null;
    const email = (formData.get("email") as string | null)?.trim() || null;
    const acquisitionSource = (formData.get("acquisitionSource") as Client["acquisition_source"]) || null;
    const status = (formData.get("status") as Client["status"]) || "active";
    const notes = (formData.get("notes") as string | null)?.trim() || null;

    if (!name) return { success: false, error: "Client name is required" };

    const supabase = await supabaseAdmin();
    const { error } = await supabase
      .from("clients")
      .update({
        name,
        business_type: businessType,
        country,
        whatsapp,
        email,
        acquisition_source: acquisitionSource,
        status,
        notes,
      })
      .eq("id", clientId);

    if (error) throw error;
    revalidatePath(`/admin/clients/${clientId}`);
    revalidatePath("/admin/clients");
    return { success: true, message: "Client updated" };
  } catch (err) {
    console.error("adminUpdateClient error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to update client" };
  }
}

// Jobs Actions
export async function adminGetJobs(clientId: string): Promise<Job[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Job[];
}

export async function adminAddJob(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const clientId = (formData.get("clientId") as string)?.trim();
    const title = (formData.get("title") as string)?.trim();
    const description = (formData.get("description") as string | null)?.trim() || null;
    const stackUsed = (formData.get("stackUsed") as string | null)?.trim() || null;
    const startDate = (formData.get("startDate") as string | null) || null;
    const endDate = (formData.get("endDate") as string | null) || null;
    const amount = Number(formData.get("amount") || 0);
    const currency = (formData.get("currency") as Job["currency"]) || "NGN";
    const paymentStatus = (formData.get("paymentStatus") as Job["payment_status"]) || "pending";
    const paymentType = (formData.get("paymentType") as Job["payment_type"]) || null;

    if (!clientId || !title) {
      return { success: false, error: "Client ID and job title are required" };
    }

    const supabase = await supabaseAdmin();
    const { error } = await supabase.from("jobs").insert([{
      client_id: clientId,
      title,
      description,
      stack_used: stackUsed,
      start_date: startDate,
      end_date: endDate,
      amount,
      currency,
      payment_status: paymentStatus,
      payment_type: paymentType,
    }]);

    if (error) throw error;
    revalidatePath(`/admin/clients/${clientId}`);
    return { success: true, message: "Job added" };
  } catch (err) {
    console.error("adminAddJob error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to add job" };
  }
}

// Income Actions
export async function adminGetIncomeEntries(clientId: string): Promise<IncomeEntry[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("income_entries")
    .select("*")
    .eq("client_id", clientId)
    .order("date_received", { ascending: false });
  if (error) throw error;
  return data as IncomeEntry[];
}

export async function adminAddIncomeEntry(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const clientId = (formData.get("clientId") as string)?.trim();
    const jobId = (formData.get("jobId") as string)?.trim() || null;
    const dateReceived = (formData.get("dateReceived") as string)?.trim();
    const amount = Number(formData.get("amount") || 0);
    const currency = (formData.get("currency") as IncomeEntry["currency"]) || "NGN";
    const paymentMethod = (formData.get("paymentMethod") as IncomeEntry["payment_method"]) || null;
    const paymentType = (formData.get("paymentType") as IncomeEntry["payment_type"]) || null;
    const status = (formData.get("status") as IncomeEntry["status"]) || "pending";
    const notes = (formData.get("notes") as string | null)?.trim() || null;

    if (!clientId || !dateReceived || isNaN(amount)) {
      return { success: false, error: "Client ID, date received, and amount are required" };
    }

    const supabase = await supabaseAdmin();
    const { error } = await supabase.from("income_entries").insert([{
      client_id: clientId,
      job_id: jobId,
      date_received: dateReceived,
      amount,
      currency,
      payment_method: paymentMethod,
      payment_type: paymentType,
      status,
      notes,
    }]);

    if (error) throw error;
    revalidatePath(`/admin/clients/${clientId}`);
    return { success: true, message: "Payment logged" };
  } catch (err) {
    console.error("adminAddIncomeEntry error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to log payment" };
  }
}

// Invoices Actions
export async function adminGetInvoices(clientId: string): Promise<Invoice[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("invoices")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Invoice[];
}

export async function adminGetNextInvoiceNumber(): Promise<string> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("invoices")
    .select("invoice_number")
    .order("invoice_number", { ascending: false })
    .limit(1);
  
  if (error) throw error;
  
  let nextNumber = 1;
  
  if (data && data.length > 0) {
    const lastInvoice = data[0];
    const match = lastInvoice.invoice_number.match(/US-(\d+)/);
    if (match && match[1]) {
      nextNumber = parseInt(match[1], 10) + 1;
    }
  }
  
  return `US-${nextNumber.toString().padStart(3, '0')}`;
}

export async function adminUpdateInvoiceStatus(invoiceId: string, status: Invoice["status"]): Promise<AdminResult> {
  try {
    await requireAdmin();
    const supabase = await supabaseAdmin();
    const { error, data } = await supabase
      .from("invoices")
      .update({ status })
      .eq("id", invoiceId)
      .select("client_id");
    
    if (error) throw error;
    
    if (data && data.length > 0) {
      revalidatePath(`/admin/clients/${data[0].client_id}`);
    }
    
    return { success: true, message: "Invoice status updated" };
  } catch (err) {
    console.error("adminUpdateInvoiceStatus error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to update invoice status" };
  }
}

export async function adminAddInvoice(data: {
  clientId: string;
  jobId?: string | null;
  invoiceNumber: string;
  issueDate?: string | null;
  dueDate?: string | null;
  lineItems: { description: string; amount: number }[];
  totalAmount: number;
  currency: Invoice["currency"];
  status?: Invoice["status"];
  bankDetails?: string | null;
}): Promise<AdminResult & { invoiceId?: string }> {
  try {
    await requireAdmin();
    const supabase = await supabaseAdmin();

    const { data: insertedData, error } = await supabase
      .from("invoices")
      .insert([{
        client_id: data.clientId,
        job_id: data.jobId || null,
        invoice_number: data.invoiceNumber,
        issue_date: data.issueDate || null,
        due_date: data.dueDate || null,
        line_items: data.lineItems,
        total_amount: data.totalAmount,
        currency: data.currency,
        status: data.status || "draft",
        bank_details: data.bankDetails || null,
      }])
      .select("id");

    if (error) throw error;

    revalidatePath(`/admin/clients/${data.clientId}`);

    return { 
      success: true, 
      message: "Invoice added", 
      invoiceId: insertedData?.[0]?.id 
    };
  } catch (err) {
    console.error("adminAddInvoice error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to add invoice" };
  }
}

export async function adminUpdateInvoice(data: {
  invoiceId: string;
  clientId: string;
  jobId?: string | null;
  invoiceNumber: string;
  issueDate?: string | null;
  dueDate?: string | null;
  lineItems: { description: string; amount: number }[];
  totalAmount: number;
  currency: Invoice["currency"];
  status?: Invoice["status"];
  bankDetails?: string | null;
}): Promise<AdminResult> {
  try {
    await requireAdmin();
    const supabase = await supabaseAdmin();

    const { error } = await supabase
      .from("invoices")
      .update({
        job_id: data.jobId || null,
        invoice_number: data.invoiceNumber,
        issue_date: data.issueDate || null,
        due_date: data.dueDate || null,
        line_items: data.lineItems,
        total_amount: data.totalAmount,
        currency: data.currency,
        status: data.status || "draft",
        bank_details: data.bankDetails || null,
      })
      .eq("id", data.invoiceId);

    if (error) throw error;

    revalidatePath(`/admin/clients/${data.clientId}`);
    return { success: true, message: "Invoice updated" };
  } catch (err) {
    console.error("adminUpdateInvoice error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to update invoice" };
  }
}

// Finances Page Actions
export async function adminGetAllIncome(): Promise<IncomeEntry[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("income_entries")
    .select("*, clients(id, name)")
    .order("date_received", { ascending: false });
  if (error) throw error;
  return data as IncomeEntry[];
}

export async function adminGetAllExpenses(): Promise<ExpenseEntry[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("expense_entries")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return data as ExpenseEntry[];
}

export async function adminCreateIncomeEntry(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const clientId = (formData.get("clientId") as string)?.trim() || null;
    const jobId = (formData.get("jobId") as string)?.trim() || null;
    const dateReceived = (formData.get("dateReceived") as string)?.trim();
    const amount = Number(formData.get("amount") || 0);
    const currency = (formData.get("currency") as IncomeEntry["currency"]) || "NGN";
    const paymentMethod = (formData.get("paymentMethod") as IncomeEntry["payment_method"]) || null;
    const paymentType = (formData.get("paymentType") as IncomeEntry["payment_type"]) || null;
    const status = (formData.get("status") as IncomeEntry["status"]) || "received";
    const notes = (formData.get("notes") as string | null)?.trim() || null;

    if (!dateReceived || isNaN(amount) || amount <= 0) {
      return { success: false, error: "Date received and a valid amount are required" };
    }

    const supabase = await supabaseAdmin();
    const { error } = await supabase.from("income_entries").insert([{
      client_id: clientId,
      job_id: jobId,
      date_received: dateReceived,
      amount,
      currency,
      payment_method: paymentMethod,
      payment_type: paymentType,
      status,
      notes,
    }]);

    if (error) throw error;
    revalidatePath("/admin/finances");
    if (clientId) revalidatePath(`/admin/clients/${clientId}`);
    return { success: true, message: "Income entry logged" };
  } catch (err) {
    console.error("adminCreateIncomeEntry error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to log income" };
  }
}

export async function adminCreateExpenseEntry(formData: FormData): Promise<AdminResult> {
  try {
    await requireAdmin();
    const date = (formData.get("date") as string)?.trim();
    const category = (formData.get("category") as ExpenseEntry["category"])?.trim();
    const amount = Number(formData.get("amount") || 0);
    const description = (formData.get("description") as string | null)?.trim() || null;

    if (!date || !category || isNaN(amount) || amount <= 0) {
      return { success: false, error: "Date, category, and a valid amount are required" };
    }

    const supabase = await supabaseAdmin();
    const { error } = await supabase.from("expense_entries").insert([{
      date,
      category,
      amount,
      description,
    }]);

    if (error) throw error;
    revalidatePath("/admin/finances");
    return { success: true, message: "Expense entry logged" };
  } catch (err) {
    console.error("adminCreateExpenseEntry error", err);
    return { success: false, error: err instanceof Error ? err.message : "Failed to log expense" };
  }
}

export async function adminGetAllClientsForDropdown(): Promise<{ id: string; name: string }[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name")
    .order("name");
  if (error) throw error;
  return data;
}

export async function adminGetAllJobsForDropdown(clientId?: string): Promise<{ id: string; title: string }[]> {
  await requireAdmin();
  const supabase = await supabaseAdmin();
  let query = supabase.from("jobs").select("id, title").order("title");
  if (clientId) {
    query = query.eq("client_id", clientId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
}


