"use client";

import { useEffect } from "react";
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
    <section className="flex flex-1 items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border-2 border-ink bg-cream p-8 text-center text-pine-soft shadow-[6px_6px_0px_0px_var(--ink)]">
        <p className="text-[11px] font-black tracking-[0.18em] text-pine-soft/55">Oops</p>
        <h1 className="mt-2 font-heading text-4xl font-black leading-tight">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm font-medium text-pine-soft/70">Please try again.</p>
        <div className="mt-6 flex justify-center">
          <Button type="button" size="lg" onClick={reset}>
            Try again
          </Button>
        </div>
      </div>
    </section>
  );
}
