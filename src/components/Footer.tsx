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
    <footer className="bg-[#111111] text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="text-lg font-semibold">Stay updated with new courses</p>
            <p className="mt-1 text-sm text-white/70">New class dates and short notes.</p>
          </div>
          <div className="w-full max-w-md">
            <FooterNewsletterForm />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-8 pr-20 md:py-10 md:pl-6 min-[1400px]:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-1">
            <Link href="/" className="inline-flex text-white">
              <Logo id="footer" onDark />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/70">
              Courses in AI, Automation, and Coding. Study on your own, join a live class, or work one-on-one with a coach.
            </p>
            <SocialLinks onDark />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Learn</p>
            <ul className="space-y-1.5 text-sm text-white/70">
              <li>
                <Link href="/courses" className="hover:text-white">
                  All courses
                </Link>
              </li>
              <li>
                <Link href="/coaches" className="hover:text-white">
                  Coaches
                </Link>
              </li>
              <li>
                <Link href="/#paths" className="hover:text-white">
                  Ways to study
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Also</p>
            <ul className="space-y-1.5 text-sm text-white/70">
              <li>
                <Link href="/agency" className="font-medium text-white hover:text-white">
                  UltimaSpark Agency
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white">
                  Refund policy
                </Link>
              </li>
              <li>
                <Link href="/testimonials/submit" className="hover:text-white">
                  Share a student story
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-8 border-t border-white/10 pt-4 text-xs text-white/50">
          © {new Date().getFullYear()} UltimaSpark Academy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
