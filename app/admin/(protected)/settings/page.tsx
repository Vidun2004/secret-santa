import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarClock, Palette } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { RegistrationDeadlineForm } from "@/components/admin/registration-deadline-form";
import { SettingsForm } from "@/components/admin/settings-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { companyName } from "@/lib/config";
import { getStoredEventSettings } from "@/lib/db/settings";
import { toEventDateTimeLocalValue } from "@/lib/utils/datetime";

export const metadata: Metadata = {
  title: "Settings",
};

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const { eventTitle, registrationClosesAt } = await getStoredEventSettings();

  return (
    <div className="flex flex-col gap-5">
      <Reveal className="flex flex-col gap-2">
        <p className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-ink bg-gold px-3 py-1 text-xs font-black tracking-wide text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
          <Palette className="size-3.5" aria-hidden="true" />
          Make it yours
        </p>
        <h1 className="font-heading text-3xl font-black text-cream sm:text-4xl">Settings</h1>
        <p className="text-sm font-medium text-cream/75">Small changes to the event branding.</p>
      </Reveal>

      <Reveal delay={0.05}>
        <Card className="bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md border-2 border-ink bg-santa-red text-cream shadow-[2px_2px_0px_0px_var(--ink)]">
                <Palette className="size-4" aria-hidden="true" />
              </div>
              <CardTitle className="text-xl">Branding</CardTitle>
            </div>
            <CardDescription className="font-medium text-pine-soft/70">
              {companyName} stays the same. You can change the event title here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingsForm initialTitle={eventTitle} />
          </CardContent>
        </Card>
      </Reveal>

      <Reveal delay={0.1}>
        <Card className="bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md border-2 border-ink bg-gold text-pine-soft shadow-[2px_2px_0px_0px_var(--ink)]">
                <CalendarClock className="size-4" aria-hidden="true" />
              </div>
              <CardTitle className="text-xl">Registration deadline</CardTitle>
            </div>
            <CardDescription className="font-medium text-pine-soft/70">
              Automatically close registration at a specific time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RegistrationDeadlineForm
              initialValue={
                registrationClosesAt
                  ? toEventDateTimeLocalValue(registrationClosesAt)
                  : ""
              }
            />
          </CardContent>
        </Card>
      </Reveal>
    </div>
  );
}
