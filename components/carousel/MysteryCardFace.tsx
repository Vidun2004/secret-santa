import { cn } from "@/lib/utils";

const VARIANTS = [
  "from-[#c62828] via-[#b31f2b] to-[#7e1616]",
  "from-[#14513f] via-[#0f4234] to-[#082c22]",
  "from-[#9b1f2e] via-[#861927] to-[#5d0f1b]",
];

export function MysteryCardFace({
  variant = 0,
  className,
  label = "?",
}: {
  variant?: number;
  className?: string;
  label?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-xl border-2 border-gold/60 bg-gradient-to-br shadow-[0_20px_50px_-20px_rgba(0,0,0,0.75)]",
        VARIANTS[variant % VARIANTS.length],
        className,
      )}
    >
      <div className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-gradient-to-b from-gold via-[#ffe6a0] to-gold opacity-90" />
      <div className="absolute inset-x-0 top-1/2 h-[13%] -translate-y-1/2 bg-gradient-to-r from-gold via-[#ffe6a0] to-gold opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.22),transparent_38%),radial-gradient(circle_at_78%_72%,rgba(0,0,0,0.25),transparent_45%)]" />

      <div className="absolute inset-0 flex flex-col items-center justify-between p-3">
        <span className="text-[8px] font-semibold uppercase tracking-[0.24em] text-cream/75">
          Secret Santa
        </span>
        <span
          aria-hidden="true"
          className="font-heading text-4xl leading-none text-cream drop-shadow-[0_3px_0_rgba(0,0,0,0.25)] sm:text-5xl"
        >
          {label}
        </span>
        <span className="text-[8px] uppercase tracking-[0.24em] text-cream/50">
          Mystery gift
        </span>
      </div>
    </div>
  );
}
