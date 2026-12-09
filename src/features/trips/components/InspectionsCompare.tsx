import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SLOT_LABEL, formatMoment, type Inspection, type InspectionPhoto } from "../models/Trip";

const SLOTS = ["FRONT", "LEFT", "BACK", "RIGHT", "INTERIOR_FRONT", "INTERIOR_BACK", "TRUNK", "DASHBOARD", "PARKING"];

function Photo({ photo }: { photo: InspectionPhoto | undefined }) {
  if (!photo?.thumbnailUrl) {
    return (
      <span className="flex aspect-[4/3] items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Camera className="size-4" aria-label="No photo" />
      </span>
    );
  }
  return (
    <a href={photo.largeUrl ?? photo.thumbnailUrl} target="_blank" rel="noreferrer" className="block">
      {/* eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized thumbnails */}
      <img src={photo.thumbnailUrl} alt={SLOT_LABEL[photo.slot] ?? photo.slot} className="aspect-[4/3] w-full rounded-md object-cover" />
    </a>
  );
}

function Summary({ title, inspection }: { title: string; inspection: Inspection | undefined }) {
  return (
    <div className="flex flex-col gap-1 text-body-sm">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
        {title}
        {inspection ? (
          <Badge variant={inspection.status === "COMPLETED" ? "success-soft" : "warning-soft"}>
            {inspection.status === "COMPLETED" ? "Done" : "Started"}
          </Badge>
        ) : (
          <Badge variant="neutral-soft">Not started</Badge>
        )}
      </span>
      {inspection && (
        <span className="text-muted-foreground">
          {inspection.odometerKm !== null ? `${inspection.odometerKm.toLocaleString("en-GB")} km` : "No odometer"}
          {inspection.fuelLevelEighths !== null && ` · fuel ${inspection.fuelLevelEighths}/8`}
          {inspection.damageFound !== null &&
            ` · ${inspection.damageFound ? `${inspection.newDamages.length} new damage, ${inspection.stillThereIds.length} known still there` : "no damage"}`}
        </span>
      )}
      {inspection?.completedAt && (
        <span className="text-caption text-muted-foreground">{formatMoment(inspection.completedAt)}</span>
      )}
    </div>
  );
}

/** Check-in and check-out side by side, photo by photo, so a change in the car's condition stands out. */
export function InspectionsCompare({ inspections }: { inspections: Inspection[] }) {
  const checkIn = inspections.find((inspection) => inspection.stage === "CHECK_IN");
  const checkOut = inspections.find((inspection) => inspection.stage === "CHECK_OUT");
  const photoOf = (inspection: Inspection | undefined, slot: string) =>
    inspection?.photos.find((photo) => photo.slot === slot);
  const slots = SLOTS.filter((slot) => photoOf(checkIn, slot) || photoOf(checkOut, slot));
  const damagePhotos = (inspection: Inspection | undefined) =>
    inspection?.photos.filter((photo) => photo.slot === "DAMAGE") ?? [];
  const damageNotes = (inspection: Inspection | undefined) =>
    inspection?.newDamages.map((damage) => damage.description).filter(Boolean) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inspections</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-[6rem_minmax(0,14rem)_minmax(0,14rem)] gap-3">
          <span />
          <Summary title="Check-in" inspection={checkIn} />
          <Summary title="Check-out" inspection={checkOut} />
          {slots.map((slot) => (
            <div key={slot} className="contents">
              <span className="self-center text-caption text-muted-foreground">{SLOT_LABEL[slot] ?? slot}</span>
              <Photo photo={photoOf(checkIn, slot)} />
              <Photo photo={photoOf(checkOut, slot)} />
            </div>
          ))}
          {(damagePhotos(checkIn).length > 0 || damagePhotos(checkOut).length > 0) && (
            <>
              <span className="pt-1 text-caption text-muted-foreground">New damage</span>
              {[checkIn, checkOut].map((inspection, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    {damagePhotos(inspection).map((photo, photoIndex) => (
                      <Photo key={photoIndex} photo={photo} />
                    ))}
                  </div>
                  {damageNotes(inspection).map((note, noteIndex) => (
                    <p key={noteIndex} className="text-caption text-muted-foreground">
                      {note}
                    </p>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
        {checkOut?.parkingSpot && (
          <p className="text-body-sm text-muted-foreground">
            Left at {checkOut.parkingSpot.latitude.toFixed(5)}, {checkOut.parkingSpot.longitude.toFixed(5)}
            {checkOut.parkingSpot.note && `: ${checkOut.parkingSpot.note}`}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
