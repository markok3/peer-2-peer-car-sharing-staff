"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type {
  BookingStatus,
  Inspection,
  StaffMileageCharge,
  StaffTrip,
  Trip,
  TripDeposit,
  TripPayment,
  TripSearchPage,
} from "../models/Trip";
import type { CancelTripInput, DecideMileageInput, GoodwillInput } from "../schemas/tripSchemas";

// Booking's, Payments' and Inspections' staff endpoints (STAFF): `/v1/admin/bookings/**`, `/v1/admin/trip-payments`,
// `/v1/admin/trip-inspections/{bookingId}`. A case id, when the action is taken for a case, goes to the audit log.

export type TripFilter = { bookingId?: string; renterId?: string; hostId?: string; listingId?: string };

type StaffBookingResponse = { booking: Trip; answeredAt: string | null };
type Agent = { id: string; displayName: string };

export async function searchTrips(
  filter: TripFilter,
  status: BookingStatus | null,
  page: number,
): Promise<ApiResult<TripSearchPage>> {
  const params = new URLSearchParams({ page: String(page), size: "20" });
  for (const [key, value] of Object.entries(filter)) {
    if (value) params.set(key, value);
  }
  if (status) params.set("status", status);
  return callApi<TripSearchPage>(`/v1/admin/bookings?${params}`);
}

/** The payment with the names of staff who gave goodwill refunds. */
const withNames = (payment: TripPayment | undefined, agents: Agent[]): TripPayment | null =>
  payment
    ? {
        ...payment,
        refunds: payment.refunds.map((refund) => ({
          ...refund,
          requestedByName: agents.find((agent) => agent.id === refund.requestedBy)?.displayName ?? null,
        })),
      }
    : null;

/** The trip, its payment and both inspections, in one round trip. */
export async function getTrip(bookingId: string): Promise<ApiResult<StaffTrip>> {
  const id = encodeURIComponent(bookingId);
  const [booking, payments, deposit, mileage, inspections, agents] = await Promise.all([
    callApi<StaffBookingResponse>(`/v1/admin/bookings/${id}`),
    callApi<TripPayment[]>(`/v1/admin/trip-payments?bookingId=${id}`),
    callApi<TripDeposit | null>(`/v1/admin/trip-deposits/${id}`),
    callApi<StaffMileageCharge>(`/v1/admin/mileage-charges/${id}`),
    callApi<Inspection[]>(`/v1/admin/trip-inspections/${id}`),
    callApi<Agent[]>("/v1/admin/support/agents"),
  ]);
  if (!booking.ok) {
    return booking;
  }
  return {
    ok: true,
    data: {
      trip: booking.data.booking,
      answeredAt: booking.data.answeredAt,
      payment: payments.ok ? withNames(payments.data[0], agents.ok ? agents.data : []) : null,
      deposit: deposit.ok ? (deposit.data ?? null) : null,
      mileage: mileage.ok ? (mileage.data ?? null) : null,
      inspections: inspections.ok ? inspections.data : [],
    },
  };
}

export async function cancelTrip(bookingId: string, input: CancelTripInput, caseId: string | null) {
  return callApi<StaffBookingResponse>(`/v1/admin/bookings/${encodeURIComponent(bookingId)}/cancellation`, {
    method: "POST",
    body: { reason: input.reason, message: input.message.trim() || null },
    caseId: caseId ?? undefined,
  });
}

/** Extra mileage v1: decides the renter's dispute; anything paid above `owedAmount` goes back to their card. */
export async function decideMileageDispute(bookingId: string, input: DecideMileageInput, caseId: string | null) {
  return callApi<StaffMileageCharge>(`/v1/admin/mileage-charges/${encodeURIComponent(bookingId)}/decision`, {
    method: "POST",
    body: { owedAmount: Number(input.owedAmount), note: input.note.trim(), caseId },
    caseId: caseId ?? undefined,
  });
}

export async function refundGoodwill(paymentId: string, input: GoodwillInput, caseId: string | null) {
  return callApi<TripPayment>(`/v1/admin/trip-payments/${encodeURIComponent(paymentId)}/goodwill-refunds`, {
    method: "POST",
    body: { amount: Number(input.amount), note: input.note.trim(), caseId },
    caseId: caseId ?? undefined,
  });
}
