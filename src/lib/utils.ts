export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  ok?: boolean;
  /** What the user typed, sent back so the form can refill itself after an error. */
  values?: Record<string, string>;
} | undefined;

/** Text fields from a form, minus secrets like passwords. Files are skipped. */
export function formValues(formData: FormData, omit: string[] = ["password"]) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !omit.includes(key) && !key.startsWith("$ACTION")) values[key] = value;
  }
  return values;
}

export function timeAgo(date: Date | string) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} d ago`;
  return formatDate(date);
}

// All dates are shown in Indian time, even when the server runs in UTC (e.g. on Vercel).
const TZ = "Asia/Kolkata";

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
}

export function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });
}

export function formatTime(date: Date | string) {
  return new Date(date).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: TZ });
}

export function dateParts(date: Date | string) {
  const d = new Date(date);
  return {
    month: d.toLocaleDateString("en-IN", { month: "short", timeZone: TZ }),
    day: d.toLocaleDateString("en-IN", { day: "numeric", timeZone: TZ }),
  };
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function isObjectId(id: string) {
  return /^[a-f0-9]{24}$/i.test(id);
}
