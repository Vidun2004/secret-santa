/** Format an ISO timestamp for display in the viewer's local timezone. */
export function formatLocalDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** Human-friendly time left until a deadline, or null once it has passed. */
export function formatTimeRemaining(
  value: string,
  now = Date.now(),
): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const remainingMs = date.getTime() - now;
  if (remainingMs <= 0) return null;

  const hours = Math.floor(remainingMs / 3_600_000);
  if (hours < 1) return "Less than 1 hour left";
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} left`;

  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} left`;
}

/** Convert an ISO timestamp to a `datetime-local` input value in local time. */
export function toDateTimeLocalValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (part: number) => String(part).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
