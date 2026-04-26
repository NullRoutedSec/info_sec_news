import type { Metadata } from "next";
import { VT323, Inter } from "next/font/google";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Nav } from "@/components/layout/Nav";
import { ScanlineOverlay } from "@/components/crt/ScanlineOverlay";
import "./globals.css";

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "INFOSEC_NEWS — Cybersecurity Intelligence Dashboard",
  description:
    "Real-time cybersecurity news aggregation with AI-powered threat analysis, CVE tracking, and daily intelligence briefings.",
  keywords: [
    "cybersecurity",
    "infosec",
    "threat intelligence",
    "CVE",
    "security news",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${vt323.variable} ${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ScanlineOverlay />
          <Nav />
          <div className="flex-1">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
