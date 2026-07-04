import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UltimaSpark Portfolio — Completed Projects",
  description:
    "Explore UltimaSpark's portfolio of completed websites, AI automation systems, and digital solutions for Nigerian businesses.",
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
