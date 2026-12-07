import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type DrawStatus = "open" | "drawn";

export type DrawParticipant = {
  id: string;
  name: string;
  department: string | null;
  isActive: boolean;
};

export type DrawAssignment = {
  giverId: string;
  giverName: string;
  giverDepartment: string | null;
  receiverId: string;
  receiverName: string;
  receiverDepartment: string | null;
  revealedAt: string | null;
};

export type DrawData = {
  drawStatus: DrawStatus;
  drawnAt: string | null;
  participants: DrawParticipant[];
  activeParticipants: DrawParticipant[];
  assignments: DrawAssignment[];
  revealedCount: number;
};

/**
 * Everything the admin draw and pairings screens need. Pairings are only
 * returned after the draw; before that the assignments table is empty anyway.
 */
export async function getDrawData(): Promise<DrawData> {
  const supabase = createAdminClient();

  const [settingsResult, participantsResult, assignmentsResult] =
    await Promise.all([
      supabase.from("app_settings").select("draw_status, drawn_at").eq("id", 1).single(),
      supabase
        .from("participants")
        .select("id, name, department, is_active")
        .order("name", { ascending: true }),
      supabase
        .from("draw_assignments")
        .select("giver_id, receiver_id, revealed_at"),
    ]);

  if (settingsResult.error) {
    throw new Error("Could not load the draw status.");
  }
  if (participantsResult.error) {
    throw new Error("Could not load participants.");
  }
  if (assignmentsResult.error) {
    throw new Error("Could not load the draw.");
  }

  const participants: DrawParticipant[] = participantsResult.data.map((row) => ({
    id: row.id,
    name: row.name,
    department: row.department,
    isActive: row.is_active,
  }));

  const byId = new Map(participants.map((participant) => [participant.id, participant]));

  const assignments: DrawAssignment[] = assignmentsResult.data.flatMap((row) => {
    const giver = byId.get(row.giver_id);
    const receiver = byId.get(row.receiver_id);
    if (!giver || !receiver) return [];

    return [
      {
        giverId: giver.id,
        giverName: giver.name,
        giverDepartment: giver.department,
        receiverId: receiver.id,
        receiverName: receiver.name,
        receiverDepartment: receiver.department,
        revealedAt: row.revealed_at,
      },
    ];
  });

  assignments.sort((left, right) =>
    left.giverName.localeCompare(right.giverName),
  );

  return {
    drawStatus: settingsResult.data.draw_status as DrawStatus,
    drawnAt: settingsResult.data.drawn_at,
    participants,
    activeParticipants: participants.filter((participant) => participant.isActive),
    assignments,
    revealedCount: assignments.filter((assignment) => assignment.revealedAt).length,
  };
}
