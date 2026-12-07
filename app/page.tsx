import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Gift } from "lucide-react";
import { ParticipantLoginForm } from "@/components/auth/participant-login-form";
import { Reveal } from "@/components/motion/reveal";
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
    <section className="relative flex flex-1 items-center justify-center px-4 py-6 sm:py-8">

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
    <Reveal className="w-full max-w-lg">
      <Card className="relative w-full bg-cream text-pine-soft">
        <CardHeader className="items-center gap-2 px-6 pt-6 pb-0 text-center sm:px-7">
          <p className="inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
            {eventTitle}
          </p>
          <CardTitle className="text-4xl leading-[0.95] sm:text-5xl">
            Find your <span className="text-santa-red">Secret Santa</span>
          </CardTitle>
          <CardDescription className="text-sm font-medium text-pine-soft/70">
            Enter your 4-digit code.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-6 pt-5 pb-6 sm:px-7">
          <ParticipantLoginForm />
          <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/15 pt-4 text-sm">
            <Link href="/register" className={cn(buttonVariants({ variant: "outline" }), "bg-white")}>
              <Gift className="size-4" aria-hidden="true" />
              Register now
            </Link>
            <Link href="/admin/login" className="font-semibold text-pine-soft/55 underline decoration-2 underline-offset-4 transition-colors hover:text-pine-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60">
              Admin
            </Link>
          </div>
        </CardContent>
      </Card>
    </Reveal>
  );
}

function HomeCardSkeleton() {
  return (
    <div className="w-full max-w-lg rounded-xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0px_0px_var(--ink)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="mt-6 flex flex-col gap-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}
