export function payerEmail(value: unknown) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

export function verifiedPayerEmails(
  addresses: { emailAddress: string; verification?: { status: string } | null }[],
) {
  return [
    ...new Set(
      addresses
        .filter((a) => a.verification?.status === "verified")
        .map((a) => payerEmail(a.emailAddress))
        .filter(Boolean),
    ),
  ];
}
