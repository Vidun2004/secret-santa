import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getParticipantPhotoUrls } from "@/lib/storage/participant-photos";

export type AdminOverview = {
  totalParticipants: number;
  activeParticipants: number;
  drawStatus: "open" | "drawn";
  drawnAt: string | null;
  assignments: number;
  revealed: number;
};

export type AdminParticipant = {
  id: string;
  name: string;
  department: string | null;
  photoUrl: string | null;
  isActive: boolean;
  createdAt: string;
};

/** Counts and draw status for the admin dashboard. */
export async function getAdminOverview(): Promise<AdminOverview> {
  const supabase = createAdminClient();

  const [total, active, settings, assignments, revealed] = await Promise.all([
    supabase.from("participants").select("*", { count: "exact", head: true }),
    supabase
      .from("participants")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("app_settings").select("draw_status, drawn_at").eq("id", 1).single(),
    supabase.from("draw_assignments").select("*", { count: "exact", head: true }),
    supabase
      .from("draw_assignments")
      .select("*", { count: "exact", head: true })
      .not("revealed_at", "is", null),
  ]);

  const error =
    total.error ??
    active.error ??
    settings.error ??
    assignments.error ??
    revealed.error;

  if (error) {
    throw new Error("Could not load the admin dashboard.");
  }

  if (!settings.data) {
    throw new Error("Could not load the draw status.");
  }

  return {
    totalParticipants: total.count ?? 0,
    activeParticipants: active.count ?? 0,
    drawStatus: settings.data.draw_status as "open" | "drawn",
    drawnAt: settings.data.drawn_at,
    assignments: assignments.count ?? 0,
    revealed: revealed.count ?? 0,
  };
}

/** Participant rows with short-lived signed photo URLs for the admin table. */
export async function getAdminParticipants(): Promise<AdminParticipant[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("participants")
    .select("id, name, department, photo_path, is_active, created_at")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Could not load participants.");
  }

  const photoUrls = await getParticipantPhotoUrls(
    data.flatMap((row) => (row.photo_path ? [row.photo_path] : [])),
  );

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    department: row.department,
    photoUrl: row.photo_path ? (photoUrls.get(row.photo_path) ?? null) : null,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));
}
