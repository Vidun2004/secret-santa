import { Suspense, type ReactNode } from "react";
import { logoutAdmin } from "@/app/admin/(protected)/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth/admin";

// Admin screens are auth-gated and should block until the session is checked,
// rather than trying to prerender a static shell. This also silences the
// Cache Components "uncached data outside Suspense" navigation warning for the
// dashboard queries below this layout.
export const instant = false;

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
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            Admin
          </p>
          <p className="text-sm text-cream/60">{admin.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminNav />
          <form action={logoutAdmin}>
            <Button type="submit" variant="outline" size="sm">
              Log out
            </Button>
          </form>
        </div>
      </div>

      {children}
    </div>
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
