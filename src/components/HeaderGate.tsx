import type { ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { Header } from "@/components/Header";

function isFrameworkControlFlow(error: unknown) {
  if (typeof error !== "object" || error === null || !("digest" in error)) return false;
  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.length > 0;
}

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

export async function HeaderGate({ accountSlot }: { accountSlot?: ReactNode }) {
  let signedIn = false;
  if (clerkConfigured) {
    try {
      const session = await auth();
      signedIn = Boolean(session.userId);
    } catch (error) {
      if (isFrameworkControlFlow(error)) throw error;
      signedIn = false;
    }
  }

  return <Header signedIn={signedIn} accountSlot={accountSlot} />;
}
