/** Backend `ImageResponse` (Media module). */
export type ImageResponse = {
  id: string;
  status: "AWAITING_UPLOAD" | "UPLOADED" | "READY" | "REJECTED";
  access: "PUBLIC" | "PRIVATE";
  width: number | null;
  height: number | null;
  variants: { name: "thumbnail" | "small" | "medium" | "large"; url: string; width: number; height: number }[];
  rejectionReason: string | null;
};

/** Backend `UploadTicketResponse`: where the browser uploads one file. */
export type UploadTicket = {
  imageId: string;
  uploadUrl: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresAt: string;
};
