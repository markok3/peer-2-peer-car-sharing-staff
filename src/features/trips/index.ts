// Public API of the trips feature (backend modules `booking`, `payments` and `inspections`, staff endpoints): find a
// trip, see its payment and both inspections, cancel it or give a goodwill refund (support v6).
export { TripDetail } from "./components/TripDetail";
export { TripList } from "./components/TripList";
export { TripsView } from "./components/TripsView";
export { tripsReducer } from "./store/tripsSlice";
