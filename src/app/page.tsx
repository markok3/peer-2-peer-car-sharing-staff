import { QueueView, isQueue } from "@/features/cases";

/** The queues; `?queue=` picks one (mine by default). */
export default async function QueuesPage({ searchParams }: PageProps<"/">) {
  const { queue } = await searchParams;
  return <QueueView queue={isQueue(queue) ? queue : "MINE"} />;
}
