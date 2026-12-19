"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

type Props = {
  forceRedirectUrl?: string;
  signUpUrl?: string;
};

/**
 * Hash routing avoids path/catch-all + Dashboard URL mismatches that often show a blank UI.
 * After a successful sign-in, Clerk can stay on this page, so we also leave as soon as the session exists.
 */
export function SignInClient({ forceRedirectUrl, signUpUrl }: Props) {
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !forceRedirectUrl) return;
    window.location.assign(forceRedirectUrl);
  }, [isLoaded, isSignedIn, forceRedirectUrl]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <SignIn
        routing="hash"
        forceRedirectUrl={forceRedirectUrl}
        fallbackRedirectUrl={forceRedirectUrl ?? "/dashboard"}
        {...(signUpUrl ? { signUpUrl } : {})}
      />
    </div>
  );
}
