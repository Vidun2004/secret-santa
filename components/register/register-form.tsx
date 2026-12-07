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
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-14 items-center justify-center rounded-xl border-2 border-ink bg-[#2f8a63] text-white shadow-[3px_3px_0px_0px_var(--ink)]">
            <PartyPopper className="size-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="font-heading text-3xl font-black text-pine-soft">You&apos;re registered, {state.success.name}</h2>
            <p className="text-sm leading-6 font-medium text-pine-soft/70">Save this code. You&apos;ll use it to sign in when the draw opens.</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-ink bg-white px-5 py-7 shadow-[5px_5px_0px_0px_var(--ink)]">
          <p className="flex items-center gap-1.5 rounded-md border-2 border-ink bg-gold/25 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-pine-soft">
            <KeyRound className="size-3.5" aria-hidden="true" />
            Your 4-digit code
          </p>
          <p className="font-mono text-6xl font-black tabular-nums tracking-[0.26em] text-pine-soft">{state.success.code}</p>
          <CopyButton value={state.success.code} label="Copy code" />
        </div>

        <Alert className="bg-[#dff3e8]">
          <CheckCircle2 className="text-pine-soft" aria-hidden="true" />
          <AlertDescription>If you lose your code, the admin can look it up for you.</AlertDescription>
        </Alert>

        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "w-full")}>Go to sign in</Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-bold text-pine-soft">Your name</Label>
        <Input
          id="name"
          name="name"
          placeholder="Alex Perera"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          autoFocus
          className="h-12 bg-white text-base"
        />
        <p className="text-xs leading-5 font-medium text-pine-soft/65">Use the name your colleagues will recognise.</p>
      </div>

      <div className="flex items-start gap-3 rounded-lg border-2 border-ink bg-white px-4 py-4 shadow-[3px_3px_0px_0px_var(--ink)]">
        <Checkbox id="consent" name="consent" value="on" required className="mt-0.5" />
        <Label htmlFor="consent" className="cursor-pointer text-sm font-normal leading-6 text-pine-soft/85">
          <span className="font-bold text-pine-soft">I agree to spend up to LKR 3000 for my gift</span>
          <span className="mt-1 block text-xs leading-5 text-pine-soft/60">This is the gift budget for everyone taking part.</span>
        </Label>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="h-12 gap-2 text-base">
        <Gift className="size-4" aria-hidden="true" />
        {pending ? "Registering..." : "Register and get my code"}
      </Button>
    </form>
  );
}
