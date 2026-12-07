import { Suspense } from "react";
import { companyName, eventTitle as defaultEventTitle } from "@/lib/config";
import { getEventTitle } from "@/lib/db/settings";

export function SiteFooter() {
  return (
    <Suspense fallback={<SiteFooterView title={defaultEventTitle} />}>
      <SiteFooterData />
    </Suspense>
  );
}

async function SiteFooterData() {
  const eventTitle = await getEventTitle();
  return <SiteFooterView title={eventTitle} />;
}

function SiteFooterView({ title }: { title: string }) {
  return (
    <footer className="relative z-10 border-t-2 border-ink bg-[#0d3328]">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm font-medium text-cream/75 sm:flex-row sm:px-6">
        <p className="flex items-center gap-2">
          <span className="inline-block size-2 rounded-full bg-santa-red" aria-hidden="true" />
          {companyName}
        </p>
        <p className="rounded-md border-2 border-ink bg-pine-deep/60 px-3 py-1 text-xs font-bold tracking-wide text-gold shadow-[2px_2px_0px_0px_var(--ink)]">
          {title}
        </p>
      </div>
    </footer>
  );
}
