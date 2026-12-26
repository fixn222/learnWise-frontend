import type { AccessControlProvider } from "@refinedev/core";
import { getCurrentUser } from "@/lib/auth-client";
import { UserRole } from "@/types/index.types";

const READ_ACTIONS = ["list", "show"];

/** Decides what the interface shows. The API enforces the same rules itself. */
export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource, action }) => {
    if (READ_ACTIONS.includes(action)) return { can: true };

    const role = (await getCurrentUser())?.role;
    if (role === UserRole.ADMIN) return { can: true };
    if (role === UserRole.TEACHER && resource === "classes") {
      return { can: action === "create" };
    }
    return { can: false, reason: "You don't have permission to do that." };
  },
  options: { buttons: { hideIfUnauthorized: true } },
};
