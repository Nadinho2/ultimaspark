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

/** Academy socials. Facebook and Instagram are spelled ultmaspark. */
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

export const ACADEMY_WHATSAPP_MESSAGE =
  "Hi, I would like to know more about the courses at UltimaSpark Academy.";

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Prefilled chat for one course. The title comes from the course record. */
export function courseEnquiryMessage(title: string) {
  const name = title.trim() || "a course";
  return `Hi, I want to ask about the ${name} course at UltimaSpark Academy.`;
}

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

const OG_ALT = "UltimaSpark Academy — practical tech and AI skills with live coaches";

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
