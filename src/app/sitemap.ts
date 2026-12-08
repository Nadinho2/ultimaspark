import type { MetadataRoute } from "next";
import courses from "../../data/courses.json";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/courses",
    "/about",
    "/privacy-policy",
    "/start",
    "/agency",
    "/agency/services",
    "/agency/portfolio",
  ];
  const coursePaths = (courses as { slug: string }[])
    .filter((course) => course.slug.trim().length > 0)
    .map((course) => `/courses/${course.slug}`);

  const now = new Date();
  return [...staticPaths, ...coursePaths].map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/" || path.includes("vibe-coding") ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.includes("vibe-coding") ? 0.9 : 0.6,
  }));
}
