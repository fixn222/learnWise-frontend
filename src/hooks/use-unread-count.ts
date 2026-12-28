import { useOne } from "@refinedev/core";

const CHECK_EVERY_MS = 60_000;

/** How many notifications are unread, checked again every minute. */
export const useUnreadCount = () => {
  const { result } = useOne<{ id: string; count: number }>({
    resource: "notifications",
    id: "unread",
    errorNotification: false,
    queryOptions: { refetchInterval: CHECK_EVERY_MS },
  });
  return result?.count ?? 0;
};
