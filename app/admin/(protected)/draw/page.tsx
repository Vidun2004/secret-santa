import type { Metadata } from "next";
import { Suspense } from "react";
import { Gift } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { DrawManager } from "@/components/admin/draw-manager";
import { getDrawData } from "@/lib/db/draw";

export const metadata: Metadata = {
  title: "Draw",
};

export default function AdminDrawPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <DrawContent />
    </Suspense>
  );
}

async function DrawContent() {
  const draw = await getDrawData();

  return (
    <div className="flex flex-col gap-5">
      <Reveal className="flex flex-col gap-2">
        <p className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-ink bg-santa-red px-3 py-1 text-xs font-black tracking-wide text-cream shadow-[3px_3px_0px_0px_var(--ink)]">
          <Gift className="size-3.5" aria-hidden="true" />
          The big moment
        </p>
        <h1 className="font-heading text-3xl font-black text-cream sm:text-4xl">Draw</h1>
        <p className="text-sm font-medium text-cream/75">
          Force a few pairings for fun, then let the rest surprise everyone.
        </p>
      </Reveal>

      <DrawManager
        drawStatus={draw.drawStatus}
        drawnAt={draw.drawnAt}
        participants={draw.participants}
        activeParticipants={draw.activeParticipants}
        assignments={draw.assignments}
        revealedCount={draw.revealedCount}
      />
    </div>
  );
}
