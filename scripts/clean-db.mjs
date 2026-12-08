/**
 * Secret Santa database cleaner.
 *
 * Safety-first: dry run by default, and every destructive action needs an
 * explicit flag. It talks to Supabase with the service role key via the REST
 * and Storage APIs, using whatever env file Node was started with.
 *
 * Typical use:
 *   npm run db:clean                              # dry run (shows the plan)
 *   npm run db:clean -- --apply                   # reset draw + remove Demo * rows
 *   npm run db:clean -- --apply --all --force     # full wipe (every participant)
 *   npm run db:clean -- --apply --title "Sterling Santa 2026"
 *
 * Against production (keep the secrets in a git-ignored file):
 *   node --env-file=.env.production.local scripts/clean-db.mjs
 *   node --env-file=.env.production.local scripts/clean-db.mjs --apply
 *
 * Options:
 *   --apply        Actually write changes. Without it nothing is changed.
 *   --all          Target every participant instead of only names "Demo *".
 *                  Requires --force. The draw is always reset.
 *   --force        Confirm the full wipe.
 *   --title TEXT   Set app_settings.event_title (e.g. the production title).
 *   --help         Show this help.
 */

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

const BUCKET = "participant-photos";
const PHOTO_PREFIX = "participants";
const DEMO_PREFIX = "demo ";

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);

if (has("--help") || has("-h")) {
  console.log(
    [
      "Secret Santa database cleaner",
      "",
      "  npm run db:clean                              dry run",
      "  npm run db:clean -- --apply                   reset draw + delete Demo * rows",
      "  npm run db:clean -- --apply --all --force     delete every participant",
      '  npm run db:clean -- --apply --title "Name"    also set the event title',
      "",
      "Options: --apply  --all  --force  --title TEXT  --help",
    ].join("\n"),
  );
  process.exit(0);
}

if (
  !rawUrl ||
  !serviceKey ||
  rawUrl.includes("your-project") ||
  rawUrl.includes("placeholder")
) {
  console.error(
    "Missing Supabase env values. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (for example in .env.local) first.",
  );
  process.exit(1);
}

const supabaseUrl = rawUrl.replace(/\/$/, "");
const baseHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  "Content-Type": "application/json",
};

const apply = has("--apply");
const all = has("--all");
const force = has("--force");

const titleIndex = args.findIndex(
  (arg) => arg === "--title" || arg.startsWith("--title="),
);
let newTitle = null;

if (titleIndex !== -1) {
  const arg = args[titleIndex];
  newTitle =
    arg === "--title" ? args[titleIndex + 1]?.trim() : arg.split("=").slice(1).join("=").trim();

  if (!newTitle) {
    console.error("--title needs a value, for example --title \"Sterling Santa 2026\".");
    process.exit(1);
  }
}

if (all && !force) {
  console.error(
    "Refusing a full wipe without --force. Use --apply --all --force if you really mean it.",
  );
  process.exit(1);
}

async function request(path, options = {}) {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...options,
    headers: { ...baseHeaders, ...(options.headers ?? {}) },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `${options.method ?? "GET"} ${path} → ${response.status}: ${body}`,
    );
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function getSettings() {
  const rows = await request(
    "/rest/v1/app_settings?id=eq.1&select=event_title,draw_status,drawn_at",
  );
  return rows[0] ?? null;
}

async function getParticipants() {
  return (
    (await request(
      "/rest/v1/participants?select=id,name,photo_path&order=name.asc",
    )) ?? []
  );
}

async function getAssignmentCount() {
  const rows = await request("/rest/v1/draw_assignments?select=giver_id");
  return rows?.length ?? 0;
}

/** List file paths under participants/ in the private photo bucket. */
async function listPhotoPaths() {
  const paths = [];
  const limit = 1000;
  let offset = 0;

  for (;;) {
    const entries = await request(`/storage/v1/object/list/${BUCKET}`, {
      method: "POST",
      body: JSON.stringify({
        prefix: PHOTO_PREFIX,
        limit,
        offset,
        sortBy: { column: "name", order: "asc" },
      }),
    });

    if (!Array.isArray(entries) || entries.length === 0) break;

    for (const entry of entries) {
      // Folders have no id; uploaded files do.
      if (!entry?.id || !entry.name) continue;
      paths.push(
        entry.name.startsWith(`${PHOTO_PREFIX}/`)
          ? entry.name
          : `${PHOTO_PREFIX}/${entry.name}`,
      );
    }

    if (entries.length < limit) break;
    offset += limit;
  }

  return paths;
}

async function removePhotos(paths) {
  let removed = 0;

  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    await request(`/storage/v1/object/${BUCKET}`, {
      method: "DELETE",
      body: JSON.stringify({ prefixes: batch }),
    });
    removed += batch.length;
  }

  return removed;
}

async function resetDraw(assignmentCount) {
  // Supabase enables pg_safeupdate: keep an explicit filter so the unfiltered
  // DELETE is not rejected.
  await request("/rest/v1/draw_assignments?giver_id=not.is.null", {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });

  await request("/rest/v1/app_settings?id=eq.1", {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ draw_status: "open", drawn_at: null }),
  });

  console.log(`  reset draw (removed ${assignmentCount} assignment(s))`);
}

async function deleteParticipants(rows) {
  if (rows.length === 0) return 0;

  const ids = rows.map((row) => row.id);
  const deleted = await request(
    `/rest/v1/participants?id=in.(${ids.join(",")})&select=id,name,photo_path`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    },
  );

  return deleted?.length ?? rows.length;
}

function describeMode() {
  if (!apply) return "DRY RUN (no changes)";
  if (all) return "FULL WIPE (--all --force)";
  return "CLEAN (Demo rows + draw reset)";
}

async function main() {
  console.log("Secret Santa database cleaner\n");
  console.log(`Target: ${supabaseUrl}`);
  console.log(`Mode:   ${describeMode()}\n`);

  const [settings, participants, assignmentCount] = await Promise.all([
    getSettings(),
    getParticipants(),
    getAssignmentCount(),
  ]);

  if (!settings) {
    throw new Error(
      "No app_settings row found. Run the migrations for this Supabase project first.",
    );
  }

  const demoRows = participants.filter((row) =>
    row.name.toLowerCase().startsWith(DEMO_PREFIX),
  );
  const targetRows = all ? participants : demoRows;

  console.log(
    `Draw:         ${settings.draw_status} (${assignmentCount} assignment(s))`,
  );
  console.log(
    `Participants: ${participants.length} total, ${demoRows.length} Demo row(s)`,
  );
  console.log(`To delete:    ${targetRows.length} participant(s)`);

  if (targetRows.length > 0) {
    for (const row of targetRows) {
      console.log(`  - ${row.name}`);
    }
  }

  const referencedPhotos = targetRows
    .map((row) => row.photo_path)
    .filter(Boolean);

  // A full wipe leaves no participants, so clear every object in the bucket
  // rather than only the paths we still know about.
  const photosToRemove = all ? await listPhotoPaths() : referencedPhotos;

  console.log(`Photos:       ${photosToRemove.length} to remove`);

  const actions = [];

  if (assignmentCount > 0) {
    actions.push(`delete ${assignmentCount} assignment(s) and reopen the draw`);
  } else if (settings.draw_status !== "open") {
    actions.push("reopen the draw");
  }

  if (targetRows.length > 0) {
    actions.push(`delete ${targetRows.length} participant(s)`);
  }

  if (photosToRemove.length > 0) {
    actions.push(`remove ${photosToRemove.length} photo file(s)`);
  }

  if (newTitle && newTitle !== settings.event_title) {
    actions.push(`set event title to "${newTitle}"`);
  }

  if (actions.length === 0) {
    console.log("\nNothing to clean. The database already looks production-ready.");
    return;
  }

  console.log("\nPlan:");
  for (const action of actions) console.log(`  - ${action}`);

  if (!apply) {
    console.log(
      "\nNo changes made. Re-run with --apply to perform the plan above.",
    );
    return;
  }

  console.log("\nApplying...");

  if (assignmentCount > 0 || settings.draw_status !== "open") {
    await resetDraw(assignmentCount);
  } else {
    console.log("  draw already open, nothing to reset");
  }

  const deletedCount = await deleteParticipants(targetRows);
  if (deletedCount > 0) {
    console.log(`  deleted ${deletedCount} participant(s)`);
  }

  if (photosToRemove.length > 0) {
    const removed = await removePhotos(photosToRemove);
    console.log(`  removed ${removed} photo file(s)`);
  }

  if (newTitle && newTitle !== settings.event_title) {
    await request("/rest/v1/app_settings?id=eq.1", {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ event_title: newTitle }),
    });
    console.log(`  event title set to "${newTitle}"`);
  }

  const [afterSettings, afterParticipants, afterAssignments] = await Promise.all([
    getSettings(),
    getParticipants(),
    getAssignmentCount(),
  ]);

  console.log("\nDone.");
  console.log(
    `  draw:         ${afterSettings?.draw_status ?? "?"} (${afterAssignments} assignment(s))`,
  );
  console.log(`  participants: ${afterParticipants.length}`);
  console.log(`  event title:  ${afterSettings?.event_title ?? "?"}`);
  console.log(
    "\nNext: deploy, run `npm run test:smoke` against the URL, then share /register.",
  );
}

main().catch((error) => {
  console.error(
    "\nUnexpected error:",
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
