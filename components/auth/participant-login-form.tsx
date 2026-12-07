"use client";

import { useActionState, useState } from "react";
import { KeyRound } from "lucide-react";
import {
  loginParticipant,
  type ParticipantLoginState,
} from "@/lib/actions/participant-login";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ParticipantLoginForm() {
  const [state, formAction, pending] = useActionState<
    ParticipantLoginState,
    FormData
  >(loginParticipant, {});
  const [code, setCode] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="space-y-2">
        <Label htmlFor="access-code">Your 4-digit code</Label>
        <Input
          id="access-code"
          name="accessCode"
          value={code}
          onChange={(event) =>
            setCode(event.target.value.replace(/\D/g, "").slice(0, 4))
          }
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="off"
          autoFocus
          placeholder="0000"
          aria-invalid={state.error ? true : undefined}
          aria-describedby="access-code-hint"
          className="h-16 border-pine-soft/20 bg-white/70 text-center font-mono text-4xl tracking-[0.5em] text-pine-soft placeholder:text-pine-soft/25"
        />
        <p id="access-code-hint" className="text-xs text-pine-soft/55">
          Only your code is needed. Registered names are never shown here.
          Leading zeros count.
        </p>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={pending || code.length !== 4}
        className="gap-2"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        {pending ? "Checking..." : "Enter"}
      </Button>
    </form>
  );
}
