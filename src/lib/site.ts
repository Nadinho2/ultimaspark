import type { Metadata } from "next";

/** Public site URL used for canonical links, Open Graph, and the sitemap. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.ultimaspark.com"
).replace(/\/$/, "");

/** Same WhatsApp number already used across the academy and agency pages. */
export const WHATSAPP_NUMBER = "2349126914795";

/**
 * Ebook buy link. Set NEXT_PUBLIC_EBOOK_BUY_URL in the host environment,
 * or paste the Selar / store URL into EBOOK_BUY_URL_IN_CODE.
 * Leave both empty until the real link exists — the page shows a placeholder.
 */
const EBOOK_BUY_URL_IN_CODE = "";

export const EBOOK_BUY_URL = (
  process.env.NEXT_PUBLIC_EBOOK_BUY_URL || EBOOK_BUY_URL_IN_CODE
).trim();

export const EBOOK = {
  title: "The Vibe Coding & Fintech Playbook (Beginner Edition)",
  buyUrl: EBOOK_BUY_URL,
  coverFile: "ebook-cover.jpg",
};

export const TUTOR_PHOTO_FILE = "tutor-nadinho.jpg";

export type CourseCoach = {
  id: string;
  name: string;
  role: string;
  photoFile: string;
  /** Facts already given. Do not pad this with a guessed biography. */
  facts: string;
  bioNote: string;
};

export const COACHES = {
  nadinho: {
    id: "nadinho",
    name: "Nadinho",
    role: "Vibe coding tutor",
    photoFile: TUTOR_PHOTO_FILE,
    facts:
      "Nadinho is a vibe coder and coding tutor in Imo State, Nigeria. He teaches beginners to build websites and apps with AI.",
    bioNote:
      "Replace this with your own bio: how you learned, who you like teaching, and what a class with you feels like. Do not leave this note on the live site.",
  },
  chibz: {
    id: "chibz",
    name: "Chibz Chibueze",
    role: "n8n Automation coach",
    photoFile: "coach-chibz.jpg",
    facts:
      "Chibz Chibueze coaches the n8n Automation class at UltimaSpark Academy. That class is for people who want to automate business tasks. It is not the beginner vibe coding class, which Nadinho teaches.",
    bioNote:
      "Write a short bio for Chibz Chibueze: how he uses n8n, who he teaches, and what a class with him is like. Add his photo as public/coach-chibz.jpg. Do not leave this note on the live site.",
  },
} as const satisfies Record<string, CourseCoach>;

/** Which coach a public course should credit. Unknown courses fall back to Nadinho. */
const COURSE_COACH_ID: Record<string, keyof typeof COACHES> = {
  "vibe-coding": "nadinho",
  n8n: "chibz",
  "ai-automation": "nadinho",
};

export function coachForCourse(slug: string): CourseCoach {
  const id = COURSE_COACH_ID[slug] ?? "nadinho";
  return COACHES[id];
}

export const PRICES = {
  group: {
    label: "₦50,000",
    name: "Group cohort",
    detail: "per student",
  },
  oneOnOne: {
    label: "₦350,000",
    name: "One-on-one",
    detail: "you and the tutor",
  },
} as const;

/** Handles as given by Nadinho. Facebook and Instagram are spelled ultmaspark. */
export const SOCIALS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/ultmaspark",
    handle: "@ultmaspark",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ultmaspark",
    handle: "@ultmaspark",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@nadinhonnamdi",
    handle: "Nadinhonnamdi",
  },
  {
    label: "X",
    href: "https://x.com/Nadinhocrypto",
    handle: "@Nadinhocrypto",
  },
] as const;

export const WHATSAPP_MESSAGES = {
  enrol:
    "Hi Nadinho, I want to enrol in UltimaSpark Academy vibe coding. I am a beginner and I want to learn to build websites and apps with AI. Please help me choose between the group cohort (₦50,000) and one-on-one (₦350,000).",
  group:
    "Hi Nadinho, I want to enrol in the UltimaSpark Vibe Coding group cohort at ₦50,000. I am a beginner and I have not coded before. Please send the next class date and how to pay.",
  oneOnOne:
    "Hi Nadinho, I want to enrol in the UltimaSpark one-on-one Vibe Coding class at ₦350,000. I am a beginner. Please tell me how to start and how to pay.",
  n8n:
    "Hi Nadinho, I have a question about the n8n Automation course at UltimaSpark Academy. This message is about n8n, not the Vibe Coding class.",
} as const;

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function courseWhatsAppMessage(course: { slug: string; title: string }) {
  if (course.slug === "n8n" || /n8n/i.test(course.title)) {
    return WHATSAPP_MESSAGES.n8n;
  }
  if (course.slug === "vibe-coding") {
    return WHATSAPP_MESSAGES.enrol;
  }
  return `Hi Nadinho, I have a question about the ${course.title} course at UltimaSpark Academy.`;
}

const OG_ALT = "UltimaSpark Academy — learn to build websites and apps with AI";

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: string;
}): Metadata {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  const ogTitle = absoluteTitle ?? title;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: "UltimaSpark Academy",
      locale: "en_NG",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: OG_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      site: "@Nadinhocrypto",
      creator: "@Nadinhocrypto",
      images: ["/opengraph-image"],
    },
  };
}
