import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Eye, Gift, Users } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDrawData } from "@/lib/db/draw";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pairings",
};

export default function AdminPairingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <PairingsContent />
    </Suspense>
  );
}

async function PairingsContent() {
  const draw = await getDrawData();

  if (draw.drawStatus === "open") {
    return (
      <div className="flex flex-col gap-5">
        <Reveal className="flex flex-col gap-2">
          <p className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-ink bg-gold px-3 py-1 text-xs font-black tracking-wide text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
            <Eye className="size-3.5" aria-hidden="true" />
            Secret list
          </p>
          <h1 className="font-heading text-3xl font-black text-cream sm:text-4xl">Pairings</h1>
          <p className="text-sm font-medium text-cream/75">The draw has not started yet, so there is nothing to show.</p>
        </Reveal>

        <Reveal delay={0.05}>
          <Card className="bg-cream text-pine-soft">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-md border-2 border-ink bg-santa-red text-cream shadow-[2px_2px_0px_0px_var(--ink)]"><Gift className="size-4" aria-hidden="true" /></div>
                <CardTitle className="text-xl">Draw not started</CardTitle>
              </div>
              <CardDescription className="font-medium text-pine-soft/70">Start the draw to create the pairings. You can force a few pairs first if you want to.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin/draw" className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}>Go to draw</Link>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">
          Pairings
        </h1>
        <p className="text-sm text-cream/55">
          Full admin view of who gives to whom, and who has revealed their gift.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader className="gap-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-soft/55">
              Pairings
            </CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {draw.assignments.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader className="gap-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-soft/55">
              Revealed
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl tabular-nums">
              {draw.revealedCount}
              <Eye className="size-5 text-santa-red" aria-hidden="true" />
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader className="gap-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-[0.2em] text-pine-soft/55">
              Active people
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl tabular-nums">
              {draw.activeParticipants.length}
              <Users className="size-5 text-santa-red" aria-hidden="true" />
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader>
          <CardTitle className="text-xl">Everyone&apos;s Secret Santa</CardTitle>
          <CardDescription className="text-pine-soft/65">
            Keep this screen to yourself — it contains every pairing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {draw.assignments.length === 0 ? (
            <p className="rounded-lg border border-dashed border-pine-soft/25 px-4 py-8 text-center text-sm text-pine-soft/60">
              No pairings were found for this draw.
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-pine-soft/15">
              <Table>
                <TableHeader>
                  <TableRow className="bg-pine-soft/5 hover:bg-pine-soft/5">
                    <TableHead className="px-3">Giver</TableHead>
                    <TableHead className="px-3">Gives to</TableHead>
                    <TableHead className="px-3">Revealed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {draw.assignments.map((assignment) => (
                    <TableRow key={assignment.giverId}>
                      <TableCell className="px-3 py-2.5">
                        <p className="font-medium">{assignment.giverName}</p>
                        <p className="text-xs text-pine-soft/55">
                          {assignment.giverDepartment ?? "No department"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <p className="font-medium">{assignment.receiverName}</p>
                        <p className="text-xs text-pine-soft/55">
                          {assignment.receiverDepartment ?? "No department"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        {assignment.revealedAt ? (
                          <Badge className="bg-pine-soft text-cream">
                            {new Date(assignment.revealedAt).toLocaleString()}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-pine-soft/25">
                            Not yet
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
