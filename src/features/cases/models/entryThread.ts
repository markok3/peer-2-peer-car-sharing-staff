import type { StaffEntry } from "./StaffCase";

/** One row of a case's thread, drawn like a chat: a day separator or an entry. */
export type EntryThreadItem =
  | { type: "day"; key: string; day: string }
  | {
      type: "entry";
      key: string;
      entry: StaffEntry;
      /** Follows an entry by the same author, of the same kind (reply or note): no avatar or name, less space. */
      continued: boolean;
      /** Show the time: only under the last entry of a burst written in the same minute. */
      showMeta: boolean;
    };

const minuteOf = (iso: string) => iso.slice(0, 16);

const dayOf = (iso: string) => new Date(iso).toDateString();

/** Entries as a chat: a separator per day, bursts by the same author and visibility grouped. */
export function entryThreadItems(entries: StaffEntry[]): EntryThreadItem[] {
  const items: EntryThreadItem[] = [];
  let lastDay: string | null = null;
  let lastAuthor: string | null = null;
  for (const entry of entries) {
    const day = dayOf(entry.writtenAt);
    if (day !== lastDay) {
      items.push({ type: "day", key: `day-${day}`, day: entry.writtenAt });
      lastDay = day;
      lastAuthor = null;
    }
    const systemLine = entry.author === "SYSTEM" && entry.visibility === "PUBLIC";
    const author = systemLine ? null : `${entry.author}:${entry.authorId ?? ""}:${entry.visibility}`;
    items.push({
      type: "entry",
      key: entry.id,
      entry,
      continued: author !== null && author === lastAuthor,
      showMeta: true,
    });
    lastAuthor = author;
  }
  items.forEach((item, index) => {
    const next = items[index + 1];
    if (item.type === "entry" && next?.type === "entry" && next.continued) {
      item.showMeta = minuteOf(next.entry.writtenAt) !== minuteOf(item.entry.writtenAt);
    }
  });
  return items;
}
