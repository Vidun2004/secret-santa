"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import type { PickDetails } from "@/lib/db/pick";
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

const sparkles = [
  { position: "-left-2 top-1", size: "size-5", delay: 0.55, rotate: -22, twinkle: "3.4s", twinkleDelay: "-0.3s" },
  { position: "-right-1 -top-1", size: "size-4", delay: 0.62, rotate: 18, twinkle: "4.2s", twinkleDelay: "-1.1s" },
  { position: "-right-5 top-1/2", size: "size-3.5", delay: 0.7, rotate: 8, twinkle: "4.8s", twinkleDelay: "-2s" },
  { position: "-left-5 top-[46%]", size: "size-4", delay: 0.66, rotate: -12, twinkle: "3.8s", twinkleDelay: "-1.6s" },
  { position: "left-1 -bottom-2", size: "size-3.5", delay: 0.74, rotate: 26, twinkle: "4.5s", twinkleDelay: "-0.8s" },
  { position: "right-0 -bottom-1", size: "size-5", delay: 0.58, rotate: -30, twinkle: "3.6s", twinkleDelay: "-2.4s" },
];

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
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={replayToken}
      initial={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.88, y: 26, rotate: -2.5 }
      }
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={
        reduceMotion
          ? { duration: 0.18 }
          : { type: "spring", stiffness: 210, damping: 17 }
      }
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border-2 border-ink bg-white text-pine-soft shadow-[6px_6px_0px_0px_var(--ink)]",
        compact ? "max-w-sm" : "max-w-md",
      )}
    >
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.12, duration: 0.45, ease: "easeOut" }}
        className="h-2.5 w-full origin-left border-b-2 border-ink bg-[repeating-linear-gradient(45deg,var(--santa-red),var(--santa-red)_10px,#fff7e8_10px,#fff7e8_20px)]"
      />

      <div className="relative flex flex-col items-center gap-4 px-5 pb-6 pt-6 text-center">
        <motion.p
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.3 }}
          className="text-[11px] font-black tracking-[0.18em] text-pine-soft/60"
        >
          YOU&apos;RE SECRET SANTA FOR
        </motion.p>

        <div className="relative mt-1 flex size-36 items-center justify-center">
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1.12 }}
            transition={{ delay: 0.45, duration: 0.7, ease: "easeOut" }}
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(242,193,78,0.55),transparent_68%)] blur-lg"
          />

          <div aria-hidden="true" className="absolute inset-0">
            {sparkles.map((sparkle, index) => (
              <motion.span
                key={index}
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0, rotate: sparkle.rotate - 45 }
                }
                animate={{ opacity: 1, scale: 1, rotate: sparkle.rotate }}
                transition={
                  reduceMotion
                    ? { delay: sparkle.delay, duration: 0.2 }
                    : {
                        delay: sparkle.delay,
                        type: "spring",
                        stiffness: 260,
                        damping: 14,
                      }
                }
                className={cn(
                  "absolute text-gold drop-shadow-[2px_2px_0px_rgba(16,38,31,0.35)]",
                  sparkle.position,
                )}
              >
                <span
                  className="block animate-[festive-twinkle_var(--duration)_ease-in-out_var(--delay)_infinite] motion-reduce:animate-none"
                  style={
                    {
                      "--duration": sparkle.twinkle,
                      "--delay": sparkle.twinkleDelay,
                    } as CSSProperties
                  }
                >
                  <Star className={sparkle.size} fill="currentColor" strokeWidth={1.5} />
                </span>
              </motion.span>
            ))}
          </div>

          <div className="relative size-32 [perspective:900px]">
            <motion.div
              key={replayToken}
              initial={{ rotateY: reduceMotion ? 0 : 180 }}
              animate={{ rotateY: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      delay: 0.3,
                      type: "spring",
                      stiffness: 110,
                      damping: 15,
                    }
              }
              className="relative size-full rounded-full shadow-[4px_4px_0px_0px_var(--ink)] [transform-style:preserve-3d]"
            >
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full border-4 border-ink bg-pine-soft text-4xl font-black text-cream [backface-visibility:hidden]">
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
              <div className="absolute inset-0 flex items-center justify-center rounded-full border-4 border-ink bg-santa-red [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span aria-hidden="true" className="pb-1 font-heading text-5xl font-black text-gold">
                  ?
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="space-y-1">
          <motion.h2
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              reduceMotion
                ? { delay: 0.2, duration: 0.2 }
                : { delay: 0.55, type: "spring", stiffness: 240, damping: 16 }
            }
            className="font-heading text-4xl leading-tight font-black text-balance text-pine-soft"
          >
            {pick.name}
          </motion.h2>
          {pick.department ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.68, duration: 0.3 }}
              className="text-sm font-semibold text-pine-soft/65"
            >
              {pick.department}
            </motion.p>
          ) : null}
        </div>

        <motion.p
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            reduceMotion
              ? { delay: 0.25, duration: 0.2 }
              : { delay: 0.76, type: "spring", stiffness: 260, damping: 15 }
          }
          className="rounded-md border-2 border-ink/10 bg-pine-soft/5 px-3 py-1.5 text-xs font-semibold text-pine-soft/70"
        >
          Keep it a surprise.
        </motion.p>

        {onReplay ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.3 }}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-pine-soft/65"
              onClick={onReplay}
            >
              Show again
            </Button>
          </motion.div>
        ) : null}
      </div>
    </motion.div>
  );
}
