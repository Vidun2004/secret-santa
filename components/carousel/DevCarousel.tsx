"use client";

import { useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { MysteryCarousel } from "@/components/carousel/MysteryCarousel";
import { MysteryCarouselFallback } from "@/components/carousel/MysteryCarouselFallback";
import type { MysteryCarouselHandle } from "@/components/carousel/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function DevCarousel() {
  const carouselRef = useRef<MysteryCarouselHandle>(null);
  const [bend, setBend] = useState<0 | 3 | 6 | 9>(6);
  const [items, setItems] = useState(3.4);
  const [disabled, setDisabled] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [lastLanded, setLastLanded] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);

  async function run(target?: number) {
    if (spinning) return;
    setSpinning(true);
    setLastLanded(null);
    const landed = await carouselRef.current?.spinAndLand(target);
    setLastLanded(landed ?? null);
    setSpinning(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">
          Carousel lab
        </h1>
        <p className="text-sm text-cream/55">
          Dev-only playground for the mystery gift carousel.
        </p>
      </div>

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-santa-red" aria-hidden="true" />
            <CardTitle className="text-xl">Controls</CardTitle>
          </div>
          <CardDescription className="text-pine-soft/65">
            Last landed card:{" "}
            <strong className="text-pine-soft">
              {lastLanded === null ? "—" : lastLanded}
            </strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dev-bend">Bend</Label>
              <input
                id="dev-bend"
                type="range"
                min={0}
                max={3}
                step={1}
                value={[0, 3, 6, 9].indexOf(bend)}
                onChange={(event) =>
                  setBend(([0, 3, 6, 9] as const)[Number(event.target.value)] ?? 6)
                }
                className="w-full accent-[var(--santa-red)]"
              />
              <p className="text-xs text-pine-soft/55">{bend}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dev-items">Items per screen ({items.toFixed(1)})</Label>
              <input
                id="dev-items"
                type="range"
                min={1.2}
                max={5}
                step={0.2}
                value={items}
                onChange={(event) => setItems(Number(event.target.value))}
                className="w-full accent-[var(--santa-red)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={disabled}
                onChange={(event) => setDisabled(event.target.checked)}
              />
              Disabled
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={fallback}
                onChange={(event) => setFallback(event.target.checked)}
              />
              Reduced-motion fallback
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => void run()} disabled={spinning}>
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
              Spin and land random
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void run(3)}
              disabled={spinning}
              className="border-pine-soft/20 text-pine-soft"
            >
              Land on card 3
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="h-[320px] overflow-hidden rounded-2xl border border-gold/20 bg-[radial-gradient(circle_at_50%_20%,rgba(242,193,78,0.18),transparent_55%),linear-gradient(180deg,#0b2a22,#06160f)] sm:h-[420px]">
        {fallback ? (
          <MysteryCarouselFallback
            ref={carouselRef}
            cardCount={14}
            disabled={disabled}
            onLanded={setLastLanded}
          />
        ) : (
          <MysteryCarousel
            key={`${bend}-${items}`}
            ref={carouselRef}
            cardCount={14}
            bend={bend}
            itemsPerScreen={items}
            disabled={disabled}
            onLanded={setLastLanded}
            className="h-full w-full"
          />
        )}
      </div>
    </div>
  );
}
