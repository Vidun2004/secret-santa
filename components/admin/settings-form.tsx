"use client";

import { useActionState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import {
  updateEventTitle,
  type SettingsActionState,
} from "@/lib/actions/admin-settings";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SettingsForm({ initialTitle }: { initialTitle: string }) {
  const [state, formAction, pending] = useActionState<
    SettingsActionState,
    FormData
  >(updateEventTitle, {});

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="space-y-2">
        <Label htmlFor="event-title">Event title</Label>
        <Input
          id="event-title"
          name="eventTitle"
          defaultValue={initialTitle}
          required
          minLength={2}
          maxLength={80}
          className="border-pine-soft/20 bg-white/70 text-pine-soft"
        />
        <p className="text-xs text-pine-soft/55">
          Shown in the header, footer and on the participant pages. The company
          name and logo stay fixed in the app configuration.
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

      <div>
        <Button type="submit" disabled={pending} className="gap-2">
          <Save className="size-4" aria-hidden="true" />
          {pending ? "Saving..." : "Save title"}
        </Button>
      </div>
    </form>
  );
}
