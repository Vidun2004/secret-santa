import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Gift } from "lucide-react";
import { ParticipantLoginForm } from "@/components/auth/participant-login-form";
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
import { eventTitle } from "@/lib/config";
import { getActiveParticipantNames } from "@/lib/db/participants";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 size-[36rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-pine-soft/60 blur-3xl" />
        <div className="absolute -bottom-24 right-0 size-72 rounded-full bg-santa-red/10 blur-3xl" />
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

  const participants = await getActiveParticipantNames();

  return (
    <Card className="relative w-full max-w-lg border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <CardHeader className="items-center gap-3 text-center">
        <Logo className="size-12" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          {eventTitle}
        </p>
        <CardTitle className="text-3xl leading-tight text-balance sm:text-4xl">
          Who&apos;s ready to be a Secret Santa?
        </CardTitle>
        <CardDescription className="max-w-sm text-pine-soft/70">
          Pick your name, enter your 4-digit code, and step into the Christmas
          carousel.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 pb-7">
        <ParticipantLoginForm participants={participants} />

        <div className="flex flex-col items-center gap-3 border-t border-pine-soft/10 pt-5 text-center">
          <p className="text-sm text-pine-soft/65">
            Not registered yet? Join in a few seconds.
          </p>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-2 border-pine-soft/25 text-pine-soft",
            )}
          >
            <Gift className="size-4" aria-hidden="true" />
            Register now
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>

          <Link
            href="/admin/login"
            className="text-xs text-pine-soft/45 underline underline-offset-4 hover:text-pine-soft/70"
          >
            Admin sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function HomeCardSkeleton() {
  return (
    <div className="relative w-full max-w-lg rounded-xl border border-gold/25 bg-cream/90 p-6 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-12 rounded-full bg-pine-soft/15" />
        <Skeleton className="h-3 w-28 bg-pine-soft/15" />
        <Skeleton className="h-8 w-64 bg-pine-soft/15" />
        <Skeleton className="h-4 w-72 bg-pine-soft/10" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-4 w-24 bg-pine-soft/10" />
        <Skeleton className="h-10 w-full bg-pine-soft/10" />
        <Skeleton className="h-32 w-full bg-pine-soft/10" />
        <Skeleton className="h-10 w-full bg-pine-soft/15" />
      </div>
    </div>
  );
}
