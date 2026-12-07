"use client";

import { useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  value: string | (() => string);
  label?: string;
  copiedLabel?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
};

/** Copies a value to the clipboard and shows a short confirmation. */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "outline",
  size = "sm",
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        typeof value === "function" ? value() : value,
      );
      setStatus("copied");
    } catch {
      setStatus("failed");
    }

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={copy}
    >
      {status === "copied" ? (
        <Check data-icon="inline-start" aria-hidden="true" />
      ) : status === "failed" ? (
        <TriangleAlert data-icon="inline-start" aria-hidden="true" />
      ) : (
        <Copy data-icon="inline-start" aria-hidden="true" />
      )}
      {status === "copied" ? copiedLabel : status === "failed" ? "Copy failed" : label}
    </Button>
  );
}
