import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DevCarousel } from "@/components/carousel/DevCarousel";

export const metadata: Metadata = {
  title: "Carousel lab",
};

export default function DevCarouselPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <section className="flex flex-1 flex-col">
      <DevCarousel />
    </section>
  );
}
