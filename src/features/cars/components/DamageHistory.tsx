import { Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatDay, type CarDamage } from "../models/Car";

/** Every damage renters reported on the car, repaired ones too, newest first. */
export function DamageHistory({ damage }: { damage: CarDamage[] }) {
  if (damage.length === 0) {
    return (
      <Empty className="gap-3 border md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Wrench />
          </EmptyMedia>
          <EmptyTitle>No damage reported</EmptyTitle>
          <EmptyDescription>Renters report damage in their check-in and check-out inspections.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ul className="flex flex-col divide-y rounded-xl border">
      {damage.map((item) => (
        <li key={item.id} className="flex flex-col gap-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={item.status === "REPAIRED" ? "success-soft" : "warning-soft"}>
              {item.status === "REPAIRED" ? "Repaired" : "Still there"}
            </Badge>
            <span className="text-body-sm text-muted-foreground">
              Reported at {item.reportedAtStage === "CHECK_OUT" ? "check-out" : "check-in"} on {formatDay(item.reportedAt)}
              {item.timesSeenAgain > 0 && `, seen again ${item.timesSeenAgain} times`}
              {item.repairedAt && `, repaired on ${formatDay(item.repairedAt)}`}
            </span>
          </div>
          {item.description && <p className="text-body-sm">{item.description}</p>}
          {item.repairNote && <p className="text-body-sm text-muted-foreground">Repair note: {item.repairNote}</p>}
          {item.photos.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.photos.map((photo) =>
                photo.thumbnailUrl ? (
                  <a key={photo.imageId} href={photo.largeUrl ?? photo.thumbnailUrl} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized */}
                    <img src={photo.thumbnailUrl} alt="Damage photo" className="size-20 rounded-md object-cover" />
                  </a>
                ) : null,
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
