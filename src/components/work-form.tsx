import { useDelete } from "@refinedev/core";
import { useNavigate } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRefresh } from "@/hooks/use-refresh";

type StatusFieldProps = { value: string; onChange: (value: string) => void };

/** Draft or published. Use inside a FormField. */
export const StatusField = ({ value, onChange }: StatusFieldProps) => (
  <FormItem>
    <FormLabel>Visibility</FormLabel>
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        <SelectItem value="draft">Draft: only you can see it</SelectItem>
        <SelectItem value="published">Published: students can see it</SelectItem>
      </SelectContent>
    </Select>
    <FormMessage />
  </FormItem>
);

type DeleteWorkProps = {
  resource: "assignments" | "quizzes";
  id: number;
  title: string;
  classId: number;
};

export const DeleteWork = ({ resource, id, title, classId }: DeleteWorkProps) => {
  const navigate = useNavigate();
  const refresh = useRefresh();
  const { mutate, mutation } = useDelete();

  return (
    <ConfirmButton
      variant="destructive"
      size="sm"
      disabled={mutation.isPending}
      title={`Delete ${title}?`}
      description="This also removes everything students handed in for it, and their grades, for good. To keep them, change it back to a draft instead."
      confirmLabel="Delete for good"
      onConfirm={() =>
        mutate(
          {
            resource,
            id,
            successNotification: { type: "success", message: `${title} was deleted` },
          },
          {
            onSuccess: () => {
              navigate(`/classes/show/${classId}?tab=work`);
              refresh();
            },
          }
        )
      }
    >
      Delete
    </ConfirmButton>
  );
};
