import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Nigerian beginners learn to build websites and apps with AI at UltimaSpark Academy. No coding background needed. Group cohort ₦50,000 or one-on-one ₦350,000. Enrol on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UltimaSpark Academy — Vibe coding for beginners in Nigeria",
    template: "%s • UltimaSpark Academy",
  },
  description,
  applicationName: "UltimaSpark Academy",
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: "UltimaSpark Academy",
    title: "UltimaSpark Academy — Vibe coding for beginners in Nigeria",
    description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "UltimaSpark Academy — learn to build websites and apps with AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@Nadinhocrypto",
    creator: "@Nadinhocrypto",
    title: "UltimaSpark Academy — Vibe coding for beginners in Nigeria",
    description,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-bg text-text-primary`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
