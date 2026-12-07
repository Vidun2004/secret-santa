"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { generateAccessCode } from "@/lib/onboarding/access-code";
import { createAdminClient } from "@/lib/supabase/admin";
import { PARTICIPANT_PHOTOS_BUCKET } from "@/lib/storage/participant-photos";

export type ParticipantActionState = {
  error?: string;
  success?: boolean;
};

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_CODE_ATTEMPTS = 25;

const idSchema = z.uuid("Invalid participant id.");
const codeResultSchema = z.object({
  access_code: z.string(),
});

function lockedError(): ParticipantActionState {
  return {
    error:
      "The draw has already started. Reset the draw before changing participants.",
  };
}

async function getDrawStatus(): Promise<"open" | "drawn"> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("app_settings")
    .select("draw_status")
    .eq("id", 1)
    .single();

  if (error) throw new Error("Could not read the draw status.");
  return data.draw_status as "open" | "drawn";
}

export async function getParticipantCode(
  participantId: string,
): Promise<ParticipantActionState & { code?: string }> {
  await requireAdmin();

  const parsed = idSchema.safeParse(participantId);
  if (!parsed.success) return { error: "Invalid participant." };

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("participants")
    .select("access_code")
    .eq("id", parsed.data)
    .single();

  const result = codeResultSchema.safeParse(data);
  if (error || !result.success) {
    return { error: "Could not load that code." };
  }

  return { code: result.data.access_code };
}

export async function resetParticipantCode(
  participantId: string,
): Promise<ParticipantActionState & { code?: string }> {
  await requireAdmin();

  const parsed = idSchema.safeParse(participantId);
  if (!parsed.success) return { error: "Invalid participant." };

  const supabase = createAdminClient();

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const code = generateAccessCode();
    const { data, error } = await supabase
      .from("participants")
      .update({
        access_code: code,
        failed_attempts: 0,
        locked_until: null,
      })
      .eq("id", parsed.data)
      .select("id")
      .maybeSingle();

    if (!error && data) {
      revalidatePath("/admin/participants");
      return { code };
    }

    if (error?.code === "23505" && error.message.includes("access_code")) {
      continue;
    }

    if (!data && !error) {
      return { error: "That participant no longer exists." };
    }

    console.error("resetParticipantCode failed with code", error?.code);
    return { error: "Could not reset the code. Please try again." };
  }

  return { error: "Could not allocate a new code. Please try again." };
}

export async function setParticipantActive(
  participantId: string,
  isActive: boolean,
): Promise<ParticipantActionState> {
  await requireAdmin();

  const parsed = idSchema.safeParse(participantId);
  if (!parsed.success) return { error: "Invalid participant." };

  if ((await getDrawStatus()) !== "open") return lockedError();

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("participants")
    .update({ is_active: isActive })
    .eq("id", parsed.data);

  if (error) return { error: "Could not update the participant." };

  revalidatePath("/admin/participants");
  return { success: true };
}

export async function deleteParticipant(
  participantId: string,
): Promise<ParticipantActionState> {
  await requireAdmin();

  const parsed = idSchema.safeParse(participantId);
  if (!parsed.success) return { error: "Invalid participant." };

  if ((await getDrawStatus()) !== "open") return lockedError();

  const supabase = createAdminClient();
  const { data: participant, error: loadError } = await supabase
    .from("participants")
    .select("photo_path")
    .eq("id", parsed.data)
    .maybeSingle();

  if (loadError) return { error: "Could not load the participant." };
  if (!participant) return { error: "That participant no longer exists." };

  const { error: deleteError } = await supabase
    .from("participants")
    .delete()
    .eq("id", parsed.data);

  if (deleteError) return { error: "Could not delete the participant." };

  if (participant.photo_path) {
    await supabase.storage
      .from(PARTICIPANT_PHOTOS_BUCKET)
      .remove([participant.photo_path]);
  }

  revalidatePath("/admin/participants");
  revalidatePath("/admin");
  return { success: true };
}

export async function saveParticipant(
  _previousState: ParticipantActionState,
  formData: FormData,
): Promise<ParticipantActionState> {
  await requireAdmin();

  const schema = z.object({
    id: idSchema,
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be 80 characters or fewer."),
    department: z
      .string()
      .trim()
      .max(80, "Department must be 80 characters or fewer.")
      .optional(),
  });

  const parsed = schema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    department:
      formData.get("department")?.toString().trim() || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }

  if ((await getDrawStatus()) !== "open") return lockedError();

  const { id, name, department } = parsed.data;
  const supabase = createAdminClient();

  const { data: existing, error: existingError } = await supabase
    .from("participants")
    .select("photo_path")
    .eq("id", id)
    .maybeSingle();

  if (existingError) return { error: "Could not load the participant." };
  if (!existing) return { error: "That participant no longer exists." };

  const file = formData.get("photo");
  let newPhotoPath: string | null = null;

  if (file instanceof File && file.size > 0) {
    const extension = ALLOWED_PHOTO_TYPES[file.type];

    if (!extension) {
      return { error: "Photo must be a JPEG, PNG or WebP image." };
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return { error: "Photo must be 2 MB or smaller." };
    }

    newPhotoPath = `participants/${id}-${Date.now()}.${extension}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(PARTICIPANT_PHOTOS_BUCKET)
      .upload(newPhotoPath, bytes, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return { error: "Could not upload the photo. Please try again." };
    }
  }

  const { error: updateError } = await supabase
    .from("participants")
    .update({
      name,
      department: department ?? null,
      ...(newPhotoPath ? { photo_path: newPhotoPath } : {}),
    })
    .eq("id", id);

  if (updateError) {
    if (newPhotoPath) {
      await supabase.storage
        .from(PARTICIPANT_PHOTOS_BUCKET)
        .remove([newPhotoPath]);
    }

    if (updateError.code === "23505" && updateError.message.includes("name")) {
      return { error: "Another participant already uses that name." };
    }

    return { error: "Could not save the participant." };
  }

  if (newPhotoPath && existing.photo_path) {
    await supabase.storage
      .from(PARTICIPANT_PHOTOS_BUCKET)
      .remove([existing.photo_path]);
  }

  revalidatePath("/admin/participants");
  revalidatePath("/admin");
  return { success: true };
}
