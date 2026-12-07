import { Skeleton } from "@/components/ui/skeleton";

/** Shared loading placeholder for admin pages while request-time data loads. */
export function AdminPageSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28 bg-white/10" />
        <Skeleton className="h-8 w-56 bg-white/10" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-28 w-full rounded-xl bg-white/10" />
        ))}
      </div>

      <Skeleton className="h-64 w-full rounded-xl bg-white/10" />
    </div>
  );
}
