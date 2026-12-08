"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ImageResponse, UploadTicket } from "../models/ImageResponse";

/**
 * Media module (`/v1/media/images`). Upload flow: ask for one ticket per file, PUT each file straight to storage
 * with its presigned URL (from the browser), then complete each upload; Media processes the image asynchronously.
 */
export async function requestImageUploads(
  access: "PUBLIC" | "PRIVATE",
  files: { contentType: string; sizeBytes: number }[],
) {
  return callApi<UploadTicket[]>("/v1/media/images", { method: "POST", body: { access, files } });
}

export async function completeImageUpload(imageId: string) {
  return callApi<ImageResponse>(`/v1/media/images/${imageId}/completion`, { method: "POST" });
}

export async function getImages(ids: string[]) {
  return callApi<ImageResponse[]>(`/v1/media/images?ids=${ids.map(encodeURIComponent).join(",")}`);
}
