import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Snowfall } from "@/components/layout/snowfall";
import { appName } from "@/lib/config";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: appName,
    template: `%s | ${appName}`,
  },
  description:
    "Spin the festive carousel and discover who you are Secret Santa for.",
  applicationName: appName,
  openGraph: {
    type: "website",
    siteName: appName,
    title: appName,
    description:
      "Spin the festive carousel and discover who you are Secret Santa for.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: appName,
    description:
      "Spin the festive carousel and discover who you are Secret Santa for.",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#06160f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("dark", inter.variable, playfair.variable)}>
      <body className="flex min-h-svh flex-col antialiased">
        <Snowfall />
        <SiteHeader />
        <main className="relative z-10 flex flex-1 flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
