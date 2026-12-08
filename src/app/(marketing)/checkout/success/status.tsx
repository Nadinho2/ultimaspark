"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function CheckoutStatus({ checkoutId }: { checkoutId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("Confirming your payment…");

  useEffect(() => {
    if (!checkoutId) {
      setNote("We could not see a checkout id. If you paid, wait for the receipt and then open your lessons.");
      return;
    }
    let stopped = false;
    const tick = async () => {
      const response = await fetch(`/api/checkout/status?checkout_id=${encodeURIComponent(checkoutId)}`, {
        cache: "no-store",
      });
      const body = (await response.json().catch(() => null)) as { status?: string } | null;
      if (stopped) return;
      if (body?.status === "paid") {
        router.push("/dashboard");
        return;
      }
      if (body?.status === "failed" || body?.status === "expired") {
        setNote("This payment was not completed. You can go back to the course and try again.");
        return;
      }
      setNote("Confirming your payment. This page updates when Bachs confirms it.");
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
