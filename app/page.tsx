import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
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
import { getRegistrationState } from "@/lib/db/registration";
import { formatLocalDateTime } from "@/lib/utils/datetime";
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

  // Cache Components: read the draw status at request time.
  await connection();
  const { status, registrationClosesAt } = await getRegistrationState();
  const canRegister = status === "open";

  return (
    <Reveal className="w-full max-w-lg">
      <Card className="relative w-full bg-cream text-pine-soft">
        <CardHeader className="items-center gap-2 px-6 pt-6 pb-0 text-center sm:px-7">
          <CardTitle className="text-4xl leading-[0.95] sm:text-5xl">
            Find your <span className="text-santa-red">Secret Santa</span>
          </CardTitle>
          <CardDescription className="text-sm font-medium text-pine-soft/70">
            {canRegister
              ? "Add your name and get your 4-digit code. The reveal opens when the draw starts."
              : "Enter your 4-digit code."}
          </CardDescription>
          {canRegister && registrationClosesAt ? (
            <p className="text-xs font-semibold text-pine-soft/60">
              Registration closes {formatLocalDateTime(registrationClosesAt)}.
            </p>
          ) : null}
          {status === "closed" && registrationClosesAt ? (
            <p className="text-xs font-semibold text-pine-soft/60">
              Registration closed {formatLocalDateTime(registrationClosesAt)}.
            </p>
          ) : null}
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-6 pt-5 pb-6 sm:px-7">
          {canRegister ? (
            <div className="flex flex-col gap-3 pt-1">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group h-12 w-full text-base motion-safe:animate-[soft-bounce_2.4s_ease-in-out_infinite] hover:[animation-play-state:paused]",
                )}
              >
                <Gift className="size-5 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true" />
                Register now
              </Link>
              <p className="text-center text-xs font-medium text-pine-soft/55">
                Takes less than a minute.
              </p>
              <div className="flex justify-center border-t-2 border-dashed border-ink/15 pt-4">
                <Link
                  href="/admin/login"
                  className="text-sm font-semibold text-pine-soft/55 underline decoration-2 underline-offset-4 transition-colors hover:text-pine-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
                >
                  Admin
                </Link>
              </div>
            </div>
          ) : (
            <>
              <ParticipantLoginForm />
              <div className="flex justify-end border-t-2 border-dashed border-ink/15 pt-4 text-sm">
                <Link
                  href="/admin/login"
                  className="font-semibold text-pine-soft/55 underline decoration-2 underline-offset-4 transition-colors hover:text-pine-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
                >
                  Admin
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </Reveal>
  );
}

function HomeCardSkeleton() {
  return (
    <div className="w-full max-w-lg rounded-xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0px_0px_var(--ink)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="mt-6 flex flex-col gap-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="mx-auto h-3 w-36" />
      </div>
    </div>
  );
}
