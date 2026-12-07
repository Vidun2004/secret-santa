import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { ParticipantsManager } from "@/components/admin/participants-manager";
import { getAdminOverview, getAdminParticipants } from "@/lib/db/admin";

export const metadata: Metadata = {
  title: "Participants",
};

export default function AdminParticipantsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <ParticipantsContent />
    </Suspense>
  );
}

async function ParticipantsContent() {
  const [participants, overview] = await Promise.all([
    getAdminParticipants(),
    getAdminOverview(),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">
          Participants
        </h1>
        <p className="text-sm text-cream/55">
          Self-registration is open{overview.drawStatus === "drawn" ? " but currently locked by the draw" : ""}.
        </p>
      </div>

      <ParticipantsManager
        participants={participants}
        drawLocked={overview.drawStatus === "drawn"}
      />
    </div>
  );
}
