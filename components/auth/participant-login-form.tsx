"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import {
  loginParticipant,
  type ParticipantLoginState,
} from "@/lib/actions/participant-login";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const CODE_LENGTH = 4;
const EMPTY_DIGITS = Array.from({ length: CODE_LENGTH }, () => "");

export function ParticipantLoginForm() {
  const [state, formAction, pending] = useActionState<ParticipantLoginState, FormData>(
    loginParticipant,
    {},
  );
  const [digits, setDigits] = useState<string[]>(EMPTY_DIGITS);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const form = useRef<HTMLFormElement | null>(null);
  const submittedCode = useRef<string | null>(null);

  const code = digits.join("");

  function focusInput(index: number) {
    const input = inputs.current[index];
    input?.focus();
    input?.select();
  }

  function setDigitsFrom(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    const next = [...digits];
    for (let i = 0; i < clean.length && index + i < CODE_LENGTH; i += 1) {
      next[index + i] = clean[i];
    }
    setDigits(next);

    const last = Math.min(index + clean.length - 1, CODE_LENGTH - 1);
    focusInput(clean.length === 1 ? Math.min(index + 1, CODE_LENGTH - 1) : last);
  }

  function handleChange(index: number, value: string) {
    setDigitsFrom(index, value);
  }

  function handlePaste(index: number, event: ClipboardEvent) {
    const text = event.clipboardData.getData("text");
    if (!text) return;
    event.preventDefault();
    setDigitsFrom(text.replace(/\D/g, "").length >= CODE_LENGTH ? 0 : index, text);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[index - 1] = "";
        return next;
      });
      focusInput(index - 1);
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusInput(index - 1);
      return;
    }

    if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      event.preventDefault();
      focusInput(index + 1);
    }
  }

  // Submit as soon as the fourth digit is in, like a one-time-code field.
  useEffect(() => {
    if (code.length !== CODE_LENGTH) {
      submittedCode.current = null;
      return;
    }
    if (pending) return;
    if (submittedCode.current === code) return;

    submittedCode.current = code;
    form.current?.requestSubmit();
  }, [code, pending]);

  return (
    <form ref={form} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="accessCode" value={code} />

      <fieldset className="space-y-2">
        <legend className="sr-only">4-digit code</legend>
        <Label htmlFor="access-code-0" className="sr-only">
          4-digit code
        </Label>
        <div className={cn("flex justify-center gap-2 sm:gap-3", state.error && "shake-nope motion-reduce:animate-none")}>
          {digits.map((digit, index) => (
            <div key={index} className={cn(digit && "pop-in motion-reduce:animate-none")}>
              <Input
                id={`access-code-${index}`}
                ref={(element) => {
                  inputs.current[index] = element;
                }}
                value={digit}
                onChange={(event) => handleChange(index, event.target.value)}
                onPaste={(event) => handlePaste(index, event)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onFocus={(event) => event.target.select()}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                autoFocus={index === 0}
                placeholder="0"
                aria-label={`Digit ${index + 1} of 4`}
                aria-invalid={state.error ? true : undefined}
                aria-describedby="access-code-hint"
                className={cn(
                  "h-16 w-12 bg-white p-0 text-center font-mono text-3xl font-bold text-pine-soft placeholder:text-pine-soft/20 sm:w-14 transition-[transform,box-shadow,background-color,border-color]",
                  digit && "bg-[#fffdf4] -translate-y-0.5 shadow-[4px_4px_0px_0px_var(--ink)]",
                  state.error && "border-destructive/70",
                )}
              />
            </div>
          ))}
        </div>
        <p id="access-code-hint" className="text-center text-xs font-medium text-pine-soft/60">
          4-digit code. Leading zeros count.
        </p>
      </fieldset>

      {state.error ? (
        <Alert variant="destructive" className="pop-in motion-reduce:animate-none">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={pending || code.length !== CODE_LENGTH}
        className="h-11 w-full"
      >
        {pending ? "Checking..." : "Continue"}
      </Button>
    </form>
  );
}
