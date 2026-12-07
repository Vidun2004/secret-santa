import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Gift, LockKeyhole } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminOverview } from "@/lib/db/admin";
import { cn } from "@/lib/utils";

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
  const overview = await getAdminOverview();
  const drawn = overview.drawStatus === "drawn";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">Draw</h1>
        <p className="text-sm text-cream/55">
          Start the draw once everyone has registered.
        </p>
      </div>

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Gift className="size-5 text-santa-red" aria-hidden="true" />
            <CardTitle className="text-xl">
              {drawn ? "The draw has started" : "Ready when you are"}
            </CardTitle>
          </div>
          <CardDescription className="text-pine-soft/65">
            {drawn
              ? `${overview.assignments} Secret Santa pairings were created for ${overview.activeParticipants} active participants.`
              : `${overview.activeParticipants} active participants are ready. Draw controls arrive in the next build phase.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge
              variant={drawn ? "default" : "secondary"}
              className={drawn ? "bg-santa-red text-cream" : ""}
            >
              {drawn ? "Drawn" : "Open"}
            </Badge>
            {drawn ? (
              <Badge variant="outline" className="border-pine-soft/20">
                {overview.revealed} of {overview.assignments} revealed
              </Badge>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/participants"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "border-pine-soft/20 text-pine-soft")}
            >
              Manage participants
            </Link>
            <Link
              href="/admin"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-pine-soft")}
            >
              Back to dashboard
            </Link>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-pine-soft/55">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Pairings stay hidden from the admin account.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
