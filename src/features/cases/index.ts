// Public API of the cases feature (backend module `support`, staff endpoints): queues with the numbers strip, a
// case with its thread, notes, replies and controls, opening a case for a renter or host, and the cases about a car
// or a trip (support v6).
export { AccountCases } from "./components/AccountCases";
export { CaseDetail, CaseDetailSkeleton } from "./components/CaseDetail";
export { OpenCaseDialog } from "./components/OpenCaseDialog";
export { QueueSkeleton, QueueView } from "./components/QueueView";
export { RelatedCases } from "./components/RelatedCases";
export type { OpenCasePreset } from "./hooks/useOpenCaseForm";
export { isQueue, type CaseQueue } from "./models/CaseQueue";
export type { CasesAbout } from "./models/CasesAbout";
export { casesReducer } from "./store/casesSlice";
