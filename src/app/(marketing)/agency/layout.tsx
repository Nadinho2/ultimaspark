import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "UltimaSpark Agency",
  absoluteTitle: "UltimaSpark Agency — AI automation for Nigerian sellers",
  description:
    "UltimaSpark Agency builds AI automation for Nigerian sellers: WhatsApp replies, Instagram comments, and product catalogs. This is separate from the Academy classes.",
  path: "/agency",
});

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-900">
      {children}
    </div>
  );
}
