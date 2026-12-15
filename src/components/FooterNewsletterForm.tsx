"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { subscribeNewsletter } from "@/app/actions/newsletter";

type NewsletterState = {
  success: boolean;
  message?: string;
  error?: string;
};

const initialState: NewsletterState = { success: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
        className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-70"
      disabled={pending}
    >
      {pending ? "Subscribing..." : "Subscribe"}
    </button>
  );
}

export function FooterNewsletterForm() {
  const [state, formAction] = useActionState(subscribeNewsletter, initialState);

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            name="email"
            type="email"
            placeholder="Email address"
            className="h-10 w-full rounded-lg border border-white/20 bg-white px-3 text-sm text-[#1c1c1b] placeholder:text-[#555] outline-none focus:border-[#2563eb]"
            required
          />
          <SubmitButton />
        </div>
      </form>

      {state.success && (
        <p className="text-xs text-growth">{state.message}</p>
      )}
      {state.error && (
        <p className="text-xs text-spark-ink">{state.error}</p>
      )}
    </div>
  );
}

