import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Eye, Gift, UserCheck, Users } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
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
  title: "Admin dashboard",
};

function statCard(
  label: string,
  value: string,
  hint: string,
  Icon: typeof Users,
) {
  return (
    <Card
      key={label}
      className="border-gold/20 bg-cream text-pine-soft shadow-lg shadow-black/10"
    >
      <CardHeader className="gap-1">
        <div className="flex items-center justify-between">
          <CardDescription className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-soft/55">
            {label}
          </CardDescription>
          <Icon className="size-4 text-santa-red" aria-hidden="true" />
        </div>
        <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 text-xs text-pine-soft/55">{hint}</CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const overview = await getAdminOverview();
  const drawn = overview.drawStatus === "drawn";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-cream/55">
          Everything you need before the big reveal.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {statCard(
          "Participants",
          String(overview.totalParticipants),
          `${overview.activeParticipants} active`,
          Users,
        )}
        {statCard(
          "Draw",
          drawn ? "Drawn" : "Open",
          drawn && overview.drawnAt
            ? `Started ${new Date(overview.drawnAt).toLocaleString()}`
            : "Waiting for you to start",
          Gift,
        )}
        {statCard(
          "Reveals",
          drawn ? `${overview.revealed} / ${overview.assignments}` : "—",
          drawn ? "Participants who opened their gift" : "Not started yet",
          Eye,
        )}
      </div>

      {drawn ? (
        <Card className="border-gold/25 bg-gold/10 text-cream">
          <CardContent className="flex flex-col gap-2 py-4 text-sm">
            <p className="font-medium text-gold">Participants are locked</p>
            <p className="text-cream/65">
              The draw has started, so registrations, edits, deactivations and
              deletions are closed. Reset the draw before changing the list.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-gold/25 bg-gold/10 text-cream">
          <CardContent className="flex flex-col gap-2 py-4 text-sm">
            <p className="font-medium text-gold">Registration is open</p>
            <p className="text-cream/65">
              Share the <code className="text-gold">/register</code> link with
              the office. Each participant gets a unique 4-digit code, and you
              can recover it at any time.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2 text-santa-red">
              <UserCheck className="size-4" aria-hidden="true" />
              <CardTitle>Participants</CardTitle>
            </div>
            <CardDescription className="text-pine-soft/65">
              Edit names, upload photos, toggle active accounts, recover codes
              and remove people.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/participants"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "gap-1.5",
              )}
            >
              Manage participants
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2 text-santa-red">
              <Gift className="size-4" aria-hidden="true" />
              <CardTitle>Draw</CardTitle>
            </div>
            <CardDescription className="text-pine-soft/65">
              Force a few pairings for fun, start the draw and reset it if you
              need to change something.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/draw"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 border-pine-soft/20 text-pine-soft",
              )}
            >
              Open draw controls
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2 text-santa-red">
              <Eye className="size-4" aria-hidden="true" />
              <CardTitle>Pairings</CardTitle>
            </div>
            <CardDescription className="text-pine-soft/65">
              See who gives to whom and who has already revealed their gift.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/pairings"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 border-pine-soft/20 text-pine-soft",
              )}
            >
              View pairings
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-cream/35">
        Admin view only: you can see every pairing and reveal status. Participants
        still only ever see their own Secret Santa.
      </p>
    </div>
  );
}
