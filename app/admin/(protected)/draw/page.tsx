import type { Metadata } from "next";
import { Suspense } from "react";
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">Draw</h1>
        <p className="text-sm text-cream/55">
          Force a few pairings for fun, then let the rest of the draw surprise
          everyone.
        </p>
      </div>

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
