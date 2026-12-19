import { headers } from "next/headers";
import { safeRedirectPath } from "@/lib/safe-redirect-path";
import { SITE_URL } from "@/lib/site";
import { SignUpClient } from "./SignUpClient";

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

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const raw =
    typeof params.redirect_url === "string"
      ? params.redirect_url
      : params.redirect_url?.[0];
  const path = safeRedirectPath(raw) ?? "/dashboard";
  const afterSignUp = await absoluteReturnUrl(path);

  return <SignUpClient forceRedirectUrl={afterSignUp} />;
}
