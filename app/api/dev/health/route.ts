import { connection } from "next/server";
import { getHealthCounts } from "@/lib/db/health";

/**
 * Dev-only database health check. Returns 404 in production so the route can
 * never expose infrastructure details on a deployed instance.
 */
export async function GET() {
  // Keep this request-time even though the handler reads no request data.
  // (Cache Components does not support `export const dynamic`.)
  await connection();

  if (process.env.NODE_ENV === "production") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const counts = await getHealthCounts();
    return Response.json(
      { ok: true, counts },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown health check error";
    return Response.json(
      { ok: false, error: message },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
