/** "14:32" today, "Tue 8 Dec, 14:32" otherwise. */
export function formatWhen(iso: string, locale = "en-GB"): string {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
  if (date.toDateString() === new Date().toDateString()) {
    return time;
  }
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(date);
  return `${day}, ${time}`;
}

/** "in 25 min", "3 h overdue": time left until a reply is due. */
export function formatDue(iso: string, now = Date.now()): string {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000);
  const span = (value: number) =>
    Math.abs(value) < 60
      ? `${Math.abs(value)} min`
      : Math.abs(value) < 48 * 60
        ? `${Math.round(Math.abs(value) / 60)} h`
        : `${Math.round(Math.abs(value) / 1440)} d`;
  return minutes >= 0 ? `in ${span(minutes)}` : `${span(minutes)} overdue`;
}

/** "8 Dec": a trip date. */
export const formatDay = (isoDate: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(`${isoDate}T00:00:00`));
