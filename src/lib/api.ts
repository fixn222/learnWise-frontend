import { BACKEND_BASE_URL } from "@/constants";

export class ApiError extends Error {
  constructor(
    message: string,
    /** Missing when the server couldn't be reached. */
    public status?: number
  ) {
    super(message);
  }
}

/** Sends JSON to the API, for the few places that can't use Refine's hooks. */
export const sendJson = async (method: string, path: string, body: unknown) => {
  const response = await fetch(`${BACKEND_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new ApiError("Could not reach the server. Please try again.");
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(payload?.message ?? "Request failed", response.status);
  }
};
