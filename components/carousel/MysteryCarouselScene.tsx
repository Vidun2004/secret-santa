"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createMysteryTextures } from "@/components/carousel/mystery-texture";
import type {
  CarouselController,
  MysteryCarouselProps,
} from "@/components/carousel/types";

type Spin = {
  start: number;
  duration: number;
  from: number;
  distance: number;
  target: number;
  promise: Promise<number>;
  resolve: (value: number) => void;
};

type Motion = {
  offset: number;
  velocity: number;
  dragging: boolean;
  spin: Spin | null;
};

type SceneConfiguration = {
  cardCount: number;
  bend: number;
  spacing: number;
  scrollEase: number;
  disabled?: boolean;
  onLanded?: (index: number) => void;
};

function easeInOutCubic(value: number) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function easeOutBack(value: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(value - 1, 3) + c1 * Math.pow(value - 1, 2);
}

function Scene({
  cardCount,
  bend,
  itemsPerScreen,
  scrollEase,
  enableDropAnimation,
  disabled,
  onLanded,
  controllerRef,
}: Required<
  Pick<
    MysteryCarouselProps,
    "cardCount" | "bend" | "itemsPerScreen" | "scrollEase"
  >
> &
  Pick<MysteryCarouselProps, "enableDropAnimation" | "disabled" | "onLanded"> & {
    controllerRef: React.RefObject<CarouselController | null>;
  }) {
  const { size, viewport } = useThree();
  const narrow = size.width < 640;
  const effectiveItems = Math.max(
    1,
    Math.min(itemsPerScreen, narrow ? 1.8 : itemsPerScreen, cardCount),
  );
  const spacing = viewport.width / effectiveItems;
  const cardWidth = spacing * 0.78;
  const cardHeight = Math.min(cardWidth * 1.38, viewport.height * 0.66);
  const finalCardWidth = Math.min(cardWidth, cardHeight / 1.38);

  const textures = useMemo(() => createMysteryTextures(), []);
  const groupRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<(THREE.Group | null)[]>([]);
  const motion = useRef<Motion>({
    offset: 0,
    velocity: 0,
    dragging: false,
    spin: null,
  });
  const dropStart = useRef<number | null>(null);
  const onLandedRef = useRef(onLanded);
  const configRef = useRef<SceneConfiguration>({
    cardCount,
    bend,
    spacing,
    scrollEase,
    disabled,
    onLanded,
  });

  useEffect(() => {
    dropStart.current = performance.now();
  }, []);

  useEffect(() => {
    onLandedRef.current = onLanded;
    configRef.current = { cardCount, bend, spacing, scrollEase, disabled, onLanded };
  }, [cardCount, bend, spacing, scrollEase, disabled, onLanded]);

  useEffect(() => {
    return () => {
      textures.forEach((texture) => texture.dispose());
    };
  }, [textures]);

  const controller = useMemo<CarouselController>(() => {
    return {
      startDrag() {
        if (configRef.current.disabled) return;
        const current = motion.current;
        if (current.spin) return;
        current.dragging = true;
        current.velocity = 0;
      },
      dragByPixels(deltaX) {
        const current = motion.current;
        if (!current.dragging || current.spin) return;
        const step = deltaX / Math.max(configRef.current.spacing, 0.1);
        current.offset -= step;
        current.velocity = -step * 0.85;
      },
      endDrag(pixelsPerMillisecond) {
        const current = motion.current;
        if (current.spin) return;
        current.dragging = false;
        current.velocity =
          -pixelsPerMillisecond * 0.22 / Math.max(configRef.current.spacing, 0.1);
      },
      spinAndLand(targetIndex) {
        const current = motion.current;
        if (current.spin) return current.spin.promise;

        const count = configRef.current.cardCount;
        const target =
          typeof targetIndex === "number"
            ? ((Math.round(targetIndex) % count) + count) % count
            : Math.floor(Math.random() * count);
        const from = current.offset;
        const base = ((target - from) % count + count) % count;
        const turns = 3 + Math.floor(Math.random() * 3);
        const distance = base + count * turns;
        const duration = 2_300 + Math.min(distance * 90, 1_600);

        let resolveSpin: (value: number) => void = () => undefined;
        const promise = new Promise<number>((resolve) => {
          resolveSpin = resolve;
        });

        current.spin = {
          start: performance.now(),
          duration,
          from,
          distance,
          target,
          promise,
          resolve: resolveSpin,
        };
        current.velocity = 0;
        current.dragging = false;

        return promise;
      },
    };
  }, []);

  useEffect(() => {
    controllerRef.current = controller;
    return () => {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [controller, controllerRef]);

  useFrame(() => {
    const current = motion.current;
    const count = configRef.current.cardCount;
    const now = performance.now();

    if (current.spin) {
      const progress = Math.min(
        1,
        (now - current.spin.start) / current.spin.duration,
      );
      current.offset =
        current.spin.from + current.spin.distance * easeInOutCubic(progress);

      if (progress >= 1) {
        const { target, promise, resolve } = current.spin;
        current.offset = target;
        current.spin = null;
        onLandedRef.current?.(target);
        resolve(target);
        // Keep the promise referenced so garbage collection cannot drop it
        // before React consumes it.
        void promise;
      }
    } else if (!current.dragging && Math.abs(current.velocity) > 0.0001) {
      current.offset += current.velocity;
      current.velocity *= configRef.current.scrollEase;
    } else if (!current.dragging) {
      current.velocity = 0;
    }

    if (groupRef.current) {
      const dropStartedAt = dropStart.current ?? now;
      const dropProgress = enableDropAnimation
        ? Math.min(1, (now - dropStartedAt) / 780)
        : 1;
      const eased = easeOutBack(dropProgress);
      groupRef.current.position.y = (1 - eased) * 1.15;
      groupRef.current.scale.setScalar(0.86 + 0.14 * eased);
    }

    const offset = current.offset;
    const half = count / 2;
    const bendStrength = configRef.current.bend;
    const spacingNow = configRef.current.spacing;
    const radius =
      bendStrength === 0
        ? 0
        : spacingNow *
          (bendStrength === 3 ? 12 : bendStrength === 6 ? 8 : 5);
    const anglePer = radius > 0 ? spacingNow / radius : 0;

    for (let index = 0; index < count; index += 1) {
      const card = cardRefs.current[index];
      if (!card) continue;

      let distanceToCenter = index - offset;
      distanceToCenter =
        ((distanceToCenter % count) + count) % count;
      if (distanceToCenter > half) distanceToCenter -= count;

      let x: number;
      let z: number;
      let rotation: number;

      if (radius === 0) {
        x = distanceToCenter * spacingNow;
        z = 0;
        rotation = 0;
      } else {
        const angle = distanceToCenter * anglePer;
        x = Math.sin(angle) * radius;
        z = (Math.cos(angle) - 1) * radius;
        rotation = angle;
      }

      const perspectiveScale = Math.max(
        0.62,
        1 - (Math.abs(distanceToCenter) / Math.max(half, 1)) * 0.3,
      );

      card.position.set(x, 0, z);
      card.rotation.set(0, rotation, 0);
      card.scale.set(
        finalCardWidth * perspectiveScale,
        cardHeight * perspectiveScale,
        1,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={1.25} />
      <directionalLight position={[3.5, 5, 7]} intensity={2.4} />
      <pointLight
        position={[-4, -2, 4]}
        color="#f2c14e"
        intensity={22}
        distance={14}
      />
      <pointLight
        position={[4, 2, 3]}
        color="#c62828"
        intensity={12}
        distance={12}
      />

      {Array.from({ length: cardCount }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
        >
          <mesh>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial
              map={textures[index % textures.length]}
              side={THREE.DoubleSide}
              roughness={0.58}
              metalness={0.08}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function MysteryCarouselScene({
  controllerRef,
  active = true,
  ...props
}: Omit<MysteryCarouselProps, "className"> & {
  controllerRef: React.RefObject<CarouselController | null>;
  active?: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.15, 7], fov: 42 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Scene
        cardCount={props.cardCount ?? 14}
        bend={props.bend ?? 3}
        itemsPerScreen={props.itemsPerScreen ?? 3.5}
        scrollEase={props.scrollEase ?? 0.93}
        enableDropAnimation={props.enableDropAnimation ?? true}
        disabled={props.disabled ?? false}
        onLanded={props.onLanded}
        controllerRef={controllerRef}
      />
    </Canvas>
  );
}
