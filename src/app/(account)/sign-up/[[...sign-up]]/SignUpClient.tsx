"use client";

import { SignUp, useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

type Props = {
  forceRedirectUrl?: string;
};

/** After sign-up, leave this page for the fee the learner chose. */
export function SignUpClient({ forceRedirectUrl }: Props) {
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !forceRedirectUrl) return;
    window.location.assign(forceRedirectUrl);
  }, [isLoaded, isSignedIn, forceRedirectUrl]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <SignUp
        routing="hash"
        forceRedirectUrl={forceRedirectUrl}
        fallbackRedirectUrl={forceRedirectUrl ?? "/dashboard"}
      />
    </div>
  );
}
