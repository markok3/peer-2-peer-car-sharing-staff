import type { RootState } from "@/store/store";

export const selectCarSearch = (state: RootState) => state.cars.search;

export const selectCar = (state: RootState, listingId: string) => state.cars.cars[listingId];

export const selectHostCars = (state: RootState, hostId: string) => state.cars.ofHost[hostId];
