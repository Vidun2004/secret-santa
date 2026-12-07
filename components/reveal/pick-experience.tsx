"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { EyeOff, Gift, LogOut, Sparkles, Wand2 } from "lucide-react";
import { logoutParticipantAction } from "@/app/pick/actions";
import { MysteryCarousel } from "@/components/carousel/MysteryCarousel";
import type { MysteryCarouselHandle } from "@/components/carousel/types";
import { Reveal } from "@/components/motion/reveal";
import { RevealCard } from "@/components/reveal/reveal-card";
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

    const spinPromise = carouselRef.current?.spinAndLand() ?? Promise.resolve(0);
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
      <Reveal className="w-full max-w-xl">
        <Card className="w-full overflow-visible bg-cream text-pine-soft">
          <CardHeader className="items-center gap-3 px-6 pt-10 pb-0 text-center sm:px-8">
            <p className="inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
              {eventTitle}
            </p>
            <CardTitle className="text-3xl leading-tight sm:text-4xl">
              Your Secret Santa pick
            </CardTitle>
            <CardDescription className="max-w-sm text-[15px] leading-6 font-medium text-pine-soft/75">
              Hi {participantName}. This is the person you&apos;re gifting.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col items-center gap-6 px-6 pt-6 pb-8 sm:px-8">
            <RevealCard
              pick={view.pick}
              replayToken={replayToken}
              onReplay={() => setReplayToken((token) => token + 1)}
            />

            <form action={logoutParticipantAction}>
              <Button type="submit" variant="ghost" className="gap-2 text-pine-soft/70 hover:text-pine-soft">
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </CardContent>
        </Card>
      </Reveal>
    );
  }

  if (view.status === "not_drawn" || view.status === "unavailable") {
    return (
      <Reveal className="w-full max-w-lg">
        <Card className="w-full bg-cream text-pine-soft">
          <CardHeader className="items-center gap-4 px-6 pt-10 pb-0 text-center sm:px-8">
            <div className="flex size-14 items-center justify-center rounded-xl border-2 border-ink bg-gold text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
              <Sparkles className="size-7" aria-hidden="true" />
            </div>
            <CardTitle className="text-3xl">
              {view.status === "not_drawn" ? "The draw hasn\u2019t started yet" : "Your pairing isn\u2019t ready yet"}
            </CardTitle>
            <CardDescription className="max-w-sm text-[15px] leading-6 font-medium text-pine-soft/75">
              {view.status === "not_drawn"
                ? "Check back soon. The admin is still getting everyone ready."
                : "Ask the admin to check the draw, then refresh this page."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center px-6 pt-6 pb-8 sm:px-8">
            <form action={logoutParticipantAction}>
              <Button type="submit" variant="outline" className="gap-2 bg-white">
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
    <Reveal className="w-full max-w-3xl">
      <Card className="relative w-full overflow-visible bg-cream text-pine-soft">
        <div aria-hidden="true" className="absolute -top-4 left-8 z-10 rounded-md border-2 border-ink bg-santa-red px-3 py-1 text-xs font-black tracking-wide text-cream shadow-[3px_3px_0px_0px_var(--ink)]">
          <span className="flex items-center gap-1.5"><Gift className="size-3.5" /> Your turn</span>
        </div>
        <CardHeader className="items-center gap-3 px-6 pt-10 pb-0 text-center sm:px-8">
          <p className="inline-flex rounded-md border-2 border-ink bg-gold/30 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
            {eventTitle}
          </p>
          <CardTitle className="text-3xl leading-tight sm:text-5xl">
            Ready, <span className="text-santa-red">{participantName}</span>?
          </CardTitle>
          <CardDescription className="max-w-md text-[15px] leading-6 font-medium text-pine-soft/75">
            Spin the carousel to reveal who you&apos;re Secret Santa for.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-5 px-6 pt-6 pb-8 sm:px-8">
          <motion.div
            className="relative h-[320px] w-full overflow-hidden rounded-xl border-2 border-ink bg-[radial-gradient(circle_at_50%_18%,rgba(242,193,78,0.18),transparent_52%),linear-gradient(180deg,#123f33,#071a14)] shadow-[5px_5px_0px_0px_var(--ink)] sm:h-[400px]"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
          >
            <MysteryCarousel ref={carouselRef} disabled={busy} cardCount={14} bend={6} itemsPerScreen={3.4} className="h-full w-full" />
          </motion.div>

          {error ? (
            <Alert variant="destructive" className="w-full">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="button" size="lg" onClick={() => void reveal()} disabled={busy} className="h-12 gap-2 px-8 text-base">
            <Wand2 className="size-4" aria-hidden="true" />
            {busy ? "Picking..." : "Pick my Secret Santa"}
          </Button>

          <p className="flex items-center gap-2 rounded-md border-2 border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-semibold text-pine-soft/70">
            <EyeOff className="size-3.5" aria-hidden="true" />
            Only you can see your result.
          </p>

          <form action={logoutParticipantAction}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2 text-pine-soft/60 hover:text-pine-soft">
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    </Reveal>
  );
}
