"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  confirmingPaymentCopy,
  isLearningType,
  paidPaymentCopy,
} from "@/lib/learning-offers";

export function CheckoutStatus({ checkoutId }: { checkoutId: string }) {
  const router = useRouter();
  const [claim, setClaim] = useState(false);
  const [note, setNote] = useState("Confirming your payment…");

  useEffect(() => {
    let stopped = false;
    let redirected = false;
    let attempts = 0;
    const tick = async () => {
      if (stopped || redirected) return;
      if (++attempts > 20) {
        stopped = true;
        setClaim(true);
        setNote(
          "Confirmation is taking longer than usual. If you paid, check your dashboard with the same email before trying again.",
        );
        return;
      }
      const response = await fetch(
        `/api/checkout/status?checkout_id=${encodeURIComponent(checkoutId)}`,
        {
          cache: "no-store",
        },
      ).catch(() => null);
      if (!response) return;
      const body = (await response.json().catch(() => null)) as {
        status?: string;
        learningType?: string;
        cohort?: string | null;
      } | null;
      if (stopped) return;
      if (
        body?.status === "claim" ||
        body?.status === "signed_out" ||
        body?.status === "missing"
      ) {
        stopped = true;
        setClaim(true);
        setNote(
          body.status === "claim"
            ? "Payment confirmed. Create an account or sign in and verify the email you used to pay. Your dashboard will show your lessons or remaining balance."
            : "We couldn’t confirm the payment in this browser. If you paid, use your checkout email to sign in and check your dashboard before paying again.",
        );
        return;
      }
      const learningType =
        body?.learningType && isLearningType(body.learningType)
          ? body.learningType
          : "self_paced";
      const copy = confirmingPaymentCopy(learningType, body?.cohort ?? null);
      if (body?.status === "partial") {
        setNote(
          "Your first payment is saved. The lessons stay closed until the rest is paid. The remaining amount is on your dashboard.",
        );
        if (!redirected) {
          redirected = true;
          window.setTimeout(() => router.push("/dashboard"), 1600);
        }
        return;
      }
      if (body?.status === "paid") {
        setNote(paidPaymentCopy(learningType, body?.cohort ?? null));
        if (!redirected) {
          redirected = true;
          window.setTimeout(() => router.push("/dashboard"), 1200);
        }
        return;
      }
      if (body?.status === "failed" || body?.status === "expired") {
        stopped = true;
        setNote(
          "This payment was not completed. You can go back to the course and try again.",
        );
        return;
      }
      setNote(copy);
    };
    void tick();
    const timer = setInterval(() => void tick(), 3000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [checkoutId, router]);

  return (
    <section className="mx-auto max-w-lg py-10">
      <h1 className="text-3xl font-bold text-text-primary">
        {claim ? "Access your purchase" : "Confirming your payment"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">{note}</p>
      {claim && (
        <div className="mt-6 flex items-center gap-5">
          <Link
            className="rounded-xl bg-primary px-5 py-3 font-semibold text-white"
            href="/sign-up?redirect_url=/dashboard"
          >
            Create account
          </Link>
          <Link
            className="font-semibold underline"
            href="/sign-in?redirect_url=/dashboard"
          >
            Sign in
          </Link>
        </div>
      )}
    </section>
  );
}
