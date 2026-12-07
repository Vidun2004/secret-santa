import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarX2, Gift } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { RegisterForm } from "@/components/register/register-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { companyName } from "@/lib/config";
import { getRegistrationStatus } from "@/lib/db/registration";
import { getEventTitle } from "@/lib/db/settings";

export const metadata: Metadata = {
  title: "Register",
};

export default function RegisterPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-6 sm:py-8">
      <Suspense fallback={<RegisterCardSkeleton />}>
        <RegistrationCard />
      </Suspense>
    </section>
  );
}

async function RegistrationCard() {
  // Reads the draw status at request time (Cache Components has no
  // `export const dynamic`).
  await connection();
  const [status, eventTitle] = await Promise.all([
    getRegistrationStatus(),
    getEventTitle(),
  ]);

  if (status === "drawn") {
    return (
      <Reveal className="w-full max-w-md">
        <Card className="w-full bg-cream text-pine-soft">
          <CardHeader className="items-center gap-3 px-6 pt-6 pb-0 text-center sm:px-7">
            <div className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-gold text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
              <CalendarX2 className="size-6" aria-hidden="true" />
            </div>
            <CardTitle className="text-3xl">Registration is closed</CardTitle>
            <CardDescription className="max-w-xs text-sm font-medium text-pine-soft/70">
              The draw has already started.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center px-6 pt-5 pb-6 sm:px-7">
            <Link href="/" className="text-sm font-bold text-pine-soft underline decoration-2 underline-offset-4">Back home</Link>
          </CardContent>
        </Card>
      </Reveal>
    );
  }

  return (
    <Reveal className="w-full max-w-lg">
      <Card className="w-full bg-cream text-pine-soft">
        <CardHeader className="items-center gap-2 px-6 pt-6 pb-0 text-center sm:px-7">
          <p className="inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
            {eventTitle}
          </p>
          <CardTitle className="text-4xl leading-[0.95] sm:text-5xl">
            Join the <span className="text-santa-red">Secret Santa</span>
          </CardTitle>
          <CardDescription className="text-sm font-medium text-pine-soft/70">
            Add your name and get your 4-digit code.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-6 pt-5 pb-6 sm:px-7">
          <p className="inline-flex w-fit items-center gap-2 self-center rounded-md border-2 border-ink bg-gold/15 px-3 py-1.5 text-xs font-bold text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
            <Gift className="size-3.5 text-santa-red" aria-hidden="true" />
            Gift budget: LKR 3,000
          </p>

          {status === "unavailable" ? (
            <p className="rounded-lg border-2 border-ink bg-gold/20 px-3 py-2 text-sm font-medium text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
              Registration may be temporarily unavailable.
            </p>
          ) : null}

          <RegisterForm />
        </CardContent>
      </Card>
    </Reveal>
  );
}

function RegisterCardSkeleton() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-white/10 bg-cream/95 p-8 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.75)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-12 rounded-full bg-pine-soft/10" />
        <Skeleton className="h-3 w-28 bg-pine-soft/10" />
        <Skeleton className="h-10 w-64 bg-pine-soft/10" />
        <Skeleton className="h-4 w-72 bg-pine-soft/10" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-16 w-full bg-pine-soft/10" />
        <Skeleton className="h-12 w-full bg-pine-soft/10" />
        <Skeleton className="h-20 w-full bg-pine-soft/10" />
        <Skeleton className="h-11 w-full bg-pine-soft/10" />
      </div>
    </div>
  );
}
