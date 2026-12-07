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
        <Label htmlFor="access-code" className="text-sm font-black text-pine-soft">
          Your 4-digit code
        </Label>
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
          autoComplete="one-time-code"
          autoFocus
          placeholder="0000"
          aria-invalid={state.error ? true : undefined}
          aria-describedby="access-code-hint"
          className="h-16 bg-white text-center font-mono text-4xl font-bold tracking-[0.35em] text-pine-soft placeholder:text-pine-soft/20"
        />
        <p id="access-code-hint" className="text-xs font-medium leading-5 text-pine-soft/65">
          Use the code you got after registering. Leading zeros count.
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
        className="h-12 gap-2 text-base"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        {pending ? "Checking code..." : "Unlock my pick"}
      </Button>
    </form>
  );
}
