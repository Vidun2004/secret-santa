import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Eye, Gift, Sparkles, UserCheck, Users } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { Reveal } from "@/components/motion/reveal";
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
  delay: number,
) {
  return (
    <Reveal delay={delay}>
      <Card className="bg-cream text-pine-soft">
        <CardHeader className="gap-2">
          <div className="flex items-center justify-between">
            <CardDescription className="text-xs font-black tracking-[0.14em] text-pine-soft/60">
              {label}
            </CardDescription>
            <div className="flex size-9 items-center justify-center rounded-md border-2 border-ink bg-gold shadow-[2px_2px_0px_0px_var(--ink)]">
              <Icon className="size-4 text-pine-soft" aria-hidden="true" />
            </div>
          </div>
          <CardTitle className="text-4xl font-black tabular-nums">{value}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 text-sm font-medium text-pine-soft/65">{hint}</CardContent>
      </Card>
    </Reveal>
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
      <Reveal className="flex flex-col gap-2">
        <p className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-ink bg-gold px-3 py-1 text-xs font-black tracking-wide text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Santa control room
        </p>
        <h1 className="font-heading text-3xl font-black text-cream sm:text-4xl">Dashboard</h1>
        <p className="text-sm font-medium text-cream/75">Everything you need before the big reveal.</p>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-3">
        {statCard("Participants", String(overview.totalParticipants), `${overview.activeParticipants} active`, Users, 0.05)}
        {statCard("Draw", drawn ? "Drawn" : "Open", drawn && overview.drawnAt ? `Started ${new Date(overview.drawnAt).toLocaleString()}` : "Waiting for you to start", Gift, 0.1)}
        {statCard("Reveals", drawn ? `${overview.revealed} / ${overview.assignments}` : "—", drawn ? "People who opened their gift" : "Not started yet", Eye, 0.15)}
      </div>

      <Reveal delay={0.2}>
        <Card className={cn("text-pine-soft", drawn ? "bg-[#ffdca8]" : "bg-[#dff3e8]")}>
          <CardContent className="flex flex-col gap-2 py-5 text-sm">
            <p className="text-base font-black">{drawn ? "Participants are locked" : "Registration is open"}</p>
            <p className="font-medium text-pine-soft/75">
              {drawn
                ? "The draw has started, so registrations, edits, deactivations and deletions are closed. Reset the draw before changing the list."
                : <>Share the <code className="rounded border border-ink/20 bg-white/70 px-1.5 py-0.5 font-bold">/register</code> link with the office. Each participant gets a unique 4-digit code.</>}
            </p>
          </CardContent>
        </Card>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/participants", icon: UserCheck, title: "Participants", desc: "Edit names, photos, active status and recover codes.", cta: "Manage participants", variant: "default" as const },
          { href: "/admin/draw", icon: Gift, title: "Draw", desc: "Force a few pairings, start the draw, or reset it.", cta: "Open draw controls", variant: "outline" as const },
          { href: "/admin/pairings", icon: Eye, title: "Pairings", desc: "See who gives to whom and who has revealed.", cta: "View pairings", variant: "outline" as const },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.href} delay={0.25 + i * 0.05}>
              <Card className="h-full bg-cream text-pine-soft">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="flex size-8 items-center justify-center rounded-md border-2 border-ink bg-santa-red text-cream shadow-[2px_2px_0px_0px_var(--ink)]">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                  </div>
                  <CardDescription className="text-pine-soft/70 font-medium">{item.desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={item.href} className={cn(buttonVariants({ variant: item.variant, size: "sm" }), item.variant === "outline" && "bg-white")}>
                    {item.cta}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
      </div>

      <p className="text-xs font-medium text-cream/60">Admin view only: you can see every pairing. Participants only see their own pick.</p>
    </div>
  );
}
