"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { WHATSAPP_MESSAGES, whatsappHref } from "@/lib/site";

const NAV = [
  { href: "/courses/vibe-coding", label: "Vibe Coding" },
  { href: "/n8n-automation", label: "n8n Automation" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/#ebook", label: "Ebook" },
];

function isN8nPath(pathname: string) {
  return pathname === "/n8n-automation" || pathname === "/courses/n8n";
}

function navIsCurrent(pathname: string, href: string) {
  if (href === "/about") return pathname === "/about" || pathname.startsWith("/about/");
  if (href === "/courses/vibe-coding") {
    return pathname === "/courses/vibe-coding" || pathname === "/vibe-coding";
  }
  if (href === "/n8n-automation") return isN8nPath(pathname);
  return false;
}

export function Header({
  signedIn,
  accountSlot,
}: {
  signedIn: boolean;
  accountSlot?: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  if (pathname.startsWith("/agency")) return null;

  const onN8n = isN8nPath(pathname);
  const enrolHref = whatsappHref(onN8n ? WHATSAPP_MESSAGES.n8n : WHATSAPP_MESSAGES.enrol);
  const enrolLabel = onN8n ? "Ask about n8n" : "Enrol on WhatsApp";
  const returnPath = !pathname || pathname === "/" ? "/courses/vibe-coding" : pathname;
  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(returnPath)}`;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 text-text-primary backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 md:px-6">
        <Link href="/" aria-label="UltimaSpark Academy home" className="min-w-0 shrink">
          <Logo id="header" />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-4 text-sm font-medium text-text-secondary xl:gap-5 lg:flex">
          {NAV.map((item) => {
            const current = navIsCurrent(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={current ? "text-spark-ink" : "transition-colors hover:text-spark-ink"}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a
            href={enrolHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full bg-[#075E54] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#064e45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075E54] focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:inline-flex"
          >
            {enrolLabel}
          </a>

          <button
            type="button"
            onClick={() => {
              const current = theme ?? "system";
              const next = current === "light" ? "dark" : current === "dark" ? "system" : "light";
              setTheme(next);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-text-primary transition hover:text-spark-ink"
            aria-label="Toggle theme"
          >
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="h-4 w-4 dark:hidden" />
          </button>

          {accountSlot ? (
            accountSlot
          ) : signedIn ? (
            <Link href="/dashboard" className="hidden text-sm font-medium text-text-secondary hover:text-spark-ink sm:inline">
              My learning
            </Link>
          ) : (
            <Link
              href={signInHref}
              className="hidden text-sm text-text-secondary underline-offset-4 hover:text-spark-ink hover:underline sm:inline"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-bg text-text-secondary lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="px-4 pb-2.5 sm:hidden">
        <a
          href={enrolHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-xl bg-[#075E54] px-4 py-2.5 text-sm font-semibold text-white"
        >
          {enrolLabel}
        </a>
      </div>

      {open ? (
        <nav className="border-t border-border px-4 py-3 text-sm lg:hidden">
          <ul className="flex flex-col gap-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block py-1 font-medium text-text-secondary hover:text-spark-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {signedIn ? (
              <li>
                <Link href="/dashboard" className="block py-1 text-text-secondary" onClick={() => setOpen(false)}>
                  My learning
                </Link>
              </li>
            ) : (
              <li>
                <Link href={signInHref} className="block py-1 text-text-secondary" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              </li>
            )}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
