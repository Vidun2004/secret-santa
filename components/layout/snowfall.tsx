"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

type Flake = {
  left: number;
  delay: number;
  duration: number;
  size: number;
  opacity: number;
  drift: number;
};

function seededRandom(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function buildFlakes(count: number): Flake[] {
  const random = seededRandom(20261225);

  return Array.from({ length: count }, () => ({
    left: random() * 100,
    delay: random() * -12,
    duration: 9 + random() * 12,
    size: 2 + random() * 4,
    opacity: 0.25 + random() * 0.45,
    drift: (random() - 0.5) * 90,
  }));
}

/**
 * Lightweight CSS-only snowfall. Fixed to the viewport, purely decorative and
 * disabled automatically for users who prefer reduced motion.
 */
export function Snowfall({ className }: { className?: string }) {
  const flakes = useMemo(() => buildFlakes(42), []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden",
        className,
      )}
    >
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="absolute top-[-12vh] block rounded-full bg-snow/80 animate-[snow-fall_var(--duration)_linear_var(--delay)_infinite]"
          style={
            {
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              filter: "blur(0.4px)",
              "--duration": `${flake.duration}s`,
              "--delay": `${flake.delay}s`,
              "--drift": `${flake.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
