"use client";

import { useActionState } from "react";
import { CalendarClock, CheckCircle2, XCircle } from "lucide-react";
import {
  updateRegistrationDeadline,
  type SettingsActionState,
} from "@/lib/actions/admin-settings";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { eventTimeZone } from "@/lib/config";

export function RegistrationDeadlineForm({
  initialValue,
}: {
  initialValue: string;
}) {
  const [state, formAction, pending] = useActionState<
    SettingsActionState,
    FormData
  >(updateRegistrationDeadline, {});

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="space-y-2">
        <Label htmlFor="registration-closes-at">Registration closes at (optional)</Label>
        <Input
          id="registration-closes-at"
          name="registrationClosesAt"
          type="datetime-local"
          defaultValue={initialValue}
          className="border-pine-soft/20 bg-white/70 text-pine-soft"
        />
        <p className="text-xs text-pine-soft/55">
          Uses {eventTimeZone} time. Leave empty for no deadline. Registration
          also closes when the draw starts.
        </p>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {state.success ? (
        <Alert>
          <CheckCircle2 aria-hidden="true" />
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending} className="gap-2">
          <CalendarClock className="size-4" aria-hidden="true" />
          {pending ? "Saving..." : "Save closing time"}
        </Button>
        <Button
          type="submit"
          name="registrationClosesAt"
          value=""
          variant="outline"
          disabled={pending}
          className="gap-2"
        >
          <XCircle className="size-4" aria-hidden="true" />
          Clear deadline
        </Button>
      </div>
    </form>
  );
}
