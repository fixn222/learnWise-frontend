import type { AccessControlProvider } from "@refinedev/core";
import { getCurrentUser } from "@/lib/auth-client";
import { UserRole } from "@/types/index.types";

const READ_ACTIONS = ["list", "show"];
const ADMIN_RESOURCES = ["departments", "users"];
// Teachers have their own question bank.
const STAFF_RESOURCES = ["questions"];

/** Decides what the interface shows. The API enforces the same rules itself. */
export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource, action }) => {
    const role = (await getCurrentUser())?.role;
    if (role === UserRole.ADMIN) return { can: true };

    if (STAFF_RESOURCES.includes(resource ?? "")) {
      return { can: role === UserRole.TEACHER };
    }
    // Certificates are for learners, and for admins above.
    if (resource === "certificates") {
      return { can: role === UserRole.STUDENT && READ_ACTIONS.includes(action) };
    }
    if (READ_ACTIONS.includes(action)) {
      return { can: !ADMIN_RESOURCES.includes(resource ?? "") };
    }
    // The API only gives teachers their own classes. They archive instead of deleting.
    if (role === UserRole.TEACHER && resource === "classes") {
      return { can: action === "create" || action === "edit" };
    }
    return { can: false, reason: "You don't have permission to do that." };
  },
  options: { buttons: { hideIfUnauthorized: true } },
};
