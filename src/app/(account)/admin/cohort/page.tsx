import Link from "next/link";
import { adminListUsers } from "@/app/actions/admin";
import { CoursesSection } from "@/components/admin/CoursesSection";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Cohort videos",
};

export default async function AdminCohortPage() {
  let learners: { id: string; name: string; email: string; course: string; cohort: string }[] = [];
  try {
    const users = await adminListUsers();
    learners = users.flatMap((user) =>
      user.enrolledCourses
        .filter((slug) => user.enrollmentTypes[slug] === "cohort")
        .map((slug) => ({
          id: `${user.id}-${slug}`,
          name: user.name ?? "Learner",
          email: user.email ?? "",
          course: slug,
          cohort: user.cohortAssignments[slug] ?? "",
        })),
    );
  } catch {
    learners = [];
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-primary">Learners in a cohort</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Someone who pays for a group cohort is listed here, on the course and cohort they chose.
        </p>
        {learners.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">No cohort learners yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {learners.map((learner) => (
              <li key={learner.id} className="text-text-primary">
                {learner.name} · {learner.email} · {learner.course} · {learner.cohort || "cohort not set"}
              </li>
            ))}
          </ul>
        )}
      </section>
      <header>
        <h2 className="text-xl font-semibold text-primary sm:text-2xl">
          Cohort videos
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">
          Create cohorts per course and publish live session recordings for each
          cohort, week, and topic.
        </p>
        <p className="mt-2 text-xs text-text-secondary">
          Weeks and topics come from the course curriculum — edit those on{" "}
          <Link
            href="/admin/subscription"
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            Subscription videos
          </Link>
          .
        </p>
      </header>

      <Card className="border border-border bg-surface shadow-sm">
        <CardHeader>
          <CardTitle className="text-primary">Cohorts &amp; live recordings</CardTitle>
          <CardDescription className="text-text-secondary">
            Mapped to learner cohort assignments and the Live Session Recordings
            section on the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CoursesSection variant="cohort" />
        </CardContent>
      </Card>
    </div>
  );
}
