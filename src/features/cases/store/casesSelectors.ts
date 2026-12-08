import type { RootState } from "@/store/store";
import type { CaseQueue } from "../models/CaseQueue";
import { requesterKey } from "./casesSlice";

export const selectQueue = (state: RootState, queue: CaseQueue) => state.cases.queues[queue];

export const selectStats = (state: RootState) => state.cases.stats;

export const selectCase = (state: RootState, caseId: string) => state.cases.cases[caseId];

export const selectRequester = (state: RootState, kind: string, id: string) =>
  state.cases.requesters[requesterKey(kind, id)];

export const selectRelatedCases = (state: RootState, key: string) => state.cases.related[key];

export const selectAgents = (state: RootState) => state.cases.agents;
