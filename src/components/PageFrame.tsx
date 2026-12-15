"use client";

import { usePathname } from "next/navigation";

export function PageFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const agency = pathname.startsWith("/agency");
  const home = pathname === "/";
  const learner =
    pathname === "/dashboard" ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/user") ||
    pathname.startsWith("/testimonials");

  if (learner) {
    return (
      <main className="w-full flex-1 bg-[#f1f2f8] py-8 text-[#1c1c1b]">
        <div className="mx-auto w-full max-w-6xl pl-4 pr-20 md:pl-6 min-[1400px]:px-6">{children}</div>
      </main>
    );
  }

  return (
    <main
      className={
        agency
          ? "mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-10 md:px-6"
          : home
            ? "w-full flex-1 bg-white text-[#1c1c1b]"
            : "mx-auto w-full max-w-6xl flex-1 bg-white py-8 pl-4 pr-20 text-[#1c1c1b] md:pl-6 min-[1400px]:px-6"
      }
    >
      {children}
    </main>
  );
}
