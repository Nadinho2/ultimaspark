import { headers } from "next/headers";
import { safeRedirectPath } from "@/lib/safe-redirect-path";
import { SITE_URL } from "@/lib/site";
import { SignInClient } from "./SignInClient";

type PageProps = {
  searchParams: Promise<{ redirect_url?: string | string[] }>;
};

async function absoluteReturnUrl(path: string) {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  const origin = host ? `${proto}://${host}` : SITE_URL;
  return `${origin}${path}`;
}

export default async function SignInPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const raw =
    typeof params.redirect_url === "string"
      ? params.redirect_url
      : params.redirect_url?.[0];
  const path = safeRedirectPath(raw) ?? "/dashboard";
  const afterSignIn = await absoluteReturnUrl(path);
  const signUpUrl = `/sign-up?redirect_url=${encodeURIComponent(path)}`;

  return <SignInClient forceRedirectUrl={afterSignIn} signUpUrl={signUpUrl} />;
}
