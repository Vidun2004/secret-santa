import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";
import { FestiveBackground } from "@/components/layout/festive-background";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Snowfall } from "@/components/layout/snowfall";
import { appName } from "@/lib/config";
import { cn } from "@/lib/utils";

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading-font",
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
  themeColor: "#0a2a21",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("dark", body.variable, heading.variable)}>
      <body className="flex min-h-svh flex-col overflow-x-hidden antialiased">
        <FestiveBackground />
        <Snowfall />
        <SiteHeader />
        <main className="relative z-10 flex min-h-0 flex-1 flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
