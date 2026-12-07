"use client";

import { Link2 } from "lucide-react";
import { CopyButton } from "@/components/admin/copy-button";

/**
 * Shareable self-registration link. The full URL is resolved in the browser so
 * it works on localhost and on the deployed domain.
 */
export function RegistrationLinkButton() {
  return (
    <CopyButton
      label="Copy registration link"
      copiedLabel="Link copied"
      value={() => `${window.location.origin}/register`}
    />
  );
}

/** Visible path hint next to the copy button (server-safe). */
export function RegistrationLinkHint() {
  return (
    <p className="flex items-center gap-1.5 text-xs text-pine-soft/60">
      <Link2 className="size-3.5" aria-hidden="true" />
      Share <code className="rounded bg-pine-soft/10 px-1.5 py-0.5">/register</code>{" "}
      with everyone.
    </p>
  );
}
