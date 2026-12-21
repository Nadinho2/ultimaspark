"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { claimCertificate } from "@/app/actions/certificates";

type CertificateDownloadButtonProps = {
  courseSlug: string;
};

export function CertificateDownloadButton({
  courseSlug,
}: CertificateDownloadButtonProps) {
  const [claimed, setClaimed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleClick = () => {
    if (claimed || isPending) return;
    startTransition(async () => {
      const result = await claimCertificate(courseSlug);
      if (result.success) {
        setClaimed(true);
        window.location.assign(
          "/api/certificates/download?courseSlug=" + encodeURIComponent(courseSlug),
        );
        router.refresh();
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="mt-4 inline-flex items-center justify-center rounded-xl bg-spark px-6 py-3 text-xs font-semibold text-bg shadow-sm transition hover:bg-spark/90 disabled:opacity-70"
      disabled={claimed || isPending}
    >
      {claimed
        ? "Certificate Claimed"
        : isPending
          ? "Preparing Certificate..."
          : "Claim Certificate"}
    </button>
  );
}
