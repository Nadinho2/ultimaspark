"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import projects, { type PortfolioProject } from "@/../data/portfolio";

// ---------------------------------------------------------------
// Data
// ---------------------------------------------------------------

const CATEGORIES = [
  "All",
  "Client Work",
  "AI & Automation",
  "SaaS & Web Apps",
  "Education",
  "Web3 & Blockchain",
] as const;

type Category = (typeof CATEGORIES)[number];

const STATS = [
  { number: "20+", label: "Projects" },
  { number: "5+", label: "Client Projects" },
  { number: "100+", label: "Students Taught" },
];

// ---------------------------------------------------------------
// Category → colour mapping (academy palette)
// ---------------------------------------------------------------

const CATEGORY_COLORS: Record<string, string> = {
  "Client Work":       "bg-spark text-white",
  "AI & Automation":   "bg-primary text-white",
  "SaaS & Web Apps":   "bg-[#6B21A8] text-white",
  "Education":         "bg-[#D97706] text-white",
  "Web3 & Blockchain": "bg-[#4338CA] text-white",
};

// ---------------------------------------------------------------
// Status badge
// ---------------------------------------------------------------

const STATUS_CONFIG: Record<PortfolioProject["status"], { label: string; dot: string }> = {
  live:          { label: "Live",            dot: "bg-green-400" },
  deployment:    { label: "In Deployment",   dot: "bg-amber-400" },
  "coming-soon": { label: "Coming Soon",     dot: "bg-gray-400" },
};

// ---------------------------------------------------------------
// CategoryFilter — reusable tab strip (with counts)
// ---------------------------------------------------------------

function CategoryFilter({
  categories,
  counts,
  active,
  onChange,
}: {
  categories: readonly string[];
  counts: Record<string, number>;
  active: string;
  onChange: (cat: string) => void;
}) {
  return (
    <div className="mx-auto max-w-6xl">
      <div
        className="flex items-center gap-2 overflow-x-auto px-4 pb-1 md:justify-center md:overflow-visible md:px-0"
        style={{ scrollbarWidth: "none" }}
      >
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              active === cat
                ? "border-spark bg-spark text-white"
                : "border-border bg-surface text-text-secondary hover:border-spark/40 hover:text-text-primary"
            }`}
          >
            {cat}
            {cat === "All" ? ` (${counts.All})` : counts[cat] > 0 ? ` (${counts[cat]})` : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// ProjectCard
// ---------------------------------------------------------------

function ProjectCard({ project }: { project: PortfolioProject }) {
  const catColor = CATEGORY_COLORS[project.category] ?? "bg-muted text-text-secondary";
  const status = STATUS_CONFIG[project.status];

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm transition hover:shadow-md">
      {/* Top row: category badge + status badge */}
      <div className="flex items-center justify-between">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${catColor}`}>
          {project.category}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
          <span className={`inline-block h-2 w-2 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      {/* Project name */}
      <h4 className="mt-4 text-lg font-bold text-text-primary">{project.name}</h4>

      {/* Description */}
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-secondary">
        {project.description}
      </p>

      {/* Tech tags */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium text-text-secondary"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Spacer pushes the button to the bottom */}
      <div className="mt-auto pt-5">
        {project.status === "live" && project.url ? (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-spark hover:text-white"
          >
            View Project &rarr;
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-5 py-2 text-sm font-medium text-text-secondary cursor-not-allowed select-none">
            {status.label}
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Page
// ---------------------------------------------------------------

export default function PortfolioPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  // Pre-compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: projects.length };
    for (const p of projects) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  // Filtered projects
  const filteredProjects = useMemo(
    () =>
      activeCategory === "All"
        ? projects
        : projects.filter((p) => p.category === activeCategory),
    [activeCategory],
  );

  return (
    <>
      {/* ============================================================ */}
      {/* HERO — light academy background                             */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden py-16 text-center sm:py-20 lg:py-28">
        {/* Glow orb — cyan, matching academy home page */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-1/4 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-spark/8 blur-[140px]" />
        </div>

        {/* Back link */}
        <Link
          href="/agency"
          className="inline-flex items-center gap-1 text-sm text-text-secondary transition hover:text-spark"
        >
          <span aria-hidden>&larr;</span> Back to Agency
        </Link>

        {/* Page label */}
        <p className="mt-6 font-mono text-xs font-medium uppercase tracking-[0.25em] text-text-secondary/60">
          Proof of Work
        </p>

        {/* Headline */}
        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
          20+ Projects Shipped
        </h1>

        {/* Subheadline */}
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          From client e-commerce stores to AI automation systems and SaaS
          products &mdash; here&rsquo;s everything we&rsquo;ve built.
        </p>

        {/* Stats row */}
        <div className="mx-auto mt-10 flex max-w-lg flex-wrap items-center justify-center gap-x-10 gap-y-4 sm:gap-x-14">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl font-extrabold text-spark sm:text-3xl">
                {stat.number}
              </p>
              <p className="mt-1 text-sm text-text-secondary">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* FILTER TABS                                                 */}
      {/* ============================================================ */}
      <div className="pb-6">
        <CategoryFilter
          categories={CATEGORIES}
          counts={categoryCounts}
          active={activeCategory}
          onChange={(cat) => setActiveCategory(cat as Category)}
        />
      </div>

      {/* ============================================================ */}
      {/* CARDS SECTION                                               */}
      {/* ============================================================ */}
      <section className="pb-16">
        <div className="mx-auto max-w-6xl">
          {filteredProjects.length === 0 ? (
            <p className="py-16 text-center text-sm text-text-secondary">
              No projects in this category yet.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.name + project.category} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
