"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, Gift, KeyRound, PartyPopper } from "lucide-react";
import { CopyButton } from "@/components/admin/copy-button";
import { registerParticipant, type RegisterState } from "@/lib/actions/register";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    registerParticipant,
    {},
  );

  if (state.success) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-pine-soft text-cream">
            <PartyPopper className="size-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-2xl">
              You&apos;re in, {state.success.name}!
            </h2>
            <p className="text-sm text-pine-soft/65">
              Keep this code safe. You will use it to sign in when the carousel
              opens.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-lg border border-gold/40 bg-gold/15 px-4 py-6">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-pine-soft/60">
            <KeyRound className="size-3.5" aria-hidden="true" />
            Your 4-digit code
          </p>
          <p className="font-mono text-5xl font-semibold tracking-[0.4em] text-pine-soft">
            {state.success.code}
          </p>
          <CopyButton value={state.success.code} label="Copy code" />
        </div>

        <Alert>
          <CheckCircle2 aria-hidden="true" />
          <AlertDescription>
            If you lose your code, ask the admin. They can look it up for you.
          </AlertDescription>
        </Alert>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg" }), "flex-1")}
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="space-y-2">
        <Label htmlFor="name">Your name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g. Alex Perera"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          autoFocus
          className="h-10 border-pine-soft/20 bg-white/70 text-base text-pine-soft placeholder:text-pine-soft/40"
        />
        <p className="text-xs text-pine-soft/55">
          Use the name your colleagues will recognise. Names must be unique.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-pine-soft/15 bg-white/40 p-3">
        <Checkbox
          id="consent"
          name="consent"
          value="on"
          required
          className="mt-0.5"
        />
        <Label
          htmlFor="consent"
          className="cursor-pointer text-sm font-normal leading-snug text-pine-soft"
        >
          <span className="font-medium">
            I agree to spend up to LKR 3000 for my gift
          </span>
          <span className="mt-1 block text-xs text-pine-soft/55">
            Required. This is the agreed gift budget for everyone taking part.
          </span>
        </Label>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="gap-2">
        <Gift className="size-4" aria-hidden="true" />
        {pending ? "Registering..." : "Register and get my code"}
      </Button>
    </form>
  );
}
