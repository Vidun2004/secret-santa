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
    <section className="flex flex-1 items-center justify-center px-4 py-5 sm:py-6">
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
    <div className="w-full max-w-2xl rounded-xl border-2 border-ink bg-cream p-5 shadow-[6px_6px_0px_0px_var(--ink)]">
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-48" />
      </div>
      <Skeleton className="mt-4 h-56 w-full rounded-xl sm:h-72" />
      <div className="mt-4 flex justify-center">
        <Skeleton className="h-11 w-48" />
      </div>
    </div>
  );
}
