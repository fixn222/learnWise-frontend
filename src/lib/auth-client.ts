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

/** Returns the signed-in user, or null when signed out. Throws if the API can't be reached. */
export const getCurrentUser = async (): Promise<Identity | null> => {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message || "Could not reach the server");
  return (data?.user as Identity | undefined) ?? null;
};
