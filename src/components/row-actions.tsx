import type { BaseKey } from "@refinedev/core";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";

type RowActionsProps = { resource: string; id: BaseKey };

/** Edit and delete buttons for a table row, hidden from people who can't use them. */
export const RowActions = ({ resource, id }: RowActionsProps) => (
  <div className="flex gap-2">
    <EditButton
      resource={resource}
      recordItemId={id}
      variant="outline"
      size="sm"
    />
    <DeleteButton resource={resource} recordItemId={id} size="sm" />
  </div>
);
