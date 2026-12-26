import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import type { z } from "zod";
import { FormPage, RecordLoader, SubmitButton } from "@/components/form-page";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { departmentSchema } from "@/lib/schema";
import type { Department } from "@/types/index.types";

type Values = z.infer<typeof departmentSchema>;

const DepartmentForm = ({ record }: { record?: Department }) => {
  const form = useForm<Department, HttpError, Values>({
    resolver: zodResolver(departmentSchema),
    refineCoreProps: {
      resource: "departments",
      action: record ? "edit" : "create",
      id: record?.id,
      queryOptions: { enabled: false },
    },
    defaultValues: {
      name: record?.name ?? "",
      code: record?.code ?? "",
      description: record?.description ?? "",
    },
  });

  return (
    <FormPage
      title={record ? "Edit department" : "Create a department"}
      description="Departments group the subjects you teach."
    >
      <Form {...form}>
        <form
          className="space-y-5"
          onSubmit={form.handleSubmit((values) =>
            // Refine shows the error message itself.
            form.refineCore.onFinish(values).catch(() => {})
          )}
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Computer Science" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Code</FormLabel>
                <FormControl>
                  <Input placeholder="CS" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (optional)</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <SubmitButton
            isSubmitting={form.formState.isSubmitting}
            label={record ? "Save changes" : "Create department"}
          />
        </form>
      </Form>
    </FormPage>
  );
};

export const DepartmentCreate = () => <DepartmentForm />;

export const DepartmentEdit = () => (
  <RecordLoader<Department>>
    {(record) => <DepartmentForm key={record.id} record={record} />}
  </RecordLoader>
);
