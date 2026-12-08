// Public API of the claims feature (backend module `claims`, staff endpoints): the queue of damage claims hosts filed
// after trips, a claim with its photos and history, deciding it, and the claims about a car, a trip or an account
// (support v6, slice 3).
export { ClaimDetail } from "./components/ClaimDetail";
export { ClaimList } from "./components/ClaimList";
export { ClaimsView } from "./components/ClaimsView";
export { claimsReducer } from "./store/claimsSlice";
