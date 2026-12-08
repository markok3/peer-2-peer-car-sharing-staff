import { Bot, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StaffEntry } from "../models/StaffCase";
import { formatWhen } from "../models/time";
import { EntryPhotos } from "./EntryPhotos";

/**
 * One entry of a case: the requester's messages on the left, ours on the right, internal notes in amber with a lock
 * (never shown to the requester), system lines small and centred. Photos sit above the text.
 */
export function EntryItem({ entry }: { entry: StaffEntry }) {
  if (entry.author === "SYSTEM" && entry.visibility === "PUBLIC") {
    return (
      <p className="my-1 self-center rounded-full bg-muted px-3 py-1 text-caption text-muted-foreground">
        {entry.text} · {formatWhen(entry.writtenAt)}
      </p>
    );
  }
  const note = entry.visibility === "INTERNAL";
  const ours = entry.author !== "REQUESTER";
  const sender = entry.authorName ?? (entry.author === "SYSTEM" ? "System" : "Unknown");
  return (
    <div className={cn("flex flex-col gap-1", ours ? "items-end" : "items-start")}>
      <span className="flex items-center gap-1 px-1 text-caption text-muted-foreground">
        {note && <Lock className="size-3" aria-hidden="true" />}
        {entry.author === "SYSTEM" && <Bot className="size-3" aria-hidden="true" />}
        {note ? "Internal note · " : ""}
        {sender} · {formatWhen(entry.writtenAt)}
      </span>
      {entry.photos.length > 0 && <EntryPhotos photos={entry.photos} senderName={sender} mine={ours} />}
      {entry.text && (
        <div
          className={cn(
            "max-w-[85%] rounded-2xl px-3.5 py-2 text-body-sm whitespace-pre-wrap wrap-anywhere shadow-xs",
            note
              ? "border border-warning/40 bg-warning-soft text-warning-soft-foreground"
              : ours
                ? "rounded-br-md bg-primary text-primary-foreground"
                : "rounded-bl-md bg-muted text-foreground",
          )}
        >
          {entry.text}
        </div>
      )}
    </div>
  );
}
