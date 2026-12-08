import { Camera, ImageOff, Loader } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoment, formatMoney, type ClaimPhoto, type DamageClaim, type ReportedDamage } from "../models/Claim";

function HostPhoto({ photo }: { photo: ClaimPhoto }) {
  if (photo.status === "READY" && photo.thumbnailUrl) {
    return (
      <a href={photo.largeUrl ?? photo.thumbnailUrl} target="_blank" rel="noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized thumbnails */}
        <img src={photo.thumbnailUrl} alt="The host's photo" className="aspect-[4/3] w-full rounded-md object-cover" />
      </a>
    );
  }
  return (
    <span className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-md bg-muted text-caption text-muted-foreground">
      {photo.status === "PROCESSING" ? <Loader className="size-4" /> : <ImageOff className="size-4" />}
      {photo.status === "PROCESSING" ? "Processing" : "Can't be shown"}
    </span>
  );
}

function Damage({ damage }: { damage: ReportedDamage }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-2 text-body-sm">
        <Badge variant={damage.stage === "CHECK_OUT" ? "info-soft" : "warning-soft"}>
          {damage.stage === "CHECK_OUT" ? "Renter reported at return" : "Reported at pick-up"}
        </Badge>
        <span className="text-caption text-muted-foreground">{formatMoment(damage.reportedAt)}</span>
      </div>
      {damage.description && <p className="text-body-sm whitespace-pre-wrap">{damage.description}</p>}
      {damage.photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {damage.photos.map((photo) => (
            <a key={photo.thumbnailUrl} href={photo.largeUrl} target="_blank" rel="noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized thumbnails */}
              <img src={photo.thumbnailUrl} alt="Reported damage" className="aspect-[4/3] w-full rounded-md object-cover" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** What the host claims for, item by item: the estimate, their photos and the damage the renter reported at return. */
export function ClaimItems({ claim }: { claim: DamageClaim }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>What the host claims</CardTitle>
        <CardDescription>
          {claim.items.length} {claim.items.length === 1 ? "item" : "items"}, {formatMoney(claim.claimedAmount, claim.currency)} in all
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {claim.items.map((item, index) => (
          <div key={index} className="flex flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
            <div className="flex items-start justify-between gap-4">
              <p className="text-body-sm whitespace-pre-wrap">{item.description}</p>
              <span className="shrink-0 font-medium">{formatMoney(item.estimate, claim.currency)}</span>
            </div>
            {item.photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {item.photos.map((photo) => (
                  <HostPhoto key={photo.imageId} photo={photo} />
                ))}
              </div>
            ) : (
              <p className="flex items-center gap-2 text-caption text-muted-foreground">
                <Camera className="size-3.5" /> No photos from the host
              </p>
            )}
            {item.damages.map((damage) => (
              <Damage key={damage.damageId} damage={damage} />
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
