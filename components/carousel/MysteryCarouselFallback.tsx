"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { MysteryCardFace } from "@/components/carousel/MysteryCardFace";
import type { MysteryCarouselHandle, MysteryCarouselProps } from "@/components/carousel/types";
import { cn } from "@/lib/utils";

export const MysteryCarouselFallback = forwardRef<
  MysteryCarouselHandle,
  MysteryCarouselProps
>(function MysteryCarouselFallback(
  {
    cardCount = 14,
    disabled = false,
    onLanded,
    className,
  },
  ref,
) {
  const [landing, setLanding] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onLandedRef = useRef(onLanded);

  useEffect(() => {
    onLandedRef.current = onLanded;
  }, [onLanded]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const spinAndLand = useCallback(
    (targetIndex?: number) => {
      if (spinning) {
        return Promise.resolve(targetIndex ?? landing ?? 0);
      }

      const target =
        typeof targetIndex === "number"
          ? ((Math.round(targetIndex) % cardCount) + cardCount) % cardCount
          : Math.floor(Math.random() * cardCount);

      setLanding(target);
      setSpinning(true);

      return new Promise<number>((resolve) => {
        timer.current = setTimeout(() => {
          setSpinning(false);
          onLandedRef.current?.(target);
          resolve(target);
        }, 850);
      });
    },
    [cardCount, landing, spinning],
  );

  useImperativeHandle(ref, () => ({ spinAndLand }), [spinAndLand]);

  return (
    <div
      className={cn(
        "flex h-full min-h-64 w-full items-center justify-center overflow-hidden px-3",
        className,
      )}
    >
      <div className="flex max-w-full gap-3 overflow-x-auto pb-3">
        {Array.from({ length: Math.min(cardCount, 10) }, (_, index) => {
          const active = landing === index;
          return (
            <button
              key={index}
              type="button"
              disabled={disabled || spinning}
              onClick={() => void spinAndLand(index)}
              className={cn(
                "w-24 shrink-0 rounded-xl text-left outline-none transition duration-500 focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed sm:w-28",
                active && "scale-105 opacity-100",
                !active && landing !== null && "scale-95 opacity-50",
              )}
              aria-label={`Mystery gift ${index + 1}`}
            >
              <MysteryCardFace variant={index} className="aspect-[0.72] w-full" />
            </button>
          );
        })}
      </div>
    </div>
  );
});
