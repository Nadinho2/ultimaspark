import { clerkClient } from "@clerk/nextjs/server";
import { render } from "@react-email/render";
import { Resend } from "resend";
import * as React from "react";
import WelcomeOnApproval from "@/emails/WelcomeOnApproval";
import { normalizeEnrolledCourseSlugs } from "@/lib/course-enrollment";
import { getCourses } from "@/lib/courses";
import { enrollmentKindFor, type EnrollmentKind, type LearningType } from "@/lib/learning-offers";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/** Grant access using the same Clerk metadata as a manual approval. */
export async function grantCourseAccess(
  clerkUserId: string,
  courseSlug: string,
  learningType: LearningType,
  preferredCohort: string | null,
) {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  const enrolled = normalizeEnrolledCourseSlugs(user.publicMetadata.enrolledCourses);
  const enrollmentDates =
    (user.publicMetadata.enrollmentDates as Record<string, string> | undefined) ?? {};
  const enrollmentTypes =
    (user.publicMetadata.enrollmentTypes as Record<string, EnrollmentKind> | undefined) ?? {};
  const cohortAssignments =
    (user.publicMetadata.cohortAssignments as Record<string, string> | undefined) ?? {};
  const pending =
    (user.publicMetadata.pendingEnrollments as { courseSlug: string }[] | undefined) ?? [];
  const now = new Date().toISOString();
  const kind = enrollmentKindFor(learningType);
  const nextCohorts = { ...cohortAssignments };
  if (kind === "cohort" && preferredCohort) nextCohorts[courseSlug] = preferredCohort;

  await client.users.updateUserMetadata(clerkUserId, {
    publicMetadata: {
      ...user.publicMetadata,
      enrolledCourses: enrolled.includes(courseSlug) ? enrolled : [...enrolled, courseSlug],
      enrollmentDates: { ...enrollmentDates, [courseSlug]: enrollmentDates[courseSlug] ?? now },
      enrollmentTypes: { ...enrollmentTypes, [courseSlug]: kind },
      cohortAssignments: nextCohorts,
      pendingEnrollments: pending.filter((item) => item.courseSlug !== courseSlug),
    },
  });

  if (!resend) return;
  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses?.[0]?.emailAddress;
  if (!email) return;
  try {
    const courseTitle = (await getCourses()).find((course) => course.slug === courseSlug)?.title ?? courseSlug;
    const html = await render(
      React.createElement(WelcomeOnApproval, {
        name: user.firstName ?? user.username ?? "Student",
        course: courseTitle,
      }),
    );
    await resend.emails.send({
      from: "UltimaSpark Academy <noreply@ultimaspark.com>",
      to: email,
      subject: `Welcome to ${courseTitle} – Access Granted!`,
      html,
    });
  } catch (error) {
    console.error("welcome email failed", error);
  }
}
