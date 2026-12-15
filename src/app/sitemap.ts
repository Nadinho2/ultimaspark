import type { MetadataRoute } from "next";
import { getPublishedCourses } from "@/lib/catalogue";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["/", "/courses", "/programme", "/coaches", "/about", "/privacy-policy", "/terms", "/refund-policy", "/start", "/agency", "/agency/services", "/agency/portfolio"];
  const courses = await getPublishedCourses();
  const now = new Date();
  return [
    ...staticPaths.map((path) => ({
      url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: path === "/" || path === "/courses" ? "weekly" as const : "monthly" as const,
      priority: path === "/" ? 1 : 0.6,
    })),
    ...courses.map((course) => ({
      url: `${SITE_URL}/courses/${course.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: course.featured ? 0.9 : 0.7,
    })),
  ];
}
