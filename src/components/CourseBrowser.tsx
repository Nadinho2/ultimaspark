"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CatalogueCourse } from "@/lib/catalogue";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <p className="text-sm text-text-secondary">
      <span className="font-semibold text-text-primary">{label}: </span>
      {value || "Not set"}
    </p>
  );
}

export function CourseCard({ course }: { course: CatalogueCourse }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {course.category ? (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {course.category}
          </span>
        ) : null}
        {course.level ? (
          <span className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-spark-ink">
            {course.level}
          </span>
        ) : null}
      </div>
      <h3 className="mt-3 text-xl font-bold text-text-primary">{course.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{course.summary}</p>
      <div className="mt-3 space-y-1">
        <Field label="Coach" value={course.coach?.name ?? ""} />
        <Field label="Duration" value={course.duration} />
        <Field label="Format" value={course.format} />
        <p className="text-sm font-semibold text-text-primary">{course.startingPriceLabel}</p>
      </div>
      <Link
        href={`/courses/${course.slug}`}
        className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
      >
        View course
      </Link>
    </article>
  );
}

export function CourseBrowser({
  courses,
  showFilters = false,
}: {
  courses: CatalogueCourse[];
  showFilters?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");

  const categories = useMemo(
    () => [...new Set(courses.map((course) => course.category).filter(Boolean))].sort(),
    [courses],
  );
  const levels = useMemo(
    () => [...new Set(courses.map((course) => course.level).filter(Boolean))].sort(),
    [courses],
  );

  const visible = courses.filter((course) => {
    const haystack = `${course.title} ${course.summary} ${course.category} ${course.level} ${course.coach?.name ?? ""}`.toLowerCase();
    if (query.trim() && !haystack.includes(query.trim().toLowerCase())) return false;
    if (category !== "all" && course.category !== category) return false;
    if (level !== "all" && course.level !== level) return false;
    return true;
  });

  return (
    <div>
      {showFilters ? (
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block font-semibold text-text-primary">Search</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Course, coach, or topic"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-[#0f766e]"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-semibold text-text-primary">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary"
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-semibold text-text-primary">Level</span>
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary"
            >
              <option value="all">All levels</option>
              {levels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-sm text-text-secondary">
          No courses match. Clear the search, or add a published course in the admin dashboard.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
