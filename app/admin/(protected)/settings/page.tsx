import type { Metadata } from "next";
import { Suspense } from "react";
import { Palette } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { SettingsForm } from "@/components/admin/settings-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { companyName } from "@/lib/config";
import { getStoredEventTitle } from "@/lib/db/settings";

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
  const eventTitle = await getStoredEventTitle();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl text-cream sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-cream/55">
          Small changes to the event branding.
        </p>
      </div>

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="size-5 text-santa-red" aria-hidden="true" />
            <CardTitle className="text-xl">Branding</CardTitle>
          </div>
          <CardDescription className="text-pine-soft/65">
            {companyName} stays the same. You can change the event title here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm initialTitle={eventTitle} />
        </CardContent>
      </Card>
    </div>
  );
}
