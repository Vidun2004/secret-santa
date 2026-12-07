"use client";

import { useMemo } from "react";

const COLORS = ["#c62828", "#f2c14e", "#fff6e5", "#2f8f6b", "#ffd98a"];

type Piece = {
  left: number;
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

function buildPieces(seed: number): Piece[] {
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

export function Confetti({ replayKey = 0 }: { replayKey?: number }) {
  // Deterministic per replay so server and client markup match, and reduced
  // motion users never see the pieces because of the motion-reduce utility.
  const pieces = useMemo(() => buildPieces(replayKey), [replayKey]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    >
      {pieces.map((piece, index) => (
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
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
