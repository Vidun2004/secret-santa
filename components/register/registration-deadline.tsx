import { cn } from "@/lib/utils";
import { formatEventDateTime, formatTimeRemaining } from "@/lib/utils/datetime";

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
      <div className="flex flex-col gap-2.5 py-3 pr-4 pl-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-extrabold tracking-[0.14em] text-pine-soft uppercase">
              Registration closes
            </p>
            <time
              dateTime={closesAt}
              className="block font-heading text-lg leading-tight font-bold tracking-tight text-pine-soft sm:text-xl"
            >
              {formatEventDateTime(closesAt)}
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
