export type MysteryCarouselProps = {
  cardCount?: number;
  bend?: 0 | 3 | 6 | 9;
  itemsPerScreen?: number;
  scrollSpeed?: number;
  scrollEase?: number;
  enableDropAnimation?: boolean;
  disabled?: boolean;
  onLanded?: (index: number) => void;
  className?: string;
};

export type MysteryCarouselHandle = {
  spinAndLand: (targetIndex?: number) => Promise<number>;
};

export type CarouselController = {
  startDrag: () => void;
  dragByPixels: (deltaX: number) => void;
  endDrag: (pixelsPerMillisecond: number) => void;
  spinAndLand: (targetIndex?: number) => Promise<number>;
};
