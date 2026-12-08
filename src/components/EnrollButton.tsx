"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { formatCohortLabel } from "@/lib/course-public";
import { requestEnrollment } from "@/app/actions/pendingEnrollment";

type EnrollmentType = "subscription" | "cohort";

type EnrollButtonProps = {
  courseSlug: string;
  courseTitle: string;
  enrollment: CourseEnrollmentSnapshot;
  cohorts?: string[];
  className?: string;
};

export function EnrollButton({
  courseSlug,
  courseTitle,
  enrollment,
  cohorts = [],
  className,
}: EnrollButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enrollmentType, setEnrollmentType] = useState<EnrollmentType>("subscription");
  const [preferredCohort, setPreferredCohort] = useState(cohorts[0] ?? "");

  const { isSignedIn, isEnrolled, isPendingApproval } = enrollment;
  const returnPath = pathname || `/courses/${courseSlug}`;
  const redirectQuery = `redirect_url=${encodeURIComponent(returnPath)}`;

  const handleSubmit = () => {
    if (!isSignedIn) {
      router.push(`/sign-up?${redirectQuery}`);
      return;
    }

    if (isEnrolled || isPendingApproval) return;

    setMessage(null);
    setError(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.append("courseSlug", courseSlug);
      formData.append("enrollmentType", enrollmentType);
      if (enrollmentType === "cohort" && preferredCohort.trim()) {
        formData.append("preferredCohort", preferredCohort.trim());
      }

      const result = await requestEnrollment(formData);

      if (result.success) {
        setMessage(
          result.message ??
            "Request sent. We will email you when your seat is confirmed.",
        );
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  };

  if (isEnrolled) {
    return (
      <div className="space-y-3">
        <p className="text-sm font-semibold text-growth">You are enrolled in {courseTitle}.</p>
        <Link
          href="/dashboard"
          className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
        >
          Go to your lessons
        </Link>
      </div>
    );
  }

  if (isPendingApproval) {
    return (
      <div className="rounded-xl border border-spark/40 bg-spark/10 p-4">
        <p className="text-sm font-semibold text-text-primary">Request pending</p>
        <p className="mt-1 text-sm text-text-secondary">
          We have your request for {courseTitle}. Lessons open after the team
          confirms your seat.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-text-primary">
          How do you want to learn?
        </legend>
        <FormatOption
          name="enrollment-type"
          checked={enrollmentType === "subscription"}
          title="Self-paced"
          body="Lesson library in your dashboard. The next week opens when you finish the current one."
          onSelect={() => setEnrollmentType("subscription")}
        />
        <FormatOption
          name="enrollment-type"
          checked={enrollmentType === "cohort"}
          title="Live class"
          body="A cohort with live sessions. Recordings are added to each topic after class."
          onSelect={() => {
            setEnrollmentType("cohort");
            setPreferredCohort((current) => current || cohorts[0] || "");
          }}
        />
      </fieldset>

      {enrollmentType === "cohort" && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-text-primary">Choose a class</p>
          {cohorts.length > 0 ? (
            <div className="space-y-2">
              {cohorts.map((id) => (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text-primary"
                >
                  <input
                    type="radio"
                    name="preferred-cohort"
                    value={id}
                    checked={preferredCohort === id}
                    onChange={() => setPreferredCohort(id)}
                    className="accent-primary"
                  />
                  {formatCohortLabel(id)}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary">
              No dated class is listed yet. Request a live seat and we will place
              you in the next cohort.
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-70"
      >
        {isPending
          ? "Sending request..."
          : isSignedIn
            ? "Request my seat"
            : "Sign up to request a seat"}
      </button>

      {!isSignedIn && (
        <p className="text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link href={`/sign-in?${redirectQuery}`} className="font-semibold text-primary hover:text-spark-ink">
            Sign in
          </Link>
        </p>
      )}

      {message && <p className="text-sm text-growth">{message}</p>}
      {error && <p className="text-sm text-spark-ink">{error}</p>}
    </div>
  );
}

function FormatOption({
  name,
  checked,
  title,
  body,
  onSelect,
}: {
  name: string;
  checked: boolean;
  title: string;
  body: string;
  onSelect: () => void;
}) {
  return (
    <label
      className={cn(
        "block cursor-pointer rounded-xl border px-3 py-3",
        checked ? "border-primary bg-primary/5" : "border-border bg-bg",
      )}
    >
      <span className="flex items-start gap-3">
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onSelect}
          className="mt-1 accent-primary"
        />
        <span>
          <span className="block text-sm font-semibold text-text-primary">{title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-text-secondary">{body}</span>
        </span>
      </span>
    </label>
  );
}
