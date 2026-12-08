"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FooterNewsletterForm } from "@/components/FooterNewsletterForm";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/agency")) return null;

  return (
    <footer className="mt-8 border-t border-border bg-surface/80">
      <div className="mx-auto max-w-6xl px-4 py-8 pr-20 md:py-10 md:pl-6 min-[1400px]:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 lg:col-span-1">
            <Link href="/" className="inline-flex">
              <Logo id="footer" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
              Beginner vibe coding classes in Imo State, Nigeria. Learn to build websites and apps with AI.
            </p>
            <SocialLinks />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Learn</p>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              <li>
                <Link href="/courses/vibe-coding" className="hover:text-spark-ink">
                  Vibe Coding
                </Link>
              </li>
              <li>
                <Link href="/n8n-automation" className="hover:text-spark-ink">
                  n8n Automation
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-spark-ink">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/#ebook" className="hover:text-spark-ink">
                  Ebook
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-spark-ink">
                  All courses
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-spark-ink">
                  About the tutor
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Also</p>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              <li>
                <Link href="/agency" className="font-medium text-text-primary hover:text-spark-ink">
                  UltimaSpark Agency
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-spark-ink">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/testimonials/submit" className="hover:text-spark-ink">
                  Share a student story
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Email updates
            </p>
            <p className="text-sm text-text-secondary">
              New class dates and short notes.
            </p>
            <FooterNewsletterForm />
          </div>
        </div>

        <p className="mt-8 border-t border-border pt-4 text-xs text-text-secondary">
          © {new Date().getFullYear()} UltimaSpark Academy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
