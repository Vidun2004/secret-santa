import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Gift, Snowflake, TreePine } from "lucide-react";
import { ParticipantLoginForm } from "@/components/auth/participant-login-form";
import { Reveal } from "@/components/motion/reveal";
import { Logo } from "@/components/theme/logo";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getParticipantSession } from "@/lib/auth/participant-session";
import { getEventTitle } from "@/lib/db/settings";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-10 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-16 hidden rotate-[-8deg] rounded-xl border-2 border-ink bg-gold px-4 py-2 text-sm font-black text-pine-soft shadow-[4px_4px_0px_0px_var(--ink)] md:block">
          <span className="flex items-center gap-2"><TreePine className="size-4" /> Ho ho ho</span>
        </div>
        <div className="absolute right-[8%] top-24 hidden rotate-[7deg] rounded-xl border-2 border-ink bg-santa-red px-4 py-2 text-sm font-black text-cream shadow-[4px_4px_0px_0px_var(--ink)] lg:block">
          <span className="flex items-center gap-2"><Snowflake className="size-4" /> Secret mission</span>
        </div>
        <div className="absolute bottom-10 left-[10%] hidden size-20 rotate-12 rounded-2xl border-2 border-ink bg-[#3da57c] shadow-[4px_4px_0px_0px_var(--ink)] lg:block" />
        <div className="absolute -bottom-8 right-[12%] hidden size-28 -rotate-6 rounded-full border-2 border-ink bg-gold/80 shadow-[4px_4px_0px_0px_var(--ink)] md:block" />
      </div>

      <Suspense fallback={<HomeCardSkeleton />}>
        <HomeCard />
      </Suspense>
    </section>
  );
}

async function HomeCard() {
  const session = await getParticipantSession();
  if (session) redirect("/pick");

  const eventTitle = await getEventTitle();

  return (
    <Reveal className="relative w-full max-w-lg">
      <div aria-hidden="true" className="absolute -top-4 left-8 z-10 rounded-md border-2 border-ink bg-santa-red px-3 py-1 text-xs font-black tracking-wide text-cream shadow-[3px_3px_0px_0px_var(--ink)]">
        TOP SECRET
      </div>
      <Card className="relative w-full overflow-visible bg-cream text-pine-soft">
        <CardHeader className="items-center gap-4 px-6 pt-10 pb-0 text-center sm:px-8">
          <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-[4px_4px_0px_0px_var(--ink)]">
            <Logo className="size-12" />
          </div>
          <div className="space-y-3">
            <p className="inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
              {eventTitle}
            </p>
            <CardTitle className="text-4xl leading-[0.95] sm:text-5xl">
              Find your
              <span className="mt-1 block text-santa-red">Secret Santa</span>
            </CardTitle>
            <CardDescription className="mx-auto max-w-sm text-[15px] leading-6 font-medium text-pine-soft/75">
              Pop in your 4-digit code and unwrap your mission.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 px-6 pt-6 pb-8 sm:px-8">
          <ParticipantLoginForm />

          <div className="flex flex-col items-center gap-4 border-t-2 border-dashed border-ink/15 pt-5 text-center">
            <p className="text-sm font-medium text-pine-soft/70">Need to join the gift exchange?</p>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-w-48 bg-white",
              )}
            >
              <Gift className="size-4" aria-hidden="true" />
              Register now
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/admin/login"
              className="text-xs font-semibold text-pine-soft/55 underline decoration-2 underline-offset-4 transition-colors hover:text-pine-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              Admin sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </Reveal>
  );
}

function HomeCardSkeleton() {
  return (
    <div className="relative w-full max-w-lg rounded-xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0px_0px_var(--ink)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-16 rounded-2xl" />
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}
