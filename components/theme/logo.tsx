import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { Gift } from "lucide-react";
import { companyName } from "@/lib/config";
import { cn } from "@/lib/utils";

/**
 * Company logo with a festive fallback.
 *
 * Drop the real file at `public/logo.png`. When the file is missing we render
 * a gold gift icon instead, so there is never a broken image or a 404 in the
 * console.
 */
export function Logo({ className }: { className?: string }) {
  const hasLogo = existsSync(path.join(process.cwd(), "public", "logo.png"));

  if (hasLogo) {
    return (
      <Image
        src="/logo.png"
        alt={`${companyName} logo`}
        width={40}
        height={40}
        priority
        className={cn("size-10 shrink-0 object-contain", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/40 bg-pine-soft/70 text-gold shadow-inner shadow-black/20",
        className,
      )}
    >
      <Gift className="size-5" aria-hidden="true" />
    </span>
  );
}
