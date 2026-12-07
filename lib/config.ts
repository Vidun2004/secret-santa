/**
 * App-wide branding config.
 *
 * The event title will come from `app_settings` later (Phase 7); until then
 * this constant is the default.
 */
export const companyName =
  process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "Our Company";

export const eventTitle = "Secret Santa 2026";

export const appName = `${companyName} Secret Santa`;
