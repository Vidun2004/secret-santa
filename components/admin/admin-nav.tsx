"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Shuffle, Eye, Settings } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useStealthMode } from "@/components/admin/stealth-mode";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", exact: true, icon: LayoutDashboard },
  { href: "/admin/participants", label: "Participants", exact: false, icon: Users },
  { href: "/admin/draw", label: "Draw", exact: false, icon: Shuffle },
  { href: "/admin/pairings", label: "Pairings", exact: false, icon: Eye },
  { href: "/admin/settings", label: "Settings", exact: false, icon: Settings },
];

const HIDDEN_HREFS = new Set(["/admin/draw", "/admin/pairings"]);

export function AdminNav() {
  const pathname = usePathname();
  const stealth = useStealthMode();

  const visibleItems = stealth
    ? items.filter((item) => !HIDDEN_HREFS.has(item.href))
    : items;

  return (
    <nav className="flex flex-wrap items-center gap-2">
      {visibleItems.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              buttonVariants({
                variant: active ? "default" : "outline",
                size: "sm",
              }),
              !active && "bg-cream text-pine-soft hover:bg-[#fff0cc]",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
