import { BACKEND_BASE_URL } from "@/constants";

/** Sends one file to the API. Throws an error with a message fit to show. */
export const uploadFile = async <T>(
  path: string,
  file: File,
  maxBytes: number
): Promise<T> => {
  if (file.size > maxBytes) {
    throw new Error(`Files can be up to ${maxBytes / 1024 / 1024} MB.`);
  }

  const response = await fetch(`${BACKEND_BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/octet-stream",
      "X-File-Name": encodeURIComponent(file.name),
    },
    body: file,
  }).catch(() => {
    throw new Error("Could not reach the server. Please try again.");
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message ?? "Upload failed.");
  return payload.data;
};
