import { ClerkProvider } from "@clerk/nextjs";
import { AccountMenu } from "@/components/AccountMenu";
import { SiteShell } from "@/components/SiteShell";

export const dynamic = "force-dynamic";

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  if (!clerkConfigured) {
    return <SiteShell>{children}</SiteShell>;
  }
  return (
    <ClerkProvider dynamic>
      <SiteShell accountSlot={<AccountMenu />}>{children}</SiteShell>
    </ClerkProvider>
  );
}
