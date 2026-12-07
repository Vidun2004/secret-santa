/**
 * App-wide branding config.
 *
 * The event title is editable in `/admin/settings` and stored in
 * `app_settings.event_title`; this constant is the fallback and the default for
 * a fresh database.
 */
export const companyName =
  process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "Our Company";

export const eventTitle = "Secret Santa 2026";

export const appName = `${companyName} Secret Santa`;
