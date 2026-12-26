import { createAuthClient } from "better-auth/react";
import { API_ORIGIN } from "@/constants";
import type { UserRole } from "@/types/index.types";

export const authClient = createAuthClient({ baseURL: API_ORIGIN });

export type Identity = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
};

const fetchCurrentUser = async (): Promise<Identity | null> => {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message || "Could not reach the server");
  return (data?.user as Identity | undefined) ?? null;
};

const CACHE_MS = 10_000;
let cached: { user: Promise<Identity | null>; expires: number } | null = null;

/** Call after anything that changes who is signed in. */
export const forgetCurrentUser = () => {
  cached = null;
};

/**
 * Returns the signed-in user, or null when signed out. Throws if the API can't be reached.
 * Every button checks permissions, so the answer is shared briefly instead of asking each time.
 */
export const getCurrentUser = (): Promise<Identity | null> => {
  if (!cached || cached.expires < Date.now()) {
    const user = fetchCurrentUser();
    cached = { user, expires: Date.now() + CACHE_MS };
    user.catch(forgetCurrentUser);
  }
  return cached.user;
};
