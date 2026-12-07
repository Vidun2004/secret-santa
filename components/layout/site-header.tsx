import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/theme/logo";
import { companyName, eventTitle as defaultEventTitle } from "@/lib/config";
import { getEventTitle } from "@/lib/db/settings";

export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderView title={defaultEventTitle} />}>
      <SiteHeaderData />
    </Suspense>
  );
}

async function SiteHeaderData() {
  const eventTitle = await getEventTitle();
  return <SiteHeaderView title={eventTitle} />;
}

function SiteHeaderView({ title }: { title: string }) {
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
              {title}
            </span>
          </span>
        </Link>

        <span className="hidden items-center rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold sm:inline-flex">
          Shh... keep it secret
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-1 flex justify-center gap-2 overflow-hidden opacity-70"
      >
        {Array.from({ length: 28 }, (_, index) => (
          <span
            key={index}
            className="garland-dot size-1.5 rounded-full bg-gold shadow-[0_0_8px_var(--gold)] animate-[garland-twinkle_2.8s_ease-in-out_infinite]"
            style={{ animationDelay: `${(index % 7) * 0.22}s` }}
          />
        ))}
      </div>
    </header>
  );
}
