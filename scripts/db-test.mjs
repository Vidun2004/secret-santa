/**
 * Database + migration check for the self-registration schema.
 *
 * Usage:
 *   npm run test:db
 *
 * This writes one temporary participant through the Supabase REST API using
 * the service role key, checks the constraints, then deletes it again. Test
 * names start with `__smoke_` so leftovers are easy to spot.
 */

import { randomInt } from "node:crypto";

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

let failures = 0;
let createdId = null;

function pass(name, detail = "") {
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}

function fail(name, detail = "") {
  failures += 1;
  console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
}

function code() {
  return randomInt(0, 10_000).toString().padStart(4, "0");
}

function participant(overrides = {}) {
  return {
    name: `__smoke_${Date.now()}_${randomInt(1000, 9999)}`,
    access_code: code(),
    budget_consent: true,
    consent_amount_lkr: 3000,
    consented_at: new Date().toISOString(),
    ...overrides,
  };
}

async function insert(payload) {
  return fetch(`${supabaseUrl}/rest/v1/participants`, {
    method: "POST",
    headers: { ...baseHeaders, Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });
}

async function read(id, select = "*") {
  return fetch(
    `${supabaseUrl}/rest/v1/participants?id=eq.${encodeURIComponent(id)}&select=${select}`,
    { headers: baseHeaders },
  );
}

async function update(id, payload) {
  return fetch(
    `${supabaseUrl}/rest/v1/participants?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { ...baseHeaders, Prefer: "return=representation" },
      body: JSON.stringify(payload),
    },
  );
}

async function remove(id) {
  return fetch(
    `${supabaseUrl}/rest/v1/participants?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: { ...baseHeaders, Prefer: "return=minimal" } },
  );
}

async function errorCode(response) {
  try {
    const body = await response.json();
    return body.code ?? body.message ?? `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

async function main() {
  console.log("\nChecking Supabase onboarding schema...\n");

  // 1. Columns exist.
  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/participants?select=access_code,budget_consent,consent_amount_lkr,consented_at&limit=0`,
      { headers: baseHeaders },
    );

    if (response.status === 200) {
      pass("migration 0004 columns exist");
    } else {
      fail(
        "migration 0004 columns exist",
        `HTTP ${response.status}: ${await errorCode(response)} — run supabase/migrations/0004_onboarding.sql`,
      );
      return;
    }
  } catch (error) {
    fail("Supabase reachable", error instanceof Error ? error.message : error);
    return;
  }

  // 2. Valid insert.
  const record = participant();
  const insertResponse = await insert(record);
  if (!insertResponse.ok) {
    fail("insert valid participant", await errorCode(insertResponse));
    return;
  }

  const [row] = await insertResponse.json();
  createdId = row.id;
  pass("insert valid participant", row.id);

  if (row.access_code === record.access_code) {
    pass("access code stored recoverably");
  } else {
    fail("access code stored recoverably", "code did not round-trip");
  }

  if (row.budget_consent === true && row.consented_at) {
    pass("consent + timestamp stored");
  } else {
    fail("consent + timestamp stored");
  }

  // 3. Duplicate access code is rejected.
  const duplicate = await insert(
    participant({ access_code: record.access_code }),
  );
  if (duplicate.status === 409 || duplicate.status === 400) {
    pass("duplicate 4-digit code rejected", await errorCode(duplicate));
  } else {
    fail("duplicate 4-digit code rejected", `got HTTP ${duplicate.status}`);
    const body = await duplicate.json().catch(() => []);
    if (Array.isArray(body) && body[0]?.id) await remove(body[0].id);
  }

  // 4. Non-4-digit code is rejected.
  const badCode = await insert(participant({ access_code: "12" }));
  if (badCode.status === 400) {
    pass("non-4-digit code rejected", await errorCode(badCode));
  } else {
    fail("non-4-digit code rejected", `got HTTP ${badCode.status}`);
    const body = await badCode.json().catch(() => []);
    if (Array.isArray(body) && body[0]?.id) await remove(body[0].id);
  }

  // 5. Consent without timestamp is rejected.
  const noTimestamp = await insert(
    participant({ consented_at: null, budget_consent: true }),
  );
  if (noTimestamp.status === 400) {
    pass("consent without timestamp rejected", await errorCode(noTimestamp));
  } else {
    fail(
      "consent without timestamp rejected",
      `got HTTP ${noTimestamp.status}`,
    );
    const body = await noTimestamp.json().catch(() => []);
    if (Array.isArray(body) && body[0]?.id) await remove(body[0].id);
  }

  // 6. Name update works (admin edit path).
  const newName = `__smoke_edited_${Date.now()}`;
  const updateResponse = await update(createdId, { name: newName });
  if (updateResponse.ok) {
    const [updated] = await updateResponse.json();
    if (updated?.name === newName) {
      pass("name update");
    } else {
      fail("name update", "name did not change");
    }
  } else {
    fail("name update", await errorCode(updateResponse));
  }

  // 7. Read back.
  const readResponse = await read(createdId, "name,access_code");
  const [readBack] = readResponse.ok ? await readResponse.json() : [];
  if (readBack?.access_code === record.access_code) {
    pass("read access code back");
  } else {
    fail("read access code back");
  }

  // 8. Delete works.
  const deleteResponse = await remove(createdId);
  if (deleteResponse.status === 204) {
    createdId = null;
    pass("delete participant");
  } else {
    fail("delete participant", `got HTTP ${deleteResponse.status}`);
  }

  console.log("");
  if (failures > 0) {
    console.error(`${failures} database check(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log("All database checks passed.");
  }
}

main()
  .catch((error) => {
    console.error(
      "\nUnexpected error:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    if (createdId) {
      try {
        await remove(createdId);
        console.log(`\nCleaned up temporary participant ${createdId}.`);
      } catch {
        console.error(
          `\nCould not clean up ${createdId}. Delete it manually if it still exists.`,
        );
      }
    }
  });
