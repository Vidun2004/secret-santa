"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { dateTimeLocalToIso } from "@/lib/utils/datetime";

export type SettingsActionState = {
  error?: string;
  success?: string;
};

const titleSchema = z
  .string()
  .trim()
  .min(2, "Event title must be at least 2 characters.")
  .max(80, "Event title must be 80 characters or fewer.");

export async function updateEventTitle(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdmin();

  const parsed = titleSchema.safeParse(formData.get("eventTitle"));

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check the event title.",
    };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("app_settings")
    .update({ event_title: parsed.data })
    .eq("id", 1);

  if (error) {
    return { error: "Could not save the event title." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");

  return { success: "Event title updated." };
}

export async function updateRegistrationDeadline(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdmin();

  const raw = String(formData.get("registrationClosesAt") ?? "").trim();
  let value: string | null = null;

  if (raw) {
    const iso = dateTimeLocalToIso(raw);
    if (!iso) {
      return { error: "Please enter a valid closing date and time." };
    }
    value = iso;
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("app_settings")
    .update({ registration_closes_at: value })
    .eq("id", 1);

  if (error) {
    return { error: "Could not save the registration deadline." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/register");
  revalidatePath("/admin/settings");

  return {
    success: value
      ? "Registration closing time updated."
      : "Registration closing time cleared.",
  };
}
