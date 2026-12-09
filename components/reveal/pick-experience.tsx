"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { LogOut, Sparkles } from "lucide-react";
import { logoutParticipantAction } from "@/app/pick/actions";
import { MysteryCarousel } from "@/components/carousel/MysteryCarousel";
import type { MysteryCarouselHandle } from "@/components/carousel/types";
import { Reveal } from "@/components/motion/reveal";
import { RevealCard } from "@/components/reveal/reveal-card";
import { RevealCelebration } from "@/components/reveal/reveal-celebration";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { revealMyPick } from "@/lib/actions/pick";
import type { PickView } from "@/lib/db/pick";
import { cn } from "@/lib/utils";

export function PickExperience({
  participantName,
  initialView,
  eventTitle,
}: {
  participantName: string;
  initialView: PickView;
  eventTitle: string;
}) {
  const [view, setView] = useState<PickView>(initialView);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replayToken, setReplayToken] = useState(0);
  const carouselRef = useRef<MysteryCarouselHandle>(null);

  async function reveal() {
    if (busy) return;

    setBusy(true);
    setError(null);

    const spinPromise =
      carouselRef.current?.spinAndLand() ?? Promise.resolve(0);
    let result: Awaited<ReturnType<typeof revealMyPick>>;

    try {
      result = await revealMyPick();
    } catch {
      await spinPromise.catch(() => 0);
      setError("Could not reach the server. Please try again.");
      setBusy(false);
      return;
    }

    await spinPromise.catch(() => 0);

    if (result.error || !result.pick) {
      setError(result.error ?? "Could not reveal your pick. Please try again.");
      setBusy(false);
      return;
    }

    setReplayToken((token) => token + 1);
    setView({
      status: "revealed",
      revealedAt: result.revealedAt ?? new Date().toISOString(),
      pick: result.pick,
    });
    setBusy(false);
  }

  if (view.status === "revealed") {
    return (
      <>
        {replayToken > 0 ? <RevealCelebration replayKey={replayToken} /> : null}
        <Reveal className="w-full max-w-xl">
          <Card className="w-full bg-cream text-pine-soft">
            <CardHeader className="items-center gap-2 px-5 pt-5 pb-0 text-center sm:px-6">
              <p className="text-[11px] font-black tracking-[0.16em] text-pine-soft/60">
                {eventTitle}
              </p>
              <CardTitle className="text-3xl leading-tight sm:text-4xl">
                Your pick, {participantName}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col items-center gap-4 px-5 pt-4 pb-5 sm:px-6">
              <RevealCard
                pick={view.pick}
                replayToken={replayToken}
                onReplay={() => setReplayToken((token) => token + 1)}
              />
              <form action={logoutParticipantAction}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-pine-soft/65 hover:text-pine-soft"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </Button>
              </form>
            </CardContent>
          </Card>
        </Reveal>
      </>
    );
  }

  if (view.status === "not_drawn" || view.status === "unavailable") {
    return (
      <Reveal className="w-full max-w-md">
        <Card className="w-full bg-cream text-pine-soft">
          <CardHeader className="items-center gap-3 px-6 pt-6 pb-0 text-center">
            <CardTitle className="text-3xl">
              {view.status === "not_drawn"
                ? "Draw not started yet"
                : "Pairing not ready"}
            </CardTitle>
            <CardDescription className="text-sm font-medium text-pine-soft/70">
              {view.status === "not_drawn"
                ? "Check back soon."
                : "Ask the admin, then refresh."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center px-6 pt-5 pb-6">
            <form action={logoutParticipantAction}>
              <Button
                type="submit"
                variant="outline"
                className="gap-2 bg-white"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </CardContent>
        </Card>
      </Reveal>
    );
  }

  return (
    <Reveal className="w-full max-w-2xl">
      <Card className="relative w-full bg-cream text-pine-soft">
        <CardHeader className="items-center gap-2 px-5 pt-5 pb-0 text-center sm:px-6">
          <p className="text-[11px] font-black tracking-[0.16em] text-pine-soft/60">
            {eventTitle}
          </p>
          <CardTitle className="text-3xl leading-tight sm:text-4xl">
            Ready, <span className="text-santa-red">{participantName}</span>?
          </CardTitle>
          <CardDescription className="text-sm font-medium text-pine-soft/70">
            Spin the carousel and reveal your pick.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4 px-5 pt-4 pb-5 sm:px-6">
          <motion.div
            className="relative h-[38svh] min-h-60 max-h-90 w-full overflow-hidden rounded-xl border-2 border-ink bg-[radial-gradient(circle_at_50%_18%,rgba(242,193,78,0.18),transparent_52%),linear-gradient(180deg,#123f33,#071a14)] shadow-[4px_4px_0px_0px_var(--ink)]"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
          >
            <MysteryCarousel
              ref={carouselRef}
              disabled={busy}
              cardCount={14}
              bend={6}
              itemsPerScreen={3.4}
              className="h-full w-full"
            />
          </motion.div>

          {error ? (
            <Alert variant="destructive" className="w-full">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex w-full items-center justify-between gap-3">
            <form action={logoutParticipantAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="gap-2 text-pine-soft/60 hover:text-pine-soft"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Button>
            </form>
            <Button
              type="button"
              size="lg"
              onClick={() => void reveal()}
              disabled={busy}
              className={cn("min-w-48", !busy && "motion-safe:animate-[soft-bounce_2.2s_ease-in-out_infinite]")}
            >
              <Sparkles data-icon="inline-start" aria-hidden="true" className={cn(busy && "animate-spin motion-reduce:animate-none")} />
              {busy ? "Picking..." : "Pick my Secret Santa"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Reveal>
  );
}
