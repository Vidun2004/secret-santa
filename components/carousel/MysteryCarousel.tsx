"use client";

import dynamic from "next/dynamic";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { MysteryCarouselFallback } from "@/components/carousel/MysteryCarouselFallback";
import type {
  CarouselController,
  MysteryCarouselHandle,
  MysteryCarouselProps,
} from "@/components/carousel/types";
import { cn } from "@/lib/utils";

const MysteryCarouselScene = dynamic(
  () => import("@/components/carousel/MysteryCarouselScene"),
  {
    ssr: false,
    loading: () => <CarouselLoading />,
  },
);

type Mode = "loading" | "webgl" | "fallback";

function canUseWebGl() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function CarouselLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-3">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className="h-28 w-20 animate-pulse rounded-xl bg-linear-to-br from-pine-soft/70 to-pine-deep/70 sm:h-36 sm:w-28"
          style={{ animationDelay: `${index * 120}ms` }}
        />
      ))}
    </div>
  );
}

export const MysteryCarousel = forwardRef<
  MysteryCarouselHandle,
  MysteryCarouselProps
>(function MysteryCarousel(
  {
    cardCount = 14,
    bend = 3,
    itemsPerScreen = 3.5,
    scrollSpeed = 1,
    scrollEase = 0.93,
    enableDropAnimation = true,
    disabled = false,
    onLanded,
    className,
  },
  ref,
) {
  const [mode, setMode] = useState<Mode>("loading");
  const [active, setActive] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<CarouselController | null>(null);
  const fallbackRef = useRef<MysteryCarouselHandle | null>(null);
  const pointer = useRef({
    down: false,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      setMode(reducedMotion || !canUseWebGl() ? "fallback" : "webgl");
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const visibility = () => {
      setActive(document.visibilityState === "visible");
    };

    visibility();
    document.addEventListener("visibilitychange", visibility);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(
          Boolean(entry?.isIntersecting) &&
            document.visibilityState === "visible",
        );
      },
      { threshold: 0.05 },
    );
    observer.observe(element);

    return () => {
      document.removeEventListener("visibilitychange", visibility);
      observer.disconnect();
    };
  }, []);

  const spinAndLand = useCallback(
    async (targetIndex?: number) => {
      if (mode === "fallback") {
        return (
          fallbackRef.current?.spinAndLand(targetIndex) ?? targetIndex ?? 0
        );
      }

      const controller = controllerRef.current;
      if (!controller) {
        return targetIndex ?? 0;
      }

      return controller.spinAndLand(targetIndex);
    },
    [mode],
  );

  useImperativeHandle(ref, () => ({ spinAndLand }), [spinAndLand]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || mode !== "webgl") return;

    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = {
      down: true,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
    controllerRef.current?.startDrag();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointer.current.down) return;

    const now = performance.now();
    const deltaX = event.clientX - pointer.current.lastX;
    const deltaTime = Math.max(1, now - pointer.current.lastTime);

    controllerRef.current?.dragByPixels(deltaX * scrollSpeed);
    pointer.current.lastX = event.clientX;
    pointer.current.lastTime = now;
    pointer.current.velocity = deltaX / deltaTime;
  };

  const endPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointer.current.down) return;

    pointer.current.down = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // The pointer may already be released.
    }
    controllerRef.current?.endDrag(pointer.current.velocity);
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full touch-pan-y select-none overflow-hidden",
        mode === "webgl" &&
          (disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"),
        className,
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onDragStart={(event) => event.preventDefault()}
      role="img"
      aria-label="A carousel of identical mystery gift cards. Use the Pick my Secret Santa button to choose one."
    >
      {mode === "loading" ? <CarouselLoading /> : null}

      {mode === "webgl" ? (
        <MysteryCarouselScene
          controllerRef={controllerRef}
          active={active}
          cardCount={cardCount}
          bend={bend}
          itemsPerScreen={itemsPerScreen}
          scrollEase={scrollEase}
          enableDropAnimation={enableDropAnimation}
          disabled={disabled}
          onLanded={onLanded}
        />
      ) : null}

      {mode === "fallback" ? (
        <MysteryCarouselFallback
          ref={fallbackRef}
          cardCount={cardCount}
          disabled={disabled}
          onLanded={onLanded}
        />
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-pine-deep/70 to-transparent" />
    </div>
  );
});
