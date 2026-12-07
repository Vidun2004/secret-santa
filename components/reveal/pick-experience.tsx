"use client";

import { useRef, useState } from "react";
import { EyeOff, LogOut, Sparkles, Wand2 } from "lucide-react";
import { logoutParticipantAction } from "@/app/pick/actions";
import { MysteryCarousel } from "@/components/carousel/MysteryCarousel";
import type { MysteryCarouselHandle } from "@/components/carousel/types";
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
      <Card className="w-full max-w-xl border-gold/25 bg-cream/95 text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <CardHeader className="items-center gap-2 pb-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
            {eventTitle}
          </p>
          <CardTitle className="text-2xl leading-tight sm:text-3xl">
            Hello again, {participantName}!
          </CardTitle>
          <CardDescription className="max-w-sm text-pine-soft/65">
            Your Secret Santa is still the same. Only you can see this page.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-5 pb-6">
          <RevealCard
            pick={view.pick}
            replayToken={replayToken}
            onReplay={() => setReplayToken((token) => token + 1)}
          />

          <form action={logoutParticipantAction}>
            <Button type="submit" variant="outline" className="gap-2">
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  if (view.status === "not_drawn" || view.status === "unavailable") {
    return (
      <Card className="w-full max-w-lg border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <CardHeader className="items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-santa-red text-cream">
            <Sparkles className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">
            {view.status === "not_drawn"
              ? "The draw has not started yet"
              : "Your pairing isn't ready yet"}
          </CardTitle>
          <CardDescription className="max-w-sm text-pine-soft/65">
            {view.status === "not_drawn"
              ? "Come back soon — the admin is still getting everyone ready."
              : "Please ask the admin to check the draw. Then refresh this page."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <form action={logoutParticipantAction}>
            <Button type="submit" variant="outline" className="gap-2">
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-3xl border-gold/25 bg-cream/95 text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
      <CardHeader className="items-center gap-2 pb-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
          {eventTitle}
        </p>
        <CardTitle className="text-2xl leading-tight sm:text-3xl">
          Hello, {participantName}!
        </CardTitle>
        <CardDescription className="max-w-md text-pine-soft/65">
          The draw is ready. Spin the mysterious gifts, or press the button, and
          find out who you are Secret Santa for.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-4 pb-7">
        <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-pine-soft/10 bg-[radial-gradient(circle_at_50%_20%,rgba(242,193,78,0.18),transparent_55%),linear-gradient(180deg,#0b2a22,#06160f)] sm:h-[400px]">
          <MysteryCarousel
            ref={carouselRef}
            disabled={busy}
            cardCount={14}
            bend={6}
            itemsPerScreen={3.4}
            className="h-full w-full"
          />
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          size="lg"
          onClick={() => void reveal()}
          disabled={busy}
          className="h-12 gap-2 px-6 text-base"
        >
          <Wand2 className="size-5" aria-hidden="true" />
          {busy ? "Unwrapping..." : "Pick my Secret Santa"}
        </Button>

        <p className="flex items-center gap-1.5 text-xs text-pine-soft/55">
          <EyeOff className="size-3.5" aria-hidden="true" />
          Drag the cards for fun, but only you will see your result.
        </p>

        <form action={logoutParticipantAction}>
          <Button type="submit" variant="ghost" size="sm" className="gap-2">
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
