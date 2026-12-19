"use client";

import { useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { startCourseCheckout } from "@/app/actions/checkout";

function ContinueButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="w-full rounded-xl bg-[#124cc0] p-3 font-semibold text-white disabled:opacity-60"
    >
      {pending ? "Opening Bachs…" : "Continue to Bachs"}
    </button>
  );
}

export function CheckoutForm({
  signedIn,
  children,
  className,
}: {
  signedIn: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const title = useId();
  return (
    <form
      className={className}
      action={startCourseCheckout}
      onSubmit={(event) => {
        if (!signedIn && !dialog.current?.open) {
          event.preventDefault();
          setOpen(true);
          dialog.current?.showModal();
        }
      }}
    >
      {children}
      {!signedIn && (
        <dialog
          ref={dialog}
          aria-labelledby={title}
          onClose={() => setOpen(false)}
          className="m-auto w-[min(92vw,26rem)] rounded-2xl bg-white p-6 text-left text-slate-900 shadow-xl backdrop:bg-slate-950/50"
        >
          <h2 id={title} className="text-xl font-bold">
            Your payment details
          </h2>
          <p className="mt-2 text-sm leading-6">
            Pay first, then create an account or sign in with this same email. Verify it
            to see your purchase.
          </p>
          <fieldset disabled={!open} className="my-5 space-y-4">
            <label className="block text-sm font-semibold">
              Full name
              <input
                required
                name="name"
                autoComplete="name"
                maxLength={120}
                className="mt-1 block w-full rounded-lg border border-slate-300 p-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold">
              Email address
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                className="mt-1 block w-full rounded-lg border border-slate-300 p-3 font-normal"
              />
            </label>
          </fieldset>
          <ContinueButton />
          <button
            type="button"
            className="mt-2 w-full p-2 text-sm"
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </button>
        </dialog>
      )}
    </form>
  );
}
