import { origin, homeTitle } from "@/lib/portfolioSeo";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import ConsentSystem from "@/components/ConsentSystem";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: homeTitle,
  description: "Jothish Gandham’s cybersecurity portfolio, SOC investigations, technical skills and resume.",
  authors: [{ name: "Jothish Gandham", url: origin + "/about" }],
  creator: "Jothish Gandham",
  icons: { icon: "/favicon-v2.ico" },
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground transition-colors antialiased">
        
        {/* Main App */}
        <div className="flex-1 flex flex-col pb-safe">
          <Suspense fallback={null}>
            <AnalyticsTracker />
          </Suspense>
          <ConsentSystem />
          {children}
        </div>

      </body>
    </html>
  );
}