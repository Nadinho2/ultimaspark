import { ClerkProvider } from "@clerk/nextjs";
import { SiteShell } from "@/components/SiteShell";

export const dynamic = "force-dynamic";

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const page = <SiteShell>{children}</SiteShell>;
  if (!clerkConfigured) return page;
  return <ClerkProvider dynamic>{page}</ClerkProvider>;
}
