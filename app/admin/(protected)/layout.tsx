import { Suspense, type ReactNode } from "react";
import { LogOut, Shield } from "lucide-react";
import { logoutAdmin } from "@/app/admin/(protected)/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { StealthModeProvider } from "@/components/admin/stealth-mode";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth/admin";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return (
    <StealthModeProvider>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 rounded-xl border-2 border-ink bg-cream p-4 shadow-[6px_6px_0px_0px_var(--ink)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg border-2 border-ink bg-gold text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
              <Shield className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-black tracking-[0.16em] text-pine-soft/60">
                Admin workshop
              </p>
              <p className="text-sm font-semibold text-pine-soft">{admin.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminNav />
            <form action={logoutAdmin}>
              <Button type="submit" variant="outline" size="sm" className="bg-white">
                <LogOut className="size-3.5" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </div>
        </div>

        {children}
      </div>
    </StealthModeProvider>
  );
}

function AdminShellSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-16 bg-white/10" />
          <Skeleton className="h-4 w-40 bg-white/10" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-7 w-24 bg-white/10" />
          <Skeleton className="h-7 w-20 bg-white/10" />
          <Skeleton className="h-7 w-16 bg-white/10" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton
            key={item}
            className="h-28 w-full rounded-xl bg-white/10"
          />
        ))}
      </div>
    </div>
  );
}
