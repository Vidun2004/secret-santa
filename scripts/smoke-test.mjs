/**
 * Route smoke test.
 *
 * Usage (with the dev server already running):
 *   npm run test:smoke
 *   BASE_URL=https://your-preview.vercel.app npm run test:smoke
 *
 * Read-only: it never writes to the database.
 */

const baseUrl = (process.env.BASE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

let failures = 0;

function pass(name, detail = "") {
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}

function fail(name, detail = "") {
  failures += 1;
  console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function get(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
    ...options,
  });
}

async function expectPage(name, path, expectedText) {
  try {
    const response = await get(path);
    const body = await response.text();

    if (response.status !== 200) {
      fail(name, `expected 200, got ${response.status}`);
      return;
    }

    if (expectedText && !body.includes(expectedText)) {
      fail(name, `page loaded but did not contain “${expectedText}”`);
      return;
    }

    pass(name, path);
  } catch (error) {
    fail(name, error instanceof Error ? error.message : String(error));
  }
}

async function expectPageAny(name, path, expectedTexts) {
  try {
    const response = await get(path);
    const body = await response.text();

    if (response.status !== 200) {
      fail(name, `expected 200, got ${response.status}`);
      return;
    }

    if (!expectedTexts.some((text) => body.includes(text))) {
      fail(name, `page loaded but contained none of: ${expectedTexts.join(" | ")}`);
      return;
    }

    pass(name, path);
  } catch (error) {
    fail(name, error instanceof Error ? error.message : String(error));
  }
}

async function expectRedirect(name, path, target) {
  try {
    const response = await get(path);
    const location = response.headers.get("location") ?? "";

    if (![307, 308].includes(response.status)) {
      fail(name, `expected 307/308, got ${response.status}`);
      return;
    }

    if (!location.includes(target)) {
      fail(name, `expected redirect to ${target}, got ${location || "(none)"}`);
      return;
    }

    pass(name, `${response.status} -> ${location}`);
  } catch (error) {
    fail(name, error instanceof Error ? error.message : String(error));
  }
}

async function main() {
  console.log(`\nSmoke testing ${baseUrl}\n`);

  try {
    await get("/");
  } catch {
    console.error(
      `Could not reach ${baseUrl}. Start the app first with: npm run dev`,
    );
    process.exit(1);
  }

  await expectPage("home page", "/", "Register now");
  // Registration is intentionally closed once the draw has started.
  await expectPageAny("registration page", "/register", [
    "I agree to spend up to LKR 3000 for my gift",
    "Registration is closed",
  ]);
  await expectPage("admin login page", "/admin/login", "Admin sign in");
  await expectRedirect("participant pick guard", "/pick", "/");
  await expectRedirect("admin dashboard guard", "/admin", "/admin/login");
  await expectRedirect(
    "participants guard",
    "/admin/participants",
    "/admin/login",
  );
  await expectRedirect("draw guard", "/admin/draw", "/admin/login");
  await expectRedirect("pairings guard", "/admin/pairings", "/admin/login");
  await expectRedirect("settings guard", "/admin/settings", "/admin/login");

  try {
    const response = await get("/this-page-does-not-exist");
    const body = await response.text();

    if (response.status === 404 && body.includes("Page not found")) {
      pass("themed 404 page", "/this-page-does-not-exist");
    } else {
      fail("themed 404 page", `got ${response.status}`);
    }
  } catch (error) {
    fail("themed 404 page", error instanceof Error ? error.message : String(error));
  }

  try {
    const response = await get("/api/dev/health");
    if (response.status === 200) {
      const body = await response.json();
      if (body.ok) {
        pass("dev health route", JSON.stringify(body.counts));
      } else {
        console.log(`WARN  dev health route — ${body.error ?? "not ok"}`);
      }
    } else {
      console.log(
        `WARN  dev health route — expected 200, got ${response.status} (fine in production)`,
      );
    }
  } catch (error) {
    console.log(
      `WARN  dev health route — ${error instanceof Error ? error.message : error}`,
    );
  }

  console.log("");
  if (failures > 0) {
    console.error(`${failures} smoke check(s) failed.`);
    process.exit(1);
  }

  console.log("All smoke checks passed.");
}

main();
