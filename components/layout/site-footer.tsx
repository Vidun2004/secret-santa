import { companyName, eventTitle } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1 px-4 py-6 text-xs text-cream/45 sm:flex-row sm:px-6">
        <p>Made with love by {companyName}</p>
        <p>Happy holidays from {eventTitle}</p>
      </div>
    </footer>
  );
}
