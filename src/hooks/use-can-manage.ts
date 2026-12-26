import { useCan } from "@refinedev/core";

/** Whether the current user may edit records of this resource. */
export const useCanManage = (resource: string) =>
  useCan({ resource, action: "edit" }).data?.can ?? false;
