/** An image the browser uploaded through the Media module, once Media has checked and resized it. */
export type UploadedImage = {
  id: string;
  /** READY: variants exist; REJECTED: not an image, or unreadable. */
  status: "READY" | "REJECTED";
  rejectionReason: string | null;
  /** Local preview (object URL) of the file the person picked, until the listing or account has the real URLs. */
  previewUrl: string;
};
