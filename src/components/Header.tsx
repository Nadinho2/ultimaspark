"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ACADEMY_WHATSAPP_MESSAGE, whatsappHref } from "@/lib/site";

const NAV = [
  { href: "/courses", label: "Courses" },
  { href: "/#categories", label: "Categories" },
  { href: "/coaches", label: "Coaches" },
  { href: "/about", label: "About" },
];

function navIsCurrent(pathname: string, href: string) {
  if (href === "/courses") return pathname === "/courses" || pathname.startsWith("/courses/");
  if (href === "/coaches") return pathname === "/coaches";
  if (href === "/about") return pathname === "/about";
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

  const links = NAV;
  const returnPath = !pathname || pathname === "/" ? "/courses" : pathname;
  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(returnPath)}`;
  const signUpHref = `/sign-up?redirect_url=${encodeURIComponent(returnPath)}`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e0db] bg-white text-[#1c1c1b]">
      <div className="hidden border-b border-[#e2e0db] bg-[#f1f2f8] text-xs text-[#555] sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 md:px-6">
          <a href={whatsappHref(ACADEMY_WHATSAPP_MESSAGE)} className="hover:text-[#1c1c1b]">
            Chat on WhatsApp
          </a>
          <div className="flex items-center gap-4">
            {signedIn ? (
              <Link href="/dashboard" className="font-semibold text-[#1c1c1b]">
                My learning
              </Link>
            ) : (
              <>
                <Link href={signUpHref} className="hover:text-[#1c1c1b]">
                  Register
                </Link>
                <Link href={signInHref} className="font-semibold text-[#1c1c1b]">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-6">
        <Link href="/" aria-label="UltimaSpark Academy home" className="min-w-0 shrink">
          <Logo id="header" />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-4 text-sm font-medium text-text-secondary xl:gap-5 lg:flex">
          {links.map((item) => {
            const current = navIsCurrent(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={current ? "text-[#007755]" : "text-[#1c1c1b] transition-colors hover:text-[#007755]"}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link
            href="/courses"
            className="hidden rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#034535] sm:inline-flex"
          >
            Explore courses
          </Link>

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

          {accountSlot}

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

      <div className="px-4 pb-3 sm:hidden">
        <Link
          href="/courses"
          className="flex w-full items-center justify-center rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white"
        >
          Explore courses
        </Link>
      </div>

      {open ? (
        <nav className="border-t border-border px-4 py-3 text-sm lg:hidden">
          <ul className="flex flex-col gap-2">
            {links.map((item) => (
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
