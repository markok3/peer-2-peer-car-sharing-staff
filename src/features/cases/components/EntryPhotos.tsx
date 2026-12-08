"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { EntryPhoto } from "../models/StaffCase";

type EntryPhotosProps = {
  photos: EntryPhoto[];
  /** Who sent them, for the alt text ("Photo from Support"). */
  senderName: string;
  mine: boolean;
};

/**
 * The photos of an entry in a case: one large, several in two square columns. A
 * photo still being processed is a placeholder, a refused one says so. Clicking a photo opens the large version.
 */
export function EntryPhotos({ photos, senderName, mine }: EntryPhotosProps) {
  const [opened, setOpened] = useState<EntryPhoto | null>(null);
  const single = photos.length === 1;
  return (
    <>
      <div className={cn("grid w-64 max-w-full gap-1", !single && "grid-cols-2 sm:w-72")}>
        {photos.map((photo, index) => {
          const label = `Photo ${index + 1} from ${senderName}`;
          return (
            <div
              key={photo.imageId}
              className={cn(
                "overflow-hidden rounded-xl bg-muted",
                single ? "aspect-[4/3]" : "aspect-square",
                mine ? "rounded-br-md" : "rounded-bl-md",
              )}
            >
              {photo.status === "READY" && photo.thumbnailUrl ? (
                <button
                  type="button"
                  className="size-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => setOpened(photo)}
                  aria-label={`Open ${label.toLowerCase()}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Media's resized variants */}
                  <img src={photo.thumbnailUrl} alt={label} loading="lazy" className="size-full object-cover" />
                </button>
              ) : photo.status === "REJECTED" ? (
                <div className="flex size-full flex-col items-center justify-center gap-1 p-2 text-center text-caption text-muted-foreground">
                  <ImageOff className="size-5" aria-hidden />
                  <span>This photo can&apos;t be shown</span>
                </div>
              ) : (
                <Skeleton className="size-full rounded-none" aria-label="Photo is being processed" />
              )}
            </div>
          );
        })}
      </div>
      <Dialog open={opened !== null} onOpenChange={(open) => !open && setOpened(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] p-2 sm:max-w-4xl">
          <DialogTitle className="sr-only">Photo from {senderName}</DialogTitle>
          <DialogDescription className="sr-only">The photo at full size.</DialogDescription>
          {opened && (
            // eslint-disable-next-line @next/next/no-img-element -- Media's resized variants
            <img
              src={opened.largeUrl ?? opened.thumbnailUrl ?? ""}
              alt={`Photo from ${senderName}`}
              className="max-h-[85dvh] w-full rounded-md object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
