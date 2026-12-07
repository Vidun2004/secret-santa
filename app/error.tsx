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
      <div className="w-full max-w-lg rounded-2xl border border-santa-red/30 bg-cream/95 p-8 text-center text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-santa-red text-cream shadow-lg">
          <TriangleAlert className="size-7" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          Tangled lights
        </p>
        <h1 className="mt-2 font-heading text-3xl leading-tight">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-pine-soft/65">
          The page could not load. Try again — if it keeps happening, tell the
          admin.
        </p>

        <div className="mt-6 flex justify-center">
          <Button type="button" size="lg" className="gap-2" onClick={reset}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    </section>
  );
}
