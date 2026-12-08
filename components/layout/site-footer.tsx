import { Suspense } from "react";
import { eventTitle as defaultEventTitle } from "@/lib/config";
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
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 text-xs font-medium text-cream/70 sm:px-6">
        <p>Made with ❤️ by Vidun Hettiarachchi</p>
        <p className="font-bold tracking-wide text-gold">{title}</p>
      </div>
    </footer>
  );
}
