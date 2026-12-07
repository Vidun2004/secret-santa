import Link from "next/link";
import { Logo } from "@/components/theme/logo";
import { companyName, eventTitle } from "@/lib/config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-pine-deep/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
        >
          <Logo />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-cream sm:text-base">
              {companyName} <span className="text-gold">Secret Santa</span>
            </span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-cream/50">
              {eventTitle}
            </span>
          </span>
        </Link>

        <span className="hidden items-center rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold sm:inline-flex">
          Shh... keep it secret
        </span>
      </div>
    </header>
  );
}
