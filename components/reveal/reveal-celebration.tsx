"use client";

import { Confetti } from "@/components/reveal/confetti";

/**
 * Full-screen celebration played when a pick is revealed (and again on
 * "Show again"). Purely decorative: pointer-events are disabled and the
 * reduced-motion CSS hides the animated pieces.
 */
export function RevealCelebration({ replayKey }: { replayKey: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <div
        key={`flash-${replayKey}`}
        className="absolute left-1/2 top-[46%] size-[85vmin] -translate-x-1/2 -translate-y-1/2 motion-reduce:hidden"
      >
        <div className="size-full animate-[reveal-flash_900ms_ease-out_forwards] rounded-full bg-[radial-gradient(circle,rgba(242,193,78,0.5),rgba(242,193,78,0.14)_42%,transparent_70%)]" />
      </div>
      <Confetti replayKey={replayKey} variant="burst" />
      <Confetti replayKey={replayKey + 101} />
    </div>
  );
}
