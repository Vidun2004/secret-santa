import type { Metadata } from "next";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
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
    <div className="flex flex-col gap-5">
      <Reveal className="flex flex-col gap-2">
        <p className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-ink bg-[#bde7d2] px-3 py-1 text-xs font-black tracking-wide text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
          <Users className="size-3.5" aria-hidden="true" />
          The nice list
        </p>
        <h1 className="font-heading text-3xl font-black text-cream sm:text-4xl">Participants</h1>
        <p className="text-sm font-medium text-cream/75">
          Self-registration is open{overview.drawStatus === "drawn" ? " but currently locked by the draw" : ""}.
        </p>
      </Reveal>

      <ParticipantsManager
        participants={participants}
        drawLocked={overview.drawStatus === "drawn"}
      />
    </div>
  );
}
