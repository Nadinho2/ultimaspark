"use client";

import { UserButton } from "@clerk/nextjs";

export function AccountMenu() {
  return (
    <UserButton
      appearance={{
        elements: {
          userButtonPopoverCard: "bg-surface border border-primary/20 text-text-primary",
        },
      }}
    />
  );
}
