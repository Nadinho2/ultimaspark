import { CheckoutStatus } from "./status";
import { pageMetadata } from "@/lib/site";

export const metadata = {
  ...pageMetadata({
    title: "Confirming payment",
    description: "UltimaSpark Academy is confirming a self-paced course payment.",
    path: "/checkout/success",
  }),
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout_id?: string }>;
}) {
  const params = await searchParams;
  return <CheckoutStatus checkoutId={params.checkout_id ?? ""} />;
}
