import "server-only";

import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/auth/admin-emails";
import { createClient } from "@/lib/supabase/server";

export type AdminSession = {
  email: string;
};

/**
 * Returns the signed-in admin, or null when there is no valid Supabase Auth
 * session or the email is not in `ADMIN_EMAILS`.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  // Admin auth depends on request cookies and must not be prerendered.
  await connection();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error) return null;

  const email =
    typeof data?.claims?.email === "string" ? data.claims.email : null;

  if (!isAdminEmail(email)) return null;

  return { email: email as string };
}

/** Server guard for admin pages and every admin server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return admin;
}
