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
      initial={{ opacity: 0, scale: 0.86, rotateX: -12 }}
      animate={{ opacity: 1, scale: 1, rotateX: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 16 }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-gold/40 bg-cream text-pine-soft shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)]",
        compact ? "max-w-md" : "max-w-lg",
      )}
    >
      <Confetti replayKey={replayToken} />

      <div className="relative flex flex-col items-center gap-4 px-6 pb-7 pt-8 text-center">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          <PartyPopper className="size-4" aria-hidden="true" />
          You are Secret Santa for
        </div>

        <div className="relative">
          <div className="absolute -inset-2 rounded-full bg-gold/25 blur-md" aria-hidden="true" />
          <div className="relative flex size-32 items-center justify-center overflow-hidden rounded-full border-4 border-gold/60 bg-pine-soft text-3xl font-semibold text-cream shadow-xl">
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
          </div>
          <span className="absolute -bottom-1 -right-1 flex size-10 items-center justify-center rounded-full bg-santa-red text-cream shadow-lg">
            <Gift className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="font-heading text-3xl leading-tight">{pick.name}</h2>
          <p className="text-sm text-pine-soft/65">
            {pick.department ?? "Your colleague"}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-pine-soft/15 bg-white/60 px-4 py-2 text-xs text-pine-soft/70">
          <Heart className="size-3.5 text-santa-red" aria-hidden="true" />
          Shh... keep it secret. The fun is in the surprise.
        </div>

        {onReplay ? (
          <Button
            type="button"
            variant="outline"
            className="border-pine-soft/20 text-pine-soft"
            onClick={onReplay}
          >
            Show again
          </Button>
        ) : null}
      </div>
    </motion.div>
  );
}
