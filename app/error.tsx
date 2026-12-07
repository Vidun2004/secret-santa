"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border-2 border-ink bg-cream p-8 text-center text-pine-soft shadow-[8px_8px_0px_0px_var(--ink)] sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-xl border-2 border-ink bg-gold text-pine-soft shadow-[4px_4px_0px_0px_var(--ink)]">
          <TriangleAlert className="size-8" aria-hidden="true" />
        </div>
        <p className="mt-6 inline-flex rounded-md border-2 border-ink bg-santa-red/10 px-3 py-1 text-[11px] font-black tracking-[0.18em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">Something went wrong</p>
        <h1 className="mt-4 font-heading text-4xl font-black leading-tight sm:text-5xl">We couldn&apos;t load this page</h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 font-medium text-pine-soft/75">Try again. If it keeps happening, let the admin know.</p>
        <div className="mt-8 flex justify-center">
          <Button type="button" size="lg" className="gap-2" onClick={reset}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    </section>
  );
}
