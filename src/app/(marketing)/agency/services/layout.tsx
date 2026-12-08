import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Agency services",
  absoluteTitle: "UltimaSpark Agency services — WhatsApp, Instagram, and catalogs",
  description:
    "Agency services for Nigerian sellers: WhatsApp auto-replies, Instagram comment follow-up, and a product catalog with WhatsApp checkout.",
  path: "/agency/services",
});

export default function AgencyServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
