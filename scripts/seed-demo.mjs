/**
 * Dev-only demo participants.
 *
 * Usage:
 *   npm run seed:demo            # add missing demo people
 *   npm run seed:demo -- --cleanup
 *
 * Demo names start with "Demo " so they are easy to recognise and remove.
 * This talks to Supabase with the service role key via the REST API.
 */

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (
  !rawUrl ||
  !serviceKey ||
  rawUrl.includes("your-project") ||
  rawUrl.includes("placeholder")
) {
  console.error(
    "Missing Supabase env values. Fill NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.",
  );
  process.exit(1);
}

const supabaseUrl = rawUrl.replace(/\/$/, "");
const baseHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  "Content-Type": "application/json",
};

const cleanup = process.argv.includes("--cleanup");
const force = process.argv.includes("--force");

const demoPeople = [
  { name: "Demo Alice", department: "Design", code: "9001" },
  { name: "Demo Bob", department: "Engineering", code: "9002" },
  { name: "Demo Carol", department: "Finance", code: "9003" },
  { name: "Demo Dan", department: "Engineering", code: "9004" },
  { name: "Demo Erin", department: "People", code: "9005" },
  { name: "Demo Frank", department: "Sales", code: "9006" },
];

async function request(path, options = {}) {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...options,
    headers: { ...baseHeaders, ...(options.headers ?? {}) },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${options.method ?? "GET"} ${path} → ${response.status}: ${body}`);
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function cleanupDemoPeople() {
  const names = demoPeople.map((person) => `"${person.name}"`).join(",");
  await request(
    `/rest/v1/participants?name=in.(${encodeURIComponent(names)})&select=name`,
    { method: "DELETE", headers: { Prefer: "return=representation" } },
  );
  console.log("Removed demo participants (if any existed).");
}

async function main() {
  if (cleanup) {
    await cleanupDemoPeople();
    return;
  }

  const [settings] = await request(
    "/rest/v1/app_settings?id=eq.1&select=draw_status",
  );

  if (settings?.draw_status === "drawn" && !force) {
    console.error(
      "The draw is already started. Reset it first, or pass --force to seed anyway.",
    );
    process.exitCode = 1;
    return;
  }

  const existing = await request(
    "/rest/v1/participants?name=like.Demo%20*&select=name,access_code",
  );
  const existingNames = new Set(existing.map((row) => row.name.toLowerCase()));
  const usedCodes = new Set(existing.map((row) => row.access_code));

  let added = 0;

  for (const person of demoPeople) {
    if (existingNames.has(person.name.toLowerCase())) {
      console.log(`skip   ${person.name} (already exists)`);
      continue;
    }

    if (usedCodes.has(person.code)) {
      console.error(`skip   ${person.name} (code ${person.code} is taken)`);
      continue;
    }

    await request("/rest/v1/participants", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        name: person.name,
        department: person.department,
        access_code: person.code,
        budget_consent: true,
        consent_amount_lkr: 3000,
        consented_at: new Date().toISOString(),
      }),
    });

    added += 1;
    console.log(`add    ${person.name} — code ${person.code}`);
  }

  console.log(
    `\nDone. ${added} demo participant(s) added. Log in with codes 9001-9006.`,
  );
}

main().catch((error) => {
  console.error("\nUnexpected error:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
