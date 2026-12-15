"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { confirmingPaymentCopy, isLearningType, paidPaymentCopy } from "@/lib/learning-offers";

export function CheckoutStatus({ checkoutId }: { checkoutId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("Confirming your payment…");

  useEffect(() => {
    if (!checkoutId) {
      setNote("We could not see a checkout id. If you paid, wait for the receipt and then open your lessons.");
      return;
    }
    let stopped = false;
    let redirected = false;
    const tick = async () => {
      const response = await fetch(`/api/checkout/status?checkout_id=${encodeURIComponent(checkoutId)}`, {
        cache: "no-store",
      });
      const body = (await response.json().catch(() => null)) as {
        status?: string;
        learningType?: string;
        cohort?: string | null;
      } | null;
      if (stopped) return;
      const learningType = body?.learningType && isLearningType(body.learningType) ? body.learningType : "self_paced";
      const copy = confirmingPaymentCopy(learningType, body?.cohort ?? null);
      if (body?.status === "partial") {
        setNote("Your first payment is saved. The lessons stay closed until the rest is paid. The remaining amount is on your dashboard.");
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
        setNote("This payment was not completed. You can go back to the course and try again.");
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
      <h1 className="text-3xl font-bold text-text-primary">Confirming your payment</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">{note}</p>
    </section>
  );
}
