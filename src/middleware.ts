import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/courses(.*)",
  "/ai-automation",
  "/vibe-coding",
  "/about(.*)",
  "/privacy-policy(.*)",
  "/our-goals(.*)",
  "/testimonials(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/health",
  "/agency(.*)",
]);

const isAgencyRoute = createRouteMatcher(["/agency(.*)"]);

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);
export default clerkMiddleware(async (auth, req) => {
  const session = await auth();

  const response = NextResponse.next();
  if (isAgencyRoute(req)) {
    response.headers.set("x-is-agency-route", "1");
  }

  if (isPublicRoute(req)) {
    return response;
  }

  if ((isDashboardRoute(req) || req.nextUrl.pathname.startsWith("/admin")) && !session.userId) {
    return session.redirectToSignIn();
  }

  return response;
});

export const config = {
  matcher: [
    "/",
    "/(api|trpc)(.*)",
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/dashboard(.*)",
    "/admin(.*)",
  ],
};


