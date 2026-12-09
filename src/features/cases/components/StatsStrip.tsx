import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SupportStats } from "../models/StaffCase";

type Tile = { label: string; value: string; note?: string; tone?: "danger" | "warning" };

/** The numbers at the top of the queues: what is open by priority, overdue, unassigned, and CSAT of 30 days. */
export function StatsStrip({ stats }: { stats: SupportStats | null }) {
  if (!stats) {
    return null;
  }
  const tiles: Tile[] = [
    { label: "Urgent", value: String(stats.activeUrgent), tone: stats.activeUrgent > 0 ? "danger" : undefined },
    { label: "High", value: String(stats.activeHigh), tone: stats.activeHigh > 0 ? "warning" : undefined },
    { label: "Normal and low", value: String(stats.activeNormal + stats.activeLow) },
    { label: "Overdue", value: String(stats.breached), tone: stats.breached > 0 ? "danger" : undefined },
    { label: "Unassigned", value: String(stats.unassigned) },
    { label: "Mine", value: String(stats.mine) },
    {
      label: "Satisfaction",
      value: stats.satisfactionAverage === null ? "None yet" : `${stats.satisfactionAverage.toFixed(1)} / 5`,
      note: `${stats.satisfactionCount} ${stats.satisfactionCount === 1 ? "rating" : "ratings"} in 30 days`,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
      {tiles.map((tile) => (
        <Card key={tile.label} className="py-4">
          <CardContent className="flex flex-col gap-1 px-4">
            <span className="truncate text-caption text-muted-foreground">{tile.label}</span>
            <span
              className={cn(
                "text-h3 tabular-nums",
                tile.tone === "danger" && "text-destructive",
                tile.tone === "warning" && "text-warning-soft-foreground",
              )}
            >
              {tile.value}
            </span>
            {tile.note && <span className="text-caption text-muted-foreground">{tile.note}</span>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
