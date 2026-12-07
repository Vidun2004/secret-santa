import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/theme/logo";
import { companyName, eventTitle as defaultEventTitle } from "@/lib/config";
import { getEventTitle } from "@/lib/db/settings";
import { cn } from "@/lib/utils";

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
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-[#0d3328]/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-gold/60"
        >
          <div className="rounded-lg border-2 border-ink bg-cream p-1 shadow-[2px_2px_0px_0px_var(--gold)] transition-transform duration-150 group-hover:-translate-y-0.5">
            <Logo className="size-8" />
          </div>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-black tracking-tight text-cream sm:text-[15px]">
              {companyName} <span className="text-gold">Secret Santa</span>
            </span>
            <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-cream/65">
              {title}
            </span>
          </span>
        </Link>

        <span className="hidden rounded-md border-2 border-ink bg-gold/90 px-2.5 py-1 text-[11px] font-bold text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)] sm:inline-flex">
          {title}
        </span>
      </div>

      <div aria-hidden="true" className="pointer-events-none flex h-2 w-full border-t-2 border-ink">
        {Array.from({ length: 32 }, (_, index) => (
          <span
            key={index}
            className={cn(
              "flex-1 border-r-2 border-ink last:border-r-0",
              index % 3 === 0 ? "bg-santa-red" : index % 3 === 1 ? "bg-gold" : "bg-[#3da57c]",
            )}
          />
        ))}
      </div>
    </header>
  );
}
