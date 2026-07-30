import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/shell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// The header reflects live auth state (Supabase session cookie), so no route
// may be statically prerendered with a stale signed-out header.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Founder Alignment — Answer apart. Decide together.",
    template: "%s · Founder Alignment",
  },
  description:
    "Potential co-founders answer the 50 co-founder questions independently and blind, then unlock a shared report: where you're aligned, where to talk, and where the dealbreakers might live.",
  applicationName: "Founder Alignment",
  openGraph: {
    title: "Founder Alignment",
    description:
      "Answer the 50 co-founder questions blind. Unlock a shared compatibility report once everyone's done.",
    url: APP_URL,
    siteName: "Founder Alignment",
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
