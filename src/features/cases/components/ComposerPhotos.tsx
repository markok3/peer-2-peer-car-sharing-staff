import { ImageOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { ComposerPhoto } from "../hooks/useEntryComposer";

type ComposerPhotosProps = {
  photos: ComposerPhoto[];
  rejectedCount: number;
  onRemove: (key: string) => void;
};

/** The photos going with the next reply or note: thumbnails with a spinner while uploading and a remove button. */
export function ComposerPhotos({ photos, rejectedCount, onRemove }: ComposerPhotosProps) {
  return (
    <div className="mb-2 flex flex-col gap-1">
      <ul className="flex gap-2 overflow-x-auto pt-1 pb-1" aria-label="Photos to send">
        {photos.map((photo, index) => (
          <li key={photo.key} className="relative size-16 shrink-0">
            <div
              className={cn(
                "size-full overflow-hidden rounded-lg border bg-muted",
                photo.status === "rejected" && "border-destructive",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview (blob URL) */}
              <img
                src={photo.previewUrl}
                alt={`Photo ${index + 1}`}
                className={cn("size-full object-cover", photo.status !== "ready" && "opacity-50")}
              />
            </div>
            {photo.status === "uploading" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Spinner aria-label={`Uploading photo ${index + 1}`} />
              </div>
            )}
            {photo.status === "rejected" && (
              <div className="absolute inset-0 flex items-center justify-center text-destructive">
                <ImageOff className="size-5" aria-label={`Photo ${index + 1} couldn't be used`} />
              </div>
            )}
            <Button
              type="button"
              variant="secondary"
              size="icon-xs"
              className="absolute -top-1.5 -right-1.5 rounded-full shadow-sm"
              aria-label={`Remove photo ${index + 1}`}
              onClick={() => onRemove(photo.key)}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
      {rejectedCount > 0 && (
        <p className="text-caption text-destructive">
          {rejectedCount === 1 ? "One photo couldn't be used" : `${rejectedCount} photos couldn't be used`} and
          won&apos;t be sent.
        </p>
      )}
    </div>
  );
}
