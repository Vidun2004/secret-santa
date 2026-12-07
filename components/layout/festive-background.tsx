import { cn } from "@/lib/utils";

const items = [
  { kind: "tree", className: "left-[3%] top-[12%] hidden md:block", size: 54, rotate: -8 },
  { kind: "gift", className: "right-[4%] top-[14%] hidden md:block", size: 46, rotate: 10 },
  { kind: "star", className: "left-[6%] bottom-[18%] hidden lg:block", size: 42, rotate: -12 },
  { kind: "candy", className: "right-[6%] bottom-[16%] hidden lg:block", size: 44, rotate: 12 },
  { kind: "spark", className: "left-[14%] top-[22%] hidden xl:block", size: 28, rotate: 0 },
  { kind: "spark", className: "right-[14%] top-[28%] hidden xl:block", size: 24, rotate: 0 },
  { kind: "star", className: "right-[10%] top-[58%] hidden lg:block", size: 30, rotate: 15 },
  { kind: "gift", className: "left-[10%] top-[62%] hidden lg:block", size: 34, rotate: -10 },
] as const;

function Icon({ kind, size }: { kind: (typeof items)[number]["kind"]; size: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true as const,
  };

  if (kind === "tree")
    return (
      <svg {...common}>
        <path d="M12 2 7 8h2l-3 4h2l-4 6h16l-4-6h2l-3-4h2L12 2Z" fill="#2f8a63" stroke="#10261f" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="10.5" y="18" width="3" height="4" rx="0.5" fill="#f2c14e" stroke="#10261f" strokeWidth="1.2" />
        <circle cx="10" cy="13" r="0.9" fill="#d83a3a" />
        <circle cx="14" cy="11" r="0.9" fill="#f2c14e" />
        <circle cx="12" cy="16" r="0.9" fill="#fff7e6" />
      </svg>
    );

  if (kind === "gift")
    return (
      <svg {...common}>
        <rect x="3" y="8" width="18" height="13" rx="2" fill="#d83a3a" stroke="#10261f" strokeWidth="1.5" />
        <rect x="3" y="8" width="18" height="4" rx="1.5" fill="#e85a5a" stroke="#10261f" strokeWidth="1.5" />
        <rect x="10.5" y="8" width="3" height="13" fill="#f2c14e" stroke="#10261f" strokeWidth="1.2" />
        <path d="M12 8c-2.5 0-4.5-1.2-4.5-3S9 2 10.5 2c1 0 1.5.8 1.5 2 0-1.2.5-2 1.5-2C15 2 16.5 3.3 16.5 5S14.5 8 12 8Z" fill="#f2c14e" stroke="#10261f" strokeWidth="1.4" />
      </svg>
    );

  if (kind === "star")
    return (
      <svg {...common}>
        <path d="m12 2.5 2.9 5.3 5.9.9-4.2 4.2 1 5.9-5.6-2.9-5.6 2.9 1-5.9L3.2 8.7l5.9-.9L12 2.5Z" fill="#f2c14e" stroke="#10261f" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );

  if (kind === "candy")
    return (
      <svg {...common}>
        <path d="M9 6a3 3 0 1 0-3 3v9a2 2 0 1 0 4 0V9a3 3 0 0 0-1-3Z" fill="#fff7e6" stroke="#10261f" strokeWidth="1.5" />
        <path d="M7 10h2M7 13h2M7 16h2" stroke="#d83a3a" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M6 6c0-2 1.5-3.5 3.5-3.5S13 4 13 6" stroke="#10261f" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );

  return (
    <svg {...common}>
      <path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18" stroke="#f2c14e" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2.2" fill="#fff7e6" stroke="#10261f" strokeWidth="1.2" />
    </svg>
  );
}

/** Decorative Christmas neo-brutalist shapes behind the UI. */
export function FestiveBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden", className)}
    >
      <div className="absolute -left-10 -top-10 size-40 rounded-full border-2 border-ink/10 bg-gold/10" />
      <div className="absolute -right-8 top-1/3 size-28 rotate-12 rounded-2xl border-2 border-ink/10 bg-santa-red/10" />
      <div className="absolute bottom-10 left-1/4 size-20 rounded-full border-2 border-ink/10 bg-[#3da57c]/10" />
      {items.map((item, i) => (
        <div
          key={i}
          className={cn(
            "absolute opacity-70 drop-shadow-[3px_3px_0px_rgba(16,38,31,0.25)]",
            item.className,
          )}
          style={{ transform: `rotate(${item.rotate}deg)` }}
        >
          <div className="rounded-xl border-2 border-ink/15 bg-cream/10 p-2 backdrop-blur-[1px]">
            <Icon kind={item.kind} size={item.size} />
          </div>
        </div>
      ))}
    </div>
  );
}
