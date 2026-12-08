"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { CarDamage, CarRemoval, CarSearchPage, ListingStatus, Money, StaffCar } from "../models/Car";
import type { RemoveCarInput, RestoreCarInput } from "../schemas/carSchemas";

// Listing's staff endpoints (backend `listing`, STAFF): `/v1/admin/listings/**`; Inspections' damage register
// (`/v1/admin/car-damages`). A case id, when the action is taken for a case, goes with it to the staff audit log.

const carPath = (listingId: string) => `/v1/admin/listings/${encodeURIComponent(listingId)}`;

type StaffListingResponse = {
  listing: {
    id: string;
    hostId: string;
    status: ListingStatus;
    car: { make: string | null; model: string | null; year: number | null; vin: string | null } | null;
    location: { latitude: number; longitude: number; address: string | null; city: string | null } | null;
    availability: { bookingMode: "INSTANT" | "REQUEST" | null } | null;
    dailyPrice: Money | null;
    specs: { plate: string | null } | null;
    description: string | null;
    photos: { thumbnailUrl: string | null; mediumUrl?: string | null }[] | null;
  };
  removal: Omit<CarRemoval, "removedByName"> | null;
};

const toCar = ({ listing, removal }: StaffListingResponse, agents: Map<string, string>): StaffCar => ({
  id: listing.id,
  hostId: listing.hostId,
  status: listing.status,
  carName:
    [listing.car?.make, listing.car?.model, listing.car?.year].filter(Boolean).join(" ") || "Car being set up",
  make: listing.car?.make ?? null,
  model: listing.car?.model ?? null,
  year: listing.car?.year ?? null,
  vin: listing.car?.vin ?? null,
  plate: listing.specs?.plate ?? null,
  address: listing.location?.address ?? null,
  city: listing.location?.city ?? null,
  latitude: listing.location?.latitude ?? null,
  longitude: listing.location?.longitude ?? null,
  dailyPrice: listing.dailyPrice ?? null,
  bookingMode: listing.availability?.bookingMode ?? null,
  photoUrls: (listing.photos ?? []).map((photo) => photo.mediumUrl ?? photo.thumbnailUrl).filter((url): url is string => Boolean(url)),
  description: listing.description ?? null,
  removal: removal ? { ...removal, removedByName: agents.get(removal.removedBy) ?? null } : null,
});

/** The car with the names of staff (Support's agents), so a removal says who decided it. */
async function withAgents(result: Promise<ApiResult<StaffListingResponse>>): Promise<ApiResult<StaffCar>> {
  const [car, agents] = await Promise.all([
    result,
    callApi<{ id: string; displayName: string }[]>("/v1/admin/support/agents"),
  ]);
  if (!car.ok) {
    return car;
  }
  const names = new Map((agents.ok ? agents.data : []).map((agent) => [agent.id, agent.displayName]));
  return { ok: true, data: toCar(car.data, names) };
}

export async function searchCars(
  q: string,
  status: ListingStatus | null,
  hostId: string | null,
  page: number,
): Promise<ApiResult<CarSearchPage>> {
  const params = new URLSearchParams({ page: String(page), size: "20" });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (hostId) params.set("hostId", hostId);
  return callApi<CarSearchPage>(`/v1/admin/listings?${params}`);
}

export async function getCar(listingId: string): Promise<ApiResult<StaffCar>> {
  return withAgents(callApi<StaffListingResponse>(carPath(listingId)));
}

export async function getCarDamage(listingId: string): Promise<ApiResult<CarDamage[]>> {
  return callApi<CarDamage[]>(`/v1/admin/car-damages?listingId=${encodeURIComponent(listingId)}`);
}

export async function removeCar(listingId: string, input: RemoveCarInput, caseId: string | null) {
  return withAgents(
    callApi<StaffListingResponse>(`${carPath(listingId)}/removal`, {
      method: "POST",
      body: { reason: input.reason, statement: input.statement.trim() },
      caseId: caseId ?? undefined,
    }),
  );
}

export async function restoreCar(listingId: string, input: RestoreCarInput, caseId: string | null) {
  return withAgents(
    callApi<StaffListingResponse>(`${carPath(listingId)}/restoration`, {
      method: "POST",
      body: { note: input.note.trim() || null },
      caseId: caseId ?? undefined,
    }),
  );
}
