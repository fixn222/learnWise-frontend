import { useCallback } from "react";
import { useInvalidate } from "@refinedev/core";

/** Reloads what's on screen after a change that affects several places, such as progress. */
export const useRefresh = () => {
  const invalidate = useInvalidate();
  return useCallback(() => invalidate({ invalidates: ["all"] }), [invalidate]);
};
