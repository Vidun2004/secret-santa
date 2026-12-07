"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { PickDetails } from "@/lib/db/pick";
import { Confetti } from "@/components/reveal/confetti";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function RevealCard({
  pick,
  replayToken,
  onReplay,
  compact = false,
}: {
  pick: PickDetails;
  replayToken: number;
  onReplay?: () => void;
  compact?: boolean;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <motion.div
      key={replayToken}
      initial={{ opacity: 0, scale: 0.94, y: 14, rotate: -1 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border-2 border-ink bg-white text-pine-soft shadow-[6px_6px_0px_0px_var(--ink)]",
        compact ? "max-w-sm" : "max-w-md",
      )}
    >
      <Confetti replayKey={replayToken} />
      <div aria-hidden="true" className="h-2.5 w-full border-b-2 border-ink bg-[repeating-linear-gradient(45deg,var(--santa-red),var(--santa-red)_10px,#fff7e8_10px,#fff7e8_20px)]" />

      <div className="relative flex flex-col items-center gap-4 px-5 pb-6 pt-6 text-center">
        <p className="text-[11px] font-black tracking-[0.18em] text-pine-soft/60">YOU&apos;RE SECRET SANTA FOR</p>

        <motion.div
          initial={{ scale: 0.75, rotate: -6 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 14 }}
          className="relative flex size-32 items-center justify-center overflow-hidden rounded-full border-4 border-ink bg-pine-soft text-4xl font-black text-cream shadow-[4px_4px_0px_0px_var(--ink)]"
        >
          {pick.photoUrl && !photoFailed ? (
            // Short-lived signed URL from the private Supabase bucket.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pick.photoUrl}
              alt={`${pick.name}'s photo`}
              className="size-full object-cover"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <span aria-hidden="true">{initials(pick.name)}</span>
          )}
        </motion.div>

        <div className="space-y-1">
          <h2 className="font-heading text-4xl leading-tight font-black text-balance text-pine-soft">{pick.name}</h2>
          {pick.department ? (
            <p className="text-sm font-semibold text-pine-soft/65">{pick.department}</p>
          ) : null}
        </div>

        <p className="rounded-md border-2 border-ink/10 bg-pine-soft/5 px-3 py-1.5 text-xs font-semibold text-pine-soft/70">
          Keep it a surprise.
        </p>

        {onReplay ? (
          <Button type="button" variant="ghost" size="sm" className="text-pine-soft/65" onClick={onReplay}>
            Show again
          </Button>
        ) : null}
      </div>
    </motion.div>
  );
}
