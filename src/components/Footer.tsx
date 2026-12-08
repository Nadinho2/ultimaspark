"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FooterNewsletterForm } from "./FooterNewsletterForm";
import { Logo } from "./Logo";

export function Footer() {
  const pathname = usePathname();
  
  // Hide footer on agency routes
  if (pathname.startsWith("/agency")) {
    return null;
  }
  return (
    <footer className="mt-16 border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <Logo />
            </Link>
            <p className="max-w-sm text-sm text-text-secondary">
              Practical courses you can take on your own schedule, or live with a class.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Learn
              </p>
              <ul className="space-y-1 text-sm text-text-secondary">
                <li>
                  <Link href="/courses" className="transition-colors hover:text-spark">
                    Courses
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-spark">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/agency" className="transition-colors hover:text-spark">
                    For businesses
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Company
              </p>
              <ul className="space-y-1 text-sm text-text-secondary">
                <li>
                  <Link href="/about" className="transition-colors hover:text-spark">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/our-goals"
                    className="transition-colors hover:text-spark"
                  >
                    Our Goals
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy-policy"
                    className="transition-colors hover:text-spark"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/testimonials/submit"
                    className="transition-colors hover:text-spark"
                  >
                    Submit Testimonial
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard"
                    className="transition-colors hover:text-spark"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/settings"
                    className="transition-colors hover:text-spark"
                  >
                    Settings
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Stay in the loop
            </p>
            <p className="text-sm text-text-secondary">
              New cohorts, templates, and recordings — shipped regularly.
            </p>
            <FooterNewsletterForm />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} UltimaSpark Academy. All rights reserved.
          </p>
          <p className="text-text-secondary sm:text-right">
            Warm minimal • soft spark accents
          </p>
        </div>
      </div>
    </footer>
  );
}

