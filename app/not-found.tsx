import Link from "next/link";
import { Gift, Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-gold/25 bg-cream/95 p-8 text-center text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-santa-red text-cream shadow-lg">
          <Gift className="size-7" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          Wrong chimney
        </p>
        <h1 className="mt-2 font-heading text-3xl leading-tight">
          This page is not under the tree
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-pine-soft/65">
          The link may be old or mistyped. Head back home and try again — the
          Secret Santa is waiting.
        </p>

        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg" }), "gap-2")}
          >
            <Home className="size-4" aria-hidden="true" />
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
