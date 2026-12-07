import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarX2, Gift } from "lucide-react";
import { Logo } from "@/components/theme/logo";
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
    <section className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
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
      <Card className="w-full max-w-md border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <CardHeader className="items-center gap-3 text-center">
          <Logo className="size-12" />
          <div className="flex size-12 items-center justify-center rounded-full bg-santa-red text-cream">
            <CalendarX2 className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Registration is closed</CardTitle>
          <CardDescription className="max-w-sm text-pine-soft/65">
            The Secret Santa draw has already started, so new registrations are
            paused. Please speak to the admin if you think this is a mistake.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <Link href="/" className="text-sm underline underline-offset-4">
            Back to home
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <CardHeader className="items-center gap-3 text-center">
        <Logo className="size-12" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          {eventTitle}
        </p>
        <CardTitle className="text-3xl leading-tight">
          Join the {companyName} Secret Santa
        </CardTitle>
        <CardDescription className="max-w-sm text-pine-soft/65">
          Register with your name, agree to the gift budget, and get your
          personal 4-digit code.
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-6">
        <div className="mb-5 flex items-center gap-2 rounded-lg bg-pine-soft/5 px-3 py-2 text-xs text-pine-soft/65">
          <Gift className="size-4 shrink-0 text-santa-red" aria-hidden="true" />
          <span>
            Suggested gift budget: <strong>LKR 3000</strong>. Keep it wrapped
            and secret until the reveal.
          </span>
        </div>

        {status === "unavailable" ? (
          <p className="mb-4 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-pine-soft/70">
            Registration may be temporarily unavailable. You can still try to
            submit the form.
          </p>
        ) : null}

        <RegisterForm />
      </CardContent>
    </Card>
  );
}

function RegisterCardSkeleton() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-gold/25 bg-cream/90 p-6 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-12 rounded-full bg-pine-soft/15" />
        <Skeleton className="h-3 w-28 bg-pine-soft/15" />
        <Skeleton className="h-8 w-64 bg-pine-soft/15" />
        <Skeleton className="h-4 w-72 bg-pine-soft/10" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-10 w-full bg-pine-soft/10" />
        <Skeleton className="h-20 w-full bg-pine-soft/10" />
        <Skeleton className="h-10 w-full bg-pine-soft/15" />
      </div>
    </div>
  );
}
