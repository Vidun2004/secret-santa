"use client";

import { useActionState, useMemo, useState } from "react";
import { Check, KeyRound, Search, UserRound } from "lucide-react";
import {
  loginParticipant,
  type ParticipantLoginState,
} from "@/lib/actions/participant-login";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ParticipantOption = {
  id: string;
  name: string;
};

type ParticipantLoginFormProps = {
  participants: ParticipantOption[];
};

export function ParticipantLoginForm({
  participants,
}: ParticipantLoginFormProps) {
  const [state, formAction, pending] = useActionState<
    ParticipantLoginState,
    FormData
  >(loginParticipant, {});
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [code, setCode] = useState("");

  const selected =
    participants.find((participant) => participant.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return participants;

    return participants.filter((participant) =>
      participant.name.toLowerCase().includes(search),
    );
  }, [participants, query]);

  function chooseParticipant(participant: ParticipantOption) {
    setSelectedId(participant.id);
    setQuery("");
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="participantId" value={selectedId} />

      <div className="space-y-2">
        <Label htmlFor="participant-search">Find your name</Label>

        {selected ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-pine-soft/20 bg-white/50 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-pine-soft text-cream">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <span className="truncate text-sm font-medium text-pine-soft">
                {selected.name}
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedId("")}
            >
              Change
            </Button>
          </div>
        ) : (
          <>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pine-soft/40"
                aria-hidden="true"
              />
              <Input
                id="participant-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type your name..."
                autoComplete="off"
                autoFocus
                aria-controls="participant-list"
                className="h-10 border-pine-soft/20 bg-white/70 pl-9 text-base text-pine-soft placeholder:text-pine-soft/40"
              />
            </div>

            <div
              id="participant-list"
              role="listbox"
              aria-label="Registered participants"
              className="max-h-52 overflow-y-auto rounded-lg border border-pine-soft/15 bg-white/40 p-1"
            >
              {participants.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-pine-soft/55">
                  No one has registered yet. Use the register link below to
                  join.
                </p>
              ) : filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-pine-soft/55">
                  No name matches “{query.trim()}”.
                </p>
              ) : (
                filtered.map((participant) => (
                  <button
                    key={participant.id}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => chooseParticipant(participant)}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-pine-soft outline-none transition-colors hover:bg-gold/20 focus-visible:bg-gold/20 focus-visible:ring-2 focus-visible:ring-gold/70"
                  >
                    <UserRound
                      className="size-4 text-santa-red"
                      aria-hidden="true"
                    />
                    <span className="truncate">{participant.name}</span>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        <p className="text-xs text-pine-soft/55">
          {participants.length === 0
            ? "The list fills up as people register."
            : `${participants.length} registered participant${participants.length === 1 ? "" : "s"}. Only active names are shown.`}
        </p>
      </div>

      {selected ? (
        <div className="space-y-2">
          <Label htmlFor="access-code">Your 4-digit code</Label>
          <Input
            id="access-code"
            name="accessCode"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            autoComplete="one-time-code"
            placeholder="0000"
            aria-describedby="access-code-hint"
            className="h-14 border-pine-soft/20 bg-white/70 text-center font-mono text-3xl tracking-[0.5em] text-pine-soft placeholder:text-pine-soft/25"
          />
          <p id="access-code-hint" className="text-xs text-pine-soft/55">
            Leading zeros count. Ask the admin if you lost your code.
          </p>
        </div>
      ) : null}

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={pending || !selected}
        className="gap-2"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        {pending ? "Checking..." : "Enter"}
      </Button>
    </form>
  );
}
