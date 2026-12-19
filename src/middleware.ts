import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/courses(.*)",
  "/programme",
  "/original-programme(.*)",
  "/ai-automation",
  "/vibe-coding",
  "/n8n-automation",
  "/start",
  "/about(.*)",
  "/coaches",
  "/checkout/success",
  "/api/webhooks/bachs",
  "/privacy-policy(.*)",
  "/terms",
  "/refund-policy",
  "/our-goals(.*)",
  "/testimonials(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/health",
  "/agency(.*)",
]);

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const clerkHandler = clerkMiddleware(async (auth, req) => {
  const session = await auth();
  if (isPublicRoute(req)) {
    return;
  }

  if ((isDashboardRoute(req) || req.nextUrl.pathname.startsWith("/admin")) && !session.userId) {
    return session.redirectToSignIn();
  }
});

// Production always uses Clerk, so a missing key fails closed.
// Local `next dev` without keys can still render public pages.
export default clerkConfigured || process.env.NODE_ENV === "production"
  ? clerkHandler
  : function devWithoutClerk() {
      return;
    };

export const config = {
  matcher: [
    "/",
    "/(api|trpc)(.*)",
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/dashboard(.*)",
    "/admin(.*)",
  ],
};


