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
    <footer className="relative z-10 border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1 px-4 py-6 text-xs text-cream/45 sm:flex-row sm:px-6">
        <p>Made with love by {companyName}</p>
        <p>Happy holidays from {title}</p>
      </div>
    </footer>
  );
}
