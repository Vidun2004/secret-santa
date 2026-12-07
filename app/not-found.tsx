import Link from "next/link";
import { Gift, Home } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <Reveal className="w-full max-w-lg">
        <div className="w-full rounded-2xl border-2 border-ink bg-cream p-8 text-center text-pine-soft shadow-[8px_8px_0px_0px_var(--ink)] sm:p-10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-xl border-2 border-ink bg-santa-red text-cream shadow-[4px_4px_0px_0px_var(--ink)]">
            <Gift className="size-8" aria-hidden="true" />
          </div>
          <p className="mt-6 inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.18em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">Page not found</p>
          <h1 className="mt-4 font-heading text-4xl font-black leading-tight sm:text-5xl">This page isn&apos;t here</h1>
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 font-medium text-pine-soft/75">The link may be old or mistyped. Head back home to sign in.</p>
          <div className="mt-8 flex justify-center">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
              <Home className="size-4" aria-hidden="true" />
              Go home
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
