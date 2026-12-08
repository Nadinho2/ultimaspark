import { auth, currentUser, type User } from "@clerk/nextjs/server";

function isFrameworkControlFlow(error: unknown) {
  if (typeof error !== "object" || error === null || !("digest" in error)) return false;
  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.length > 0;
}

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

/** Session id from the request cookie. This works on public pages where currentUser() can come back empty. */
export async function sessionUserId(): Promise<string | null> {
  if (!clerkConfigured) return null;
  try {
    const session = await auth();
    return session.userId;
  } catch (error) {
    if (isFrameworkControlFlow(error)) throw error;
    return null;
  }
}

/** Public pages keep rendering when Clerk keys are absent. Redirects still propagate. */
export async function currentUserOrNull(): Promise<User | null> {
  if (!clerkConfigured) return null;
  try {
    return await currentUser();
  } catch (error) {
    if (isFrameworkControlFlow(error)) throw error;
    return null;
  }
}
