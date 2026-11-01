import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { DemoBanner } from "@/components/layout/demo-banner";
import { siteOrigin } from "@/lib/site-origin";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "peedeeif",
    template: "%s · peedeeif",
  },
  description:
    "Twelve PDF tools that run in your browser. Sign in when you want a copy in your own GitHub repository.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <DemoBanner />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Toaster theme="light" />
      </body>
    </html>
  );
}
