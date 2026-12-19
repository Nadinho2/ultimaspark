"use server";

import { redirect } from "next/navigation";
import { checkoutDestination } from "@/lib/checkout-destination";

export async function startCourseCheckout(formData: FormData) {
  redirect(await checkoutDestination(formData));
}
