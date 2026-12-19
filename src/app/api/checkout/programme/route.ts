import { checkoutDestination } from "@/lib/checkout-destination";
import { sessionUserId } from "@/lib/current-user";
import { masteryFullFee } from "@/lib/tuition";

export async function POST(request: Request) {
  const error = (message: string, status = 400) =>
    Response.json({ error: message }, { status });
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    request.headers.get("x-programme-checkout") !== "1"
  ) {
    return error("Please reopen the programme page.", 403);
  }
  const form = await request.formData().catch(() => null);
  if (!form) return error("Select a payment option.");
  const type = form.get("learningType");
  const cohort = String(form.get("cohort") ?? "");
  const currency = form.get("currency");
  const portion = form.get("portion");
  if (
    (type !== "cohort" && type !== "one_on_one") ||
    (type === "one_on_one" && cohort) ||
    (currency !== "NGN" && currency !== "USD") ||
    (portion !== "full" && portion !== "deposit") ||
    !masteryFullFee(type, cohort, currency)
  ) {
    return error("Select a valid programme fee.");
  }
  form.set("courseSlug", "ai-mastery");
  if (!form.has("email") && !(await sessionUserId())) {
    return Response.json({ detailsRequired: true });
  }
  try {
    const url = await checkoutDestination(form, true);
    if (url === "/dashboard" || url.startsWith("https://"))
      return Response.json({ url });
    if (url.endsWith("checkout_error=email"))
      return error("Check your name and email address.");
    if (url.endsWith("checkout_error=storage"))
      return error("We couldn’t save your checkout. Please try again later.", 503);
    if (url.endsWith("checkout_error=bachs"))
      return error("Bachs checkout is unavailable. Please try again later.", 503);
    return error("This programme fee is unavailable. Please contact the academy.");
  } catch {
    return error("We couldn’t open Bachs. Please try again later.", 503);
  }
}
