"use client";

import { usePathname } from "next/navigation";

export function PageFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const agency = pathname.startsWith("/agency");
  const learner =
    pathname === "/dashboard" ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/user") ||
    pathname.startsWith("/testimonials");

  return (
    <main
      className={
        agency
          ? "mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-10 md:px-6"
          : learner
            ? "mx-auto w-full max-w-6xl flex-1 bg-[linear-gradient(112deg,#fcfffd_0%,#effaf4_42%,#c1f0dc_100%)] py-5 pl-4 pr-20 text-[#003b39] md:py-8 md:pl-6 min-[1400px]:px-6"
            : "mx-auto w-full max-w-6xl flex-1 py-5 pl-4 pr-20 md:py-8 md:pl-6 min-[1400px]:px-6"
      }
    >
      {children}
    </main>
  );
}
