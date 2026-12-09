/**
 * Secret Santa database cleaner.
 *
 * Safety-first: dry run by default, and every destructive action needs an
 * explicit confirmation. It talks to Supabase with the service role key via the
 * REST and Storage APIs, using whatever env file Node was started with.
 *
 * Typical use:
 *   npm run db:clean                              # interactive menu
 *   npm run db:clean -- --dry-run                 # non-interactive dry run
 *   npm run db:clean -- --apply                   # reset draw + remove Demo * rows
 *   npm run db:clean -- --apply --all --force     # full wipe (every participant)
 *   npm run db:clean -- --apply --title "Sterling Santa 2026"
 *
 * Against production (keep the secrets in a git-ignored file):
 *   node --env-file=.env.production.local scripts/clean-db.mjs
 *   node --env-file=.env.production.local scripts/clean-db.mjs --apply
 *
 * Options:
 *   --interactive  Force the interactive menu (also the default with no flags).
 *   --dry-run      Non-interactive preview. Without it, --apply is required to write.
 *   --apply        Actually write changes. Without it nothing is changed.
 *   --all          Target every participant instead of only names "Demo *".
 *                  Requires --force. The draw is always reset.
 *   --force        Confirm the full wipe (non-interactive mode).
 *   --title TEXT   Set app_settings.event_title (e.g. the production title).
 *   --help         Show this help.
 */

import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const BUCKET = "participant-photos";
const PHOTO_PREFIX = "participants";
const DEMO_PREFIX = "demo ";

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);

function printHelp() {
  console.log(
    [
      "Secret Santa database cleaner",
      "",
      "Interactive menu (no flags):",
      "  npm run db:clean",
      "",
      "Non-interactive:",
      "  npm run db:clean -- --dry-run                 preview only",
      "  npm run db:clean -- --apply                   reset draw + delete Demo * rows",
      "  npm run db:clean -- --apply --all --force     delete every participant",
      '  npm run db:clean -- --apply --title "Name"    clean and set the event title',
      "",
      "Options: --interactive  --dry-run  --apply  --all  --force  --title TEXT  --help",
    ].join("\n"),
  );
}

if (has("--help") || has("-h")) {
  printHelp();
  process.exit(0);
}

function parseTitleArg() {
  const index = args.findIndex(
    (arg) => arg === "--title" || arg.startsWith("--title="),
  );
  if (index === -1) return null;

  const arg = args[index];
  const value =
    arg === "--title"
      ? args[index + 1]?.trim()
      : arg.split("=").slice(1).join("=").trim();

  if (!value) {
    console.error(
      '--title needs a value, for example --title "Sterling Santa 2026".',
    );
    process.exit(1);
  }

  return value;
}

const options = {
  apply: has("--apply"),
  all: has("--all"),
  force: has("--force"),
  dryRun: has("--dry-run"),
  interactive: has("--interactive") || has("-i"),
  newTitle: parseTitleArg(),
};

const wantsInteractive =
  options.interactive ||
  (!options.apply && !options.all && !options.force && !options.dryRun && !options.newTitle);

if (!wantsInteractive && options.all && !options.force) {
  console.error(
    "Refusing a full wipe without --force. Use --apply --all --force if you really mean it.",
  );
  process.exit(1);
}

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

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

async function request(path, requestOptions = {}) {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...requestOptions,
    headers: { ...baseHeaders, ...(requestOptions.headers ?? {}) },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `${requestOptions.method ?? "GET"} ${path} → ${response.status}: ${body}`,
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

function describeMode({ apply, all }) {
  if (!apply) return "DRY RUN (no changes)";
  if (all) return "FULL WIPE (--all --force)";
  return "CLEAN (Demo rows + draw reset)";
}

/**
 * Read the database once and build the plan without writing anything.
 */
async function inspect({ all, newTitle }) {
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

  const referencedPhotos = targetRows
    .map((row) => row.photo_path)
    .filter(Boolean);

  // A full wipe leaves no participants, so clear every object in the bucket
  // rather than only the paths we still know about.
  const photosToRemove = all ? await listPhotoPaths() : referencedPhotos;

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

  return {
    settings,
    participants,
    assignmentCount,
    demoRows,
    targetRows,
    photosToRemove,
    actions,
  };
}

function printReport(state) {
  const {
    settings,
    participants,
    assignmentCount,
    demoRows,
    targetRows,
    photosToRemove,
    actions,
  } = state;

  console.log(
    `Draw:         ${settings.draw_status} (${assignmentCount} assignment(s))`,
  );
  console.log(
    `Participants: ${participants.length} total, ${demoRows.length} Demo row(s)`,
  );
  console.log(`To delete:    ${targetRows.length} participant(s)`);

  for (const row of targetRows) {
    console.log(`  - ${row.name}`);
  }

  console.log(`Photos:       ${photosToRemove.length} to remove`);

  if (actions.length > 0) {
    console.log("\nPlan:");
    for (const action of actions) console.log(`  - ${action}`);
  }
}

async function applyPlan(state, { newTitle }) {
  const { assignmentCount, settings, targetRows, photosToRemove } = state;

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
}

async function printFinal() {
  const [afterSettings, afterParticipants, afterAssignments] = await Promise.all(
    [getSettings(), getParticipants(), getAssignmentCount()],
  );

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

async function runClean({
  apply,
  all,
  newTitle,
  header = true,
  previewHint,
}) {
  if (header) {
    console.log("Secret Santa database cleaner\n");
    console.log(`Target: ${supabaseUrl}`);
    console.log(`Mode:   ${describeMode({ apply, all })}\n`);
  }

  const state = await inspect({ all, newTitle });
  printReport(state);

  if (state.actions.length === 0) {
    console.log("\nNothing to clean. The database already looks production-ready.");
    return;
  }

  if (!apply) {
    console.log(
      previewHint ??
        "\nNo changes made. Re-run with --apply to perform the plan above.",
    );
    return;
  }

  console.log("\nApplying...");
  await applyPlan(state, { newTitle });
  await printFinal();
}

async function setTitleOnly(newTitle) {
  const settings = await getSettings();
  if (!settings) {
    throw new Error(
      "No app_settings row found. Run the migrations for this Supabase project first.",
    );
  }

  if (settings.event_title === newTitle) {
    console.log("\nEvent title is already set to that value.");
    return;
  }

  await request("/rest/v1/app_settings?id=eq.1", {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ event_title: newTitle }),
  });
  console.log(`\n  event title set to "${newTitle}"`);
}

async function printStatus() {
  try {
    const [settings, participants, assignmentCount] = await Promise.all([
      getSettings(),
      getParticipants(),
      getAssignmentCount(),
    ]);

    if (!settings) {
      console.log("  (no app_settings row found — run the migrations first)");
      return;
    }

    const demoCount = participants.filter((row) =>
      row.name.toLowerCase().startsWith(DEMO_PREFIX),
    ).length;

    console.log(
      `  Draw: ${settings.draw_status} (${assignmentCount} assignment(s)) · ` +
        `${participants.length} participant(s), ${demoCount} Demo`,
    );
  } catch (error) {
    console.log(
      `  (could not read the database: ${
        error instanceof Error ? error.message : error
      })`,
    );
  }
}

/** Ask a question, returning null when stdin is closed (EOF / Ctrl+D). */
async function ask(rl, question) {
  try {
    return await rl.question(question);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("readline was closed")) return null;
    throw error;
  }
}

async function confirm(rl, question) {
  const answer = (await ask(rl, question))?.trim().toLowerCase();
  return answer === "y" || answer === "yes";
}

async function interactiveMain() {
  console.log("\nSecret Santa database cleaner");
  console.log(`Target: ${supabaseUrl}`);
  await printStatus();

  const rl = createInterface({ input, output });

  try {
    for (;;) {
      console.log("\nWhat do you want to do?");
      console.log("  1) Preview cleanup (dry run, no changes)");
      console.log("  2) Clean demo data (reset draw + delete Demo * participants)");
      console.log("  3) Full wipe (delete EVERY participant)");
      console.log("  4) Set event title only");
      console.log("  5) Exit");

      const answer = await ask(rl, "Choose 1-5: ");
      if (answer === null) {
        console.log("\nInput closed.");
        break;
      }
      const choice = answer.trim().toLowerCase();

      if (choice === "5" || choice === "q" || choice === "quit" || choice === "exit") {
        break;
      }

      try {
        if (choice === "1") {
          await runClean({
            apply: false,
            all: false,
            newTitle: null,
            header: false,
            previewHint: "\nNo changes made (preview only).",
          });
        } else if (choice === "2") {
          const ok = await confirm(
            rl,
            "\nReset the draw and delete only Demo * participants? (y/N) ",
          );
          if (!ok) {
            console.log("Cancelled.");
            continue;
          }
          await runClean({
            apply: true,
            all: false,
            newTitle: null,
            header: false,
          });
        } else if (choice === "3") {
          const state = await inspect({ all: true, newTitle: null });
          console.log("\nFULL WIPE (every participant)");
          printReport(state);

          if (state.actions.length === 0) {
            console.log("\nNothing to wipe.");
            continue;
          }

          const typed = (
            await ask(
              rl,
              "\nType WIPE to permanently delete every participant and photo: ",
            )
          )?.trim();

          if (typed !== "WIPE") {
            console.log("Cancelled.");
            continue;
          }

          console.log("\nApplying...");
          await applyPlan(state, { newTitle: null });
          await printFinal();
        } else if (choice === "4") {
          const title = (
            await ask(rl, "\nNew event title (leave blank to cancel): ")
          )?.trim();

          if (!title) {
            console.log("Cancelled.");
            continue;
          }

          const ok = await confirm(rl, `Set event title to "${title}"? (y/N) `);
          if (!ok) {
            console.log("Cancelled.");
            continue;
          }

          await setTitleOnly(title);
        } else {
          console.log("Please choose 1-5.");
          continue;
        }
      } catch (error) {
        console.error(
          "\nError:",
          error instanceof Error ? error.message : error,
        );
      }

      await printStatus();
    }
  } finally {
    rl.close();
  }

  console.log("\nBye.");
}

if (wantsInteractive) {
  interactiveMain().catch((error) => {
    console.error(
      "\nUnexpected error:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  });
} else {
  runClean(options).catch((error) => {
    console.error(
      "\nUnexpected error:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  });
}
