/** The console's queues (backend `CaseQueue`). */
export type CaseQueue = "MINE" | "UNASSIGNED" | "OPEN" | "WAITING" | "SOLVED" | "CLOSED" | "INTERNAL";

export const QUEUES: { value: CaseQueue; label: string; description: string }[] = [
  { value: "MINE", label: "Mine", description: "Active cases assigned to you, most urgent first" },
  { value: "UNASSIGNED", label: "Unassigned", description: "Active cases nobody has picked up" },
  { value: "OPEN", label: "All open", description: "New and open cases, most urgent first" },
  { value: "WAITING", label: "Waiting", description: "Pending (the requester) and on hold (someone else)" },
  { value: "INTERNAL", label: "Internal", description: "Opened by the system (damage claims, failed refunds, disputes, payouts)" },
  { value: "SOLVED", label: "Solved", description: "Solved in the last days; the requester can still reopen them" },
  { value: "CLOSED", label: "Closed", description: "Final" },
];

export const isQueue = (value: unknown): value is CaseQueue => QUEUES.some((queue) => queue.value === value);
