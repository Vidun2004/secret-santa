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
    <div className="w-full max-w-xl rounded-2xl border-2 border-ink bg-cream p-6 shadow-[8px_8px_0px_0px_var(--ink)]">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="mt-6 h-64 w-full rounded-xl" />
      <div className="mt-5 flex justify-center">
        <Skeleton className="h-12 w-52" />
      </div>
    </div>
  );
}
