import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatLocalDateTime,
  formatTimeRemaining,
} from "@/lib/utils/datetime";

/**
 * High-visibility registration deadline banner.
 *
 * Deliberately loud: gold fill, heavy ink outline and hard shadow, so people
 * notice the closing time before they scan the form.
 */
export function RegistrationDeadline({
  closesAt,
  className,
}: {
  closesAt: string;
  className?: string;
}) {
  const remaining = formatTimeRemaining(closesAt);

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-lg border-2 border-ink bg-gold shadow-[4px_4px_0px_0px_var(--ink)]",
        className,
      )}
    >
      <span
        className="absolute inset-y-0 left-0 w-2.5 bg-santa-red"
        aria-hidden="true"
      />

      <div className="flex flex-col gap-2.5 py-3 pr-4 pl-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream shadow-[2px_2px_0px_0px_var(--ink)]">
            <CalendarClock
              className="size-5 text-santa-red motion-safe:animate-[soft-bounce_2.4s_ease-in-out_infinite]"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0">
            <p className="text-[0.68rem] font-extrabold tracking-[0.14em] text-pine-soft uppercase">
              Registration closes
            </p>
            <time
              dateTime={closesAt}
              className="block font-heading text-lg leading-tight font-bold tracking-tight text-pine-soft sm:text-xl"
            >
              {formatLocalDateTime(closesAt)}
            </time>
          </div>
        </div>

        {remaining ? (
          <span className="self-start rounded-md border-2 border-ink bg-cream px-2.5 py-1 text-xs font-black whitespace-nowrap text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)] sm:self-auto">
            {remaining}
          </span>
        ) : null}
      </div>
    </div>
  );
}
