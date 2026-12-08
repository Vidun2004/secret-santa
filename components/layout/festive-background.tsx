import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type Kind = "tree" | "gift" | "star" | "candy" | "spark";
type Motion = "float" | "sway" | "twinkle";

type Item = {
  kind: Kind;
  className: string;
  size: number;
  rotate: number;
  motion: Motion;
  duration: number;
  delay: number;
  drift?: number;
  glow: string;
};

const motionClasses: Record<Motion, string> = {
  float:
    "animate-[festive-float_var(--duration)_ease-in-out_var(--delay)_infinite]",
  sway: "animate-[festive-sway_var(--duration)_ease-in-out_var(--delay)_infinite]",
  twinkle:
    "animate-[festive-twinkle_var(--duration)_ease-in-out_var(--delay)_infinite]",
};

const items: Item[] = [
  {
    kind: "tree",
    className: "left-[3%] top-[12%] hidden md:block",
    size: 56,
    rotate: -8,
    motion: "float",
    duration: 10,
    delay: -2,
    drift: 14,
    glow: "rgba(47, 138, 99, 0.35)",
  },
  {
    kind: "gift",
    className: "right-[4%] top-[14%] hidden md:block",
    size: 48,
    rotate: 10,
    motion: "float",
    duration: 8,
    delay: -5,
    drift: 10,
    glow: "rgba(216, 58, 58, 0.32)",
  },
  {
    kind: "star",
    className: "left-[6%] bottom-[18%] hidden lg:block",
    size: 42,
    rotate: -12,
    motion: "twinkle",
    duration: 4.5,
    delay: -1,
    glow: "rgba(242, 193, 78, 0.45)",
  },
  {
    kind: "candy",
    className: "right-[6%] bottom-[16%] hidden lg:block",
    size: 46,
    rotate: 12,
    motion: "sway",
    duration: 7,
    delay: -3,
    glow: "rgba(255, 247, 230, 0.3)",
  },
  {
    kind: "spark",
    className: "left-[14%] top-[22%] hidden xl:block",
    size: 30,
    rotate: 0,
    motion: "twinkle",
    duration: 3.6,
    delay: -2.4,
    glow: "rgba(242, 193, 78, 0.5)",
  },
  {
    kind: "spark",
    className: "right-[14%] top-[28%] hidden xl:block",
    size: 26,
    rotate: 0,
    motion: "twinkle",
    duration: 5,
    delay: -0.6,
    glow: "rgba(242, 193, 78, 0.5)",
  },
  {
    kind: "star",
    className: "right-[10%] top-[58%] hidden lg:block",
    size: 32,
    rotate: 15,
    motion: "twinkle",
    duration: 5.5,
    delay: -3.2,
    glow: "rgba(242, 193, 78, 0.4)",
  },
  {
    kind: "gift",
    className: "left-[10%] top-[62%] hidden lg:block",
    size: 36,
    rotate: -10,
    motion: "sway",
    duration: 9,
    delay: -4,
    glow: "rgba(216, 58, 58, 0.3)",
  },
];

const blobs = [
  {
    className: "-left-10 -top-10 size-40 rounded-full bg-gold/10",
    duration: 22,
    delay: -4,
  },
  {
    className: "-right-8 top-1/3 size-28 rotate-12 rounded-2xl bg-santa-red/10",
    duration: 26,
    delay: -12,
  },
  {
    className: "bottom-10 left-1/4 size-20 rounded-full bg-[#3da57c]/10",
    duration: 18,
    delay: -8,
  },
];

function Icon({ kind, size }: { kind: Kind; size: number }) {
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
      {blobs.map((blob, index) => (
        <div
          key={index}
          className={cn(
            "absolute border-2 border-ink/10 motion-reduce:animate-none",
            "animate-[festive-drift_var(--duration)_ease-in-out_var(--delay)_infinite]",
            blob.className,
          )}
          style={
            {
              "--duration": `${blob.duration}s`,
              "--delay": `${blob.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {items.map((item, i) => (
        <div
          key={i}
          className={cn("absolute opacity-80", item.className)}
          style={{ transform: `rotate(${item.rotate}deg)` }}
        >
          <div
            className={cn(
              "relative drop-shadow-[3px_3px_0px_rgba(16,38,31,0.35)] motion-reduce:animate-none",
              motionClasses[item.motion],
            )}
            style={
              {
                "--duration": `${item.duration}s`,
                "--delay": `${item.delay}s`,
                "--drift": `${item.drift ?? 8}px`,
              } as CSSProperties
            }
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -z-10 size-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
              style={{ backgroundColor: item.glow }}
            />
            <Icon kind={item.kind} size={item.size} />
          </div>
        </div>
      ))}
    </div>
  );
}
