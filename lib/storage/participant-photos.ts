import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export const PARTICIPANT_PHOTOS_BUCKET = "participant-photos";

/** Short-lived signed URL for a private participant photo. */
export async function getParticipantPhotoUrl(
  photoPath: string | null,
  expiresInSeconds = 300,
): Promise<string | null> {
  if (!photoPath) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from(PARTICIPANT_PHOTOS_BUCKET)
    .createSignedUrl(photoPath, expiresInSeconds);

  return error ? null : data.signedUrl;
}

/**
 * Short-lived signed URLs for many private photos at once.
 * Returns a map keyed by storage path.
 */
export async function getParticipantPhotoUrls(
  photoPaths: string[],
  expiresInSeconds = 300,
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (photoPaths.length === 0) return result;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from(PARTICIPANT_PHOTOS_BUCKET)
    .createSignedUrls(photoPaths, expiresInSeconds);

  if (error) return result;

  for (const item of data) {
    if (item.signedUrl && item.path) {
      result.set(item.path, item.signedUrl);
    }
  }

  return result;
}
