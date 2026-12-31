import { useInvalidate } from "@refinedev/core";
import { sendJson } from "@/lib/api";

/** Marks notifications as read: the given ones, or all of them. */
export const useMarkRead = () => {
  const invalidate = useInvalidate();
  return async (ids?: number[]) => {
    // If this fails they simply stay unread.
    await sendJson("POST", "notifications/read", { ids }).catch(() => {});
    await invalidate({ resource: "notifications", invalidates: ["resourceAll"] });
  };
};
