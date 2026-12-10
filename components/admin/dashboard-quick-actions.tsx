"use client";

import Link from "next/link";
import { ArrowRight, Eye, Gift, UserCheck } from "lucide-react";
import { useStealthMode } from "@/components/admin/stealth-mode";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const actions = [
  { href: "/admin/participants", icon: UserCheck, title: "Participants", desc: "Edit names, photos, active status and recover codes.", cta: "Manage participants", variant: "default" as const },
  { href: "/admin/draw", icon: Gift, title: "Draw", desc: "Force a few pairings, start the draw, or reset it.", cta: "Open draw controls", variant: "outline" as const },
  { href: "/admin/pairings", icon: Eye, title: "Pairings", desc: "See who gives to whom and who has revealed.", cta: "View pairings", variant: "outline" as const },
];

const HIDDEN_HREFS = new Set(["/admin/draw", "/admin/pairings"]);

export function DashboardQuickActions() {
  const stealth = useStealthMode();
  const visibleActions = stealth
    ? actions.filter((action) => !HIDDEN_HREFS.has(action.href))
    : actions;

  return (
    <div
      className={cn(
        "grid gap-4",
        visibleActions.length === 1 ? "sm:grid-cols-1" : "sm:grid-cols-3",
      )}
    >
      {visibleActions.map((item, i) => {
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
                <CardDescription className="text-pine-soft/70 font-medium">
                  {item.desc}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href={item.href}
                  className={cn(
                    buttonVariants({ variant: item.variant, size: "sm" }),
                    item.variant === "outline" && "bg-white",
                  )}
                >
                  {item.cta}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          </Reveal>
        );
      })}
    </div>
  );
}
