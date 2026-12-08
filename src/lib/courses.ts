import { overlayMarketingColumns, readCourses as readCoursesFromStore } from "@/lib/course-store";

/** Per-topic quiz on the learner dashboard (optional; falls back to generic template). */
export type TopicQuizConfig = {
  question: string;
  options: { value: string; label: string }[];
  /** Correct MCQ value, typically a–d */
  correctAnswer: string;
};

export type CourseTopic = {
  id: string;
  title: string;
  videoId?: string;
  /** Custom topic check-in quiz; omit to use default copy + topic-quiz-overrides.json for answer. */
  topicQuiz?: TopicQuizConfig;
  subtopics?: string[];
  bullets?: string[];
};

export type CourseWeek = {
  title: string;
  summary?: string;
  topics: CourseTopic[];
};

export type CourseVideo = {
  week: number;
  title: string;
  youtubeId: string;
};

export type CourseFaqItem = { q: string; a: string };

/** Optional public-page fields. Missing values stay hidden or show a placeholder. */
export type Course = {
  slug: string;
  title: string;
  description: string;
  weeks: number;
  summary?: string;
  category?: string;
  level?: string;
  duration?: string;
  format?: string;
  schedule?: string;
  priceGroupNgn?: number | null;
  priceOneOnOneNgn?: number | null;
  /** Paid checkout switches. Absent or false hides that pay card. */
  groupEnabled?: boolean;
  oneOnOneEnabled?: boolean;
  selfPacedEnabled?: boolean;
  priceSelfPacedNgn?: number | null;
  coverImageUrl?: string;
  featured?: boolean;
  displayOrder?: number;
  /** Undefined means published, so older records stay visible. */
  published?: boolean;
  coachId?: string;
  audience?: string;
  outcomes?: string[];
  faq?: CourseFaqItem[];
  cohorts?: string[];
  cohortLiveVideos?: Record<
    string,
    Record<string, string[] | Record<string, string[]>>
  >;
  weeksDetail?: CourseWeek[];
  /** Shown to all learners above "Your notes" — keyed by topic id. */
  topicInstructorNotes?: Record<string, string>;
  // Legacy videos array kept for backward compatibility.
  videos?: CourseVideo[];
};

export async function getCourses(): Promise<Course[]> {
  try {
    const courses = await readCoursesFromStore();
    return await overlayMarketingColumns(courses);
  } catch {
    return [];
  }
}

/** Courses shown on Home and /courses. Legacy /ai-automation and /vibe-coding routes redirect here. */
export async function getMarketingCourses(): Promise<Course[]> {
  const courses = await getCourses();
  return courses.filter(
    (course) =>
      course.slug.trim().length > 0 &&
      course.title.trim().length > 0 &&
      course.description.trim().length > 0 &&
      course.weeks > 0,
  );
}

export async function getCoursesBySlug(): Promise<Record<string, Course>> {
  const courses = await getCourses();
  return courses.reduce(
    (acc, course) => {
      acc[course.slug] = course;
      return acc;
    },
    {} as Record<string, Course>,
  );
}

/**
 * Course data for public marketing pages (/courses/[slug]): removes lesson video IDs
 * and other fields that should only be available on the authenticated dashboard.
 */
export function courseForPublicMarketingPage(course: Course): Course {
  const weeksDetail = course.weeksDetail?.map((week) => ({
    ...week,
    topics: week.topics.map((topic) => {
      const next = { ...topic };
      delete next.videoId;
      return next;
    }),
  }));

  return {
    ...course,
    weeksDetail,
    cohortLiveVideos: undefined,
    videos: undefined,
  };
}

export function extractYouTubeId(input: string): string {
  const value = input.trim();
  if (!value) return "";
  // Already a plain id.
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

  try {
    const url = new URL(value);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "").slice(0, 11);
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v) return v.slice(0, 11);
      const parts = url.pathname.split("/");
      const embedIndex = parts.findIndex((p) => p === "embed" || p === "shorts");
      if (embedIndex >= 0 && parts[embedIndex + 1]) {
        return parts[embedIndex + 1].slice(0, 11);
      }
    }
  } catch {
    // not a URL; fall through
  }

  return value;
}

