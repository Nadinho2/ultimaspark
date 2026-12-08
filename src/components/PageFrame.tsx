"use client";

import { usePathname } from "next/navigation";

export function PageFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const agency = pathname.startsWith("/agency");

  return (
    <main
      className={
        agency
          ? "mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-10 md:px-6"
          : "mx-auto w-full max-w-6xl flex-1 py-5 pl-4 pr-20 md:py-8 md:pl-6 min-[1400px]:px-6"
      }
    >
      {children}
    </main>
  );
}
