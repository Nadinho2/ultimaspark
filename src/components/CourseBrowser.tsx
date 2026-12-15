"use client";

import { useMemo, useState } from "react";
import { CourseCard } from "@/components/academy/CourseCard";
import type { CatalogueCourse } from "@/lib/catalogue";

export function CourseBrowser({
  courses,
  showFilters = false,
  initialCategory = "all",
}: {
  courses: CatalogueCourse[];
  showFilters?: boolean;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
