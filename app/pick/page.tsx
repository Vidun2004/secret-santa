import { Suspense } from "react";
import type { Metadata } from "next";
import { LogOut, Sparkles } from "lucide-react";
import { logoutParticipantAction } from "@/app/pick/actions";
import { Logo } from "@/components/theme/logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireParticipant } from "@/lib/auth/participant-session";
import { eventTitle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Your pick",
};

export default function PickPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Suspense fallback={<PickCardSkeleton />}>
        <PickCard />
      </Suspense>
    </section>
  );
}

async function PickCard() {
  const session = await requireParticipant();

  return (
    <Card className="w-full max-w-lg border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <CardHeader className="items-center gap-3 text-center">
        <Logo className="size-12" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          {eventTitle}
        </p>
        <div className="flex size-12 items-center justify-center rounded-full bg-santa-red text-cream">
          <Sparkles className="size-6" aria-hidden="true" />
        </div>
        <CardTitle className="text-3xl leading-tight">
          Hello, {session.name}!
        </CardTitle>
        <CardDescription className="max-w-sm text-pine-soft/70">
          You are signed in. The mystery carousel and your Secret Santa reveal
          arrive in the next phase.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex justify-center pb-7">
        <form action={logoutParticipantAction}>
          <Button type="submit" variant="outline" className="gap-2">
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PickCardSkeleton() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-gold/25 bg-cream/90 p-6 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-12 rounded-full bg-pine-soft/15" />
        <Skeleton className="h-3 w-28 bg-pine-soft/15" />
        <Skeleton className="size-12 rounded-full bg-pine-soft/15" />
        <Skeleton className="h-8 w-52 bg-pine-soft/15" />
        <Skeleton className="h-4 w-72 bg-pine-soft/10" />
      </div>
      <div className="mt-8 flex justify-center">
        <Skeleton className="h-10 w-28 bg-pine-soft/10" />
      </div>
    </div>
  );
}
