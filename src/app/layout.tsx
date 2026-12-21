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
  "UltimaSpark Academy teaches practical tech and AI skills with live coaches, for learners in Nigeria. Browse courses and join on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UltimaSpark Academy",
    template: "%s • UltimaSpark Academy",
  },
  description,
  applicationName: "UltimaSpark Academy",
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: "UltimaSpark Academy",
    title: "UltimaSpark Academy",
    description,
    images: [
      {
        url: "/academy-preview.png",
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
    title: "UltimaSpark Academy",
    description,
    images: ["/academy-preview.png"],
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
