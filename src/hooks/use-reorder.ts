import { useUpdate } from "@refinedev/core";
import { useRefresh } from "@/hooks/use-refresh";

const moved = <T,>(items: T[], from: number, to: number) => {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** Saves a new order for modules, lessons or questions. */
export const useReorder = () => {
  const refresh = useRefresh();
  const { mutate, mutation } = useUpdate();

  return {
    isPending: mutation.isPending,
    reorder: (resource: string, items: { id: number }[], from: number, to: number) =>
      mutate(
        {
          resource,
          id: "order",
          values: { ids: moved(items, from, to).map((item) => item.id) },
          meta: { method: "put" },
          successNotification: false,
        },
        // Also after an error: it usually means the list on screen is out of date.
        { onSettled: refresh }
      ),
  };
};
