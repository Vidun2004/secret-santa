"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, Heart, PartyPopper } from "lucide-react";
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
      initial={{ opacity: 0, scale: 0.92, y: 16, rotate: -2 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border-2 border-ink bg-white text-pine-soft shadow-[8px_8px_0px_0px_var(--ink)]",
        compact ? "max-w-md" : "max-w-lg",
      )}
    >
      <Confetti replayKey={replayToken} />
      <div aria-hidden="true" className="h-3 w-full border-b-2 border-ink bg-[repeating-linear-gradient(45deg,var(--santa-red),var(--santa-red)_10px,#fff7e8_10px,#fff7e8_20px)]" />

      <div className="relative flex flex-col items-center gap-5 px-6 pb-8 pt-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 16 }}
          className="flex items-center gap-2 rounded-md border-2 border-ink bg-gold px-4 py-1.5 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]"
        >
          <PartyPopper className="size-4 text-santa-red" aria-hidden="true" />
          You&apos;re Secret Santa for
        </motion.div>

        <div className="relative">
          <motion.div
            initial={{ scale: 0.7, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.18, type: "spring", stiffness: 220, damping: 14 }}
            className="relative flex size-36 items-center justify-center overflow-hidden rounded-full border-4 border-ink bg-pine-soft text-4xl font-black text-cream shadow-[5px_5px_0px_0px_var(--ink)]"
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
          <span className="absolute -bottom-1 -right-1 flex size-11 items-center justify-center rounded-xl border-2 border-ink bg-santa-red text-cream shadow-[3px_3px_0px_0px_var(--ink)]">
            <Gift className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-4xl leading-tight font-black text-balance text-pine-soft">{pick.name}</h2>
          <p className="inline-flex rounded-md border border-ink/15 bg-pine-soft/5 px-3 py-1 text-sm font-semibold text-pine-soft/75">
            {pick.department ?? "Your colleague"}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-[#dff3e8] px-4 py-2.5 text-xs font-bold text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
          <Heart className="size-3.5 text-santa-red" aria-hidden="true" />
          Keep it a surprise until the reveal.
        </div>

        {onReplay ? (
          <Button type="button" variant="outline" className="bg-white" onClick={onReplay}>
            Show again
          </Button>
        ) : null}
      </div>
    </motion.div>
  );
}
