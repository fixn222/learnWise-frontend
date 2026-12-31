import { zodResolver } from "@hookform/resolvers/zod";
import { useList, type HttpError } from "@refinedev/core";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { subjectSchema } from "@/lib/schema";
import type { Department, Subject } from "@/types/index.types";

type Values = z.infer<typeof subjectSchema>;

const SubjectForm = ({ record }: { record?: Subject }) => {
  const { result: departments } = useList<Department>({
    resource: "departments",
    pagination: { pageSize: 100 },
  });

  const form = useForm<Subject, HttpError, Values>({
    resolver: zodResolver(subjectSchema),
    refineCoreProps: {
      resource: "subjects",
      action: record ? "edit" : "create",
      id: record?.id,
      queryOptions: { enabled: false },
    },
    defaultValues: {
      name: record?.name ?? "",
      code: record?.code ?? "",
      description: record?.description ?? "",
      departmentId: record?.departmentId,
    },
  });

  return (
    <FormPage
      title={record ? "Edit subject" : "Create a subject"}
      description="Every course belongs to a subject."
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
            name="departmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <Select
                  value={field.value?.toString() ?? ""}
                  onValueChange={(value) =>
                    value && field.onChange(Number(value))
                  }
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a department" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(departments?.data ?? []).map((department) => (
                      <SelectItem
                        key={department.id}
                        value={department.id.toString()}
                      >
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Data Structures" {...field} />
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
                  <Input placeholder="CS201" {...field} />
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
            label={record ? "Save changes" : "Create subject"}
          />
        </form>
      </Form>
    </FormPage>
  );
};

export const SubjectCreate = () => <SubjectForm />;

export const SubjectEdit = () => (
  <RecordLoader<Subject>>
    {(record) => <SubjectForm key={record.id} record={record} />}
  </RecordLoader>
);
