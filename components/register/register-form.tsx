"use client";

import { useActionState } from "react";
import Link from "next/link";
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
      <div className="flex flex-col gap-4 pop-in motion-reduce:animate-none">
        <div className="space-y-1 text-center">
          <h2 className="font-heading text-3xl font-black text-pine-soft">
            You&apos;re in, {state.success.name}
          </h2>
          <p className="text-sm font-medium text-pine-soft/70">Save your code to sign in later.</p>
        </div>

        <div className="stamp-in motion-reduce:animate-none flex flex-col items-center gap-3 rounded-xl border-2 border-ink bg-white px-5 py-6 shadow-[4px_4px_0px_0px_var(--ink)]">
          <p className="text-[11px] font-black tracking-[0.16em] text-pine-soft/65">YOUR CODE</p>
          <p className="flex gap-1 font-mono text-5xl font-black tabular-nums tracking-[0.18em] text-pine-soft">
            {state.success.code.split("").map((digit, i) => (
              <span
                key={`${digit}-${i}`}
                className="inline-block pop-in motion-reduce:animate-none"
                style={{ animationDelay: `${120 + i * 70}ms` }}
              >
                {digit}
              </span>
            ))}
          </p>
          <CopyButton value={state.success.code} label="Copy code" />
        </div>

        <p className="text-center text-xs font-medium text-pine-soft/60">
          Lost it? The admin can recover it.
        </p>

        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "w-full")}>Go to sign in</Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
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
          className="h-11 bg-white"
        />
      </div>

      <div className="flex items-start gap-3 rounded-lg border-2 border-ink bg-white px-3 py-3 shadow-[2px_2px_0px_0px_var(--ink)]">
        <Checkbox id="consent" name="consent" value="on" required className="mt-0.5" />
        <Label htmlFor="consent" className="cursor-pointer text-sm leading-5 font-medium text-pine-soft/85">
          I agree to spend up to LKR 2000 for my gift.
        </Label>
      </div>

      {state.error ? (
        <Alert variant="destructive" className="shake-nope motion-reduce:animate-none">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="h-11 w-full">
        {pending ? (
          <span className="inline-flex items-center gap-2">
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" aria-hidden="true" />
            Registering...
          </span>
        ) : (
          "Register and get my code"
        )}
      </Button>
    </form>
  );
}
