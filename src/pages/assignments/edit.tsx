import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Link, useParams } from "react-router";
import type { z } from "zod";
import { FileManager } from "@/components/files";
import { RecordLoader, SubmitButton } from "@/components/form-page";
import { RichTextEditor } from "@/components/rich-text-editor";
import { ClassLink, SectionCard } from "@/components/section-card";
import { DeleteWork, StatusField } from "@/components/work-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRefresh } from "@/hooks/use-refresh";
import { fromDateInput, toDateInput } from "@/lib/dates";
import { assignmentSchema } from "@/lib/schema";
import type { AssignmentDetails } from "@/types/index.types";

type Values = z.infer<typeof assignmentSchema>;

const AssignmentForm = ({ assignment }: { assignment: AssignmentDetails }) => {
  const refresh = useRefresh();
  const form = useForm<AssignmentDetails, HttpError, Values>({
    resolver: zodResolver(assignmentSchema),
    refineCoreProps: {
      resource: "assignments",
      action: "edit",
      id: assignment.id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        refresh();
      },
      successNotification: { type: "success", message: "Assignment saved" },
    },
    defaultValues: {
      title: assignment.title,
      instructions: assignment.instructions,
      points: String(assignment.points),
      dueAt: toDateInput(assignment.dueAt),
      status: assignment.status,
    },
  });

  const onSubmit = (values: Values) => {
    // The form keeps what was typed; the API wants a number and a full date.
    const body = {
      ...values,
      points: Number(values.points),
      dueAt: fromDateInput(values.dueAt),
    } as unknown as Values;
    // Refine shows the error message itself.
    return form.refineCore.onFinish(body).catch(() => {});
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ClassLink {...assignment.class} tab="work" />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/assignments/${assignment.id}`}>View assignment</Link>
          </Button>
          <DeleteWork
            resource="assignments"
            id={assignment.id}
            title={assignment.title}
            classId={assignment.class.id}
          />
        </div>
      </div>
      <h1 className="page-title">Edit assignment</h1>

      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="instructions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Instructions</FormLabel>
                <RichTextEditor
                  label="Instructions"
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="points"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Points</FormLabel>
                  <FormControl>
                    <Input inputMode="numeric" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dueAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due (optional)</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormDescription>
                    Late work is accepted, and marked as late.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <StatusField value={field.value} onChange={field.onChange} />
            )}
          />
          <SubmitButton
            isSubmitting={form.formState.isSubmitting}
            label="Save assignment"
          />
        </form>
      </Form>

      <SectionCard title="Files for students">
        <FileManager
          files={assignment.files}
          resource="assignment-files"
          uploadPath={`assignments/${assignment.id}/files`}
        />
      </SectionCard>
    </div>
  );
};

const AssignmentEdit = () => {
  const { id } = useParams();
  return (
    <RecordLoader<AssignmentDetails> resource="assignments" id={id}>
      {(assignment) => <AssignmentForm key={assignment.id} assignment={assignment} />}
    </RecordLoader>
  );
};

export default AssignmentEdit;
