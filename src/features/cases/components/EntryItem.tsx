import { Bot, Lock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { StaffEntry } from "../models/StaffCase";
import { formatEntryTime } from "../models/time";
import { EntryPhotos } from "./EntryPhotos";

type EntryItemProps = {
  entry: StaffEntry;
  /** Follows an entry by the same author and of the same kind: no avatar or name, less space above. */
  continued: boolean;
  /** Show the time (hidden inside a burst written in the same minute). */
  showMeta: boolean;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

/**
 * One entry of a case, drawn like a chat message: the requester on the left with their initials, our replies on the
 * right in the brand colour, internal notes on the right in amber with a lock (never shown to the requester), system
 * lines small and centred. The name sits above the first entry of a burst, the time under the last; photos above the
 * text.
 */
export function EntryItem({ entry, continued, showMeta }: EntryItemProps) {
  if (entry.author === "SYSTEM" && entry.visibility === "PUBLIC") {
    return (
      <p className="mx-auto my-3 max-w-[85%] rounded-full bg-muted px-3 py-1 text-center text-caption text-muted-foreground">
        {entry.text} · {formatEntryTime(entry.writtenAt)}
      </p>
    );
  }
  const note = entry.visibility === "INTERNAL";
  const ours = entry.author !== "REQUESTER";
  const sender = entry.authorName ?? (entry.author === "SYSTEM" ? "System" : "Unknown");
  return (
    <div className={cn("flex gap-2", ours ? "justify-end" : "justify-start", continued ? "mt-1" : "mt-4")}>
      {!ours &&
        (continued ? (
          <span className="size-8 shrink-0" aria-hidden="true" />
        ) : (
          <Avatar className="mt-5 size-8 shrink-0">
            <AvatarFallback className="bg-primary/10 text-caption font-medium text-primary">
              {initialsOf(sender)}
            </AvatarFallback>
          </Avatar>
        ))}
      <div className={cn("flex min-w-0 flex-1 flex-col", ours ? "items-end" : "items-start")}>
        {!continued && (
          <span
            className={cn(
              "mb-1 flex items-center gap-1 px-1 text-caption",
              note ? "text-warning-soft-foreground" : "text-muted-foreground",
            )}
          >
            {note && <Lock className="size-3" aria-hidden="true" />}
            {entry.author === "SYSTEM" && <Bot className="size-3" aria-hidden="true" />}
            {note ? `Internal note · ${sender}` : sender}
          </span>
        )}
        <div
          className={cn("flex max-w-[85%] min-w-0 flex-col gap-1 xl:max-w-[70%]", ours ? "items-end" : "items-start")}
        >
          {entry.photos.length > 0 && <EntryPhotos photos={entry.photos} senderName={sender} mine={ours} />}
          {entry.text && (
            <div
              className={cn(
                "max-w-full min-w-0 rounded-2xl px-3.5 py-2 text-body-sm whitespace-pre-wrap wrap-anywhere shadow-xs",
                note
                  ? "rounded-br-md border border-dashed border-warning/50 bg-warning-soft text-warning-soft-foreground"
                  : ours
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-muted text-foreground",
              )}
            >
              {entry.text}
            </div>
          )}
        </div>
        {showMeta && (
          <time dateTime={entry.writtenAt} className="mt-0.5 px-1 text-caption text-muted-foreground">
            {formatEntryTime(entry.writtenAt)}
          </time>
        )}
      </div>
    </div>
  );
}
