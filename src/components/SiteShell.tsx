import type { ReactNode } from "react";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Footer } from "@/components/Footer";
import { HeaderGate } from "@/components/HeaderGate";
import { PageFrame } from "@/components/PageFrame";

export function SiteShell({
  children,
  accountSlot,
}: {
  children: ReactNode;
  accountSlot?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <HeaderGate accountSlot={accountSlot} />
      <PageFrame>{children}</PageFrame>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
