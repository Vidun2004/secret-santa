import { Suspense } from "react";
import type { Metadata } from "next";
import { PickExperience } from "@/components/reveal/pick-experience";
import { Skeleton } from "@/components/ui/skeleton";
import { requireParticipant } from "@/lib/auth/participant-session";
import { getPickView } from "@/lib/db/pick";
import { getEventTitle } from "@/lib/db/settings";

export const metadata: Metadata = {
  title: "Your pick",
};

export default function PickPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
      <Suspense fallback={<PickCardSkeleton />}>
        <PickContent />
      </Suspense>
    </section>
  );
}

async function PickContent() {
  const session = await requireParticipant();
  const [view, eventTitle] = await Promise.all([
    getPickView(session.participantId),
    getEventTitle(),
  ]);

  return (
    <PickExperience
      participantName={session.name}
      initialView={view}
      eventTitle={eventTitle}
    />
  );
}

function PickCardSkeleton() {
  return (
    <div className="w-full max-w-xl rounded-xl border border-gold/25 bg-cream/90 p-6 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-3 w-28 bg-pine-soft/15" />
        <Skeleton className="h-8 w-52 bg-pine-soft/15" />
        <Skeleton className="h-4 w-72 bg-pine-soft/10" />
      </div>
      <Skeleton className="mt-6 h-64 w-full rounded-xl bg-pine-soft/10" />
      <div className="mt-5 flex justify-center">
        <Skeleton className="h-11 w-52 bg-pine-soft/15" />
      </div>
    </div>
  );
}
