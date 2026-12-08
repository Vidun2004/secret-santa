"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const COLORS = ["#c62828", "#f2c14e", "#fff6e5", "#2f8f6b", "#ffd98a"];

type FallPiece = {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rotate: number;
  round: boolean;
};

type BurstPiece = {
  tx: number;
  ty: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rotate: number;
  round: boolean;
};

function seededRandom(seed: number) {
  let value = (seed * 9301 + 49297) % 233280;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function buildPieces(seed: number): FallPiece[] {
  const random = seededRandom(seed + 1);

  return Array.from({ length: 70 }, () => ({
    left: random() * 100,
    delay: random() * 0.8,
    duration: 2.4 + random() * 2.2,
    size: 6 + random() * 8,
    color: COLORS[Math.floor(random() * COLORS.length)]!,
    rotate: random() * 360,
    round: random() > 0.65,
  }));
}

function buildBurst(seed: number): BurstPiece[] {
  const random = seededRandom(seed + 7);
  const count = 36;

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + (random() - 0.5) * 0.4;
    const distance = 24 + random() * 34;

    return {
      tx: Math.cos(angle) * distance,
      ty: Math.sin(angle) * distance,
      delay: random() * 0.12,
      duration: 0.9 + random() * 0.7,
      size: 6 + random() * 9,
      color: COLORS[Math.floor(random() * COLORS.length)]!,
      rotate: random() * 720 - 360,
      round: random() > 0.6,
    };
  });
}

export function Confetti({
  replayKey = 0,
  variant = "fall",
  className,
}: {
  replayKey?: number;
  variant?: "fall" | "burst";
  className?: string;
}) {
  const isBurst = variant === "burst";
  // Deterministic per replay so server and client markup match, and reduced
  // motion users never see the pieces because of the motion-reduce utility.
  const pieces = useMemo(
    () => (isBurst ? buildBurst(replayKey) : buildPieces(replayKey)),
    [replayKey, isBurst],
  );

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden",
        className,
      )}
    >
      {isBurst
        ? (pieces as BurstPiece[]).map((piece, index) => (
            <span
              key={`${replayKey}-${index}`}
              className="absolute left-1/2 top-1/2 block animate-[confetti-burst_var(--duration)_cubic-bezier(0.16,1,0.3,1)_var(--delay)_forwards]"
              style={
                {
                  width: piece.size,
                  height: piece.round ? piece.size : piece.size * 0.45,
                  backgroundColor: piece.color,
                  borderRadius: piece.round ? "9999px" : "2px",
                  "--tx": `${piece.tx}vmin`,
                  "--ty": `${piece.ty}vmin`,
                  "--rotate": `${piece.rotate}deg`,
                  "--duration": `${piece.duration}s`,
                  "--delay": `${piece.delay}s`,
                } as CSSProperties
              }
            />
          ))
        : (pieces as FallPiece[]).map((piece, index) => (
            <span
              key={`${replayKey}-${index}`}
              className="absolute top-0 block animate-[confetti-fall_var(--duration)_ease-in_var(--delay)_forwards]"
              style={
                {
                  left: `${piece.left}%`,
                  width: piece.size,
                  height: piece.round ? piece.size : piece.size * 0.45,
                  backgroundColor: piece.color,
                  borderRadius: piece.round ? "9999px" : "2px",
                  transform: `rotate(${piece.rotate}deg)`,
                  "--duration": `${piece.duration}s`,
                  "--delay": `${piece.delay}s`,
                } as CSSProperties
              }
            />
          ))}
    </div>
  );
}
