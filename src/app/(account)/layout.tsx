import { ClerkProvider } from "@clerk/nextjs";
import { AccountMenu } from "@/components/AccountMenu";
import { SiteShell } from "@/components/SiteShell";

export const dynamic = "force-dynamic";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider dynamic>
      <SiteShell accountSlot={<AccountMenu />}>{children}</SiteShell>
    </ClerkProvider>
  );
}
