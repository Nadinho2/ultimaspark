import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Agency portfolio",
  absoluteTitle: "UltimaSpark Agency portfolio",
  description:
    "Websites and automation systems UltimaSpark Agency has shipped for Nigerian businesses.",
  path: "/agency/portfolio",
});

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
