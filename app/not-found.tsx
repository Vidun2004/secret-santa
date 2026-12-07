import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-8">
      <Reveal className="w-full max-w-md">
        <div className="w-full rounded-2xl border-2 border-ink bg-cream p-8 text-center text-pine-soft shadow-[6px_6px_0px_0px_var(--ink)]">
          <p className="text-[11px] font-black tracking-[0.18em] text-pine-soft/55">404</p>
          <h1 className="mt-2 font-heading text-4xl font-black leading-tight">Page not found</h1>
          <p className="mx-auto mt-2 max-w-xs text-sm font-medium text-pine-soft/70">This link doesn&apos;t lead anywhere.</p>
          <div className="mt-6 flex justify-center">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
              Go home
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
