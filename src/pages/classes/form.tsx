import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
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

import { FormPage, RecordLoader, SubmitButton } from "@/components/form-page";

import { Textarea } from "@/components/ui/textarea";
import { useGetIdentity, useList, type HttpError } from "@refinedev/core";
import { useState } from "react";
import { classSchema } from "@/lib/schema";
import UploadWidget from "@/components/upload-widget";
import { COURSE_LEVEL_OPTIONS } from "@/constants";
import type { Identity } from "@/lib/auth-client";
import {
  type ClassDetails,
  type Subject,
  type User,
} from "@/types/index.types";
import z from "zod";

type Values = z.infer<typeof classSchema>;

const ClassForm = ({ record }: { record?: ClassDetails }) => {
  const form = useForm<ClassDetails, HttpError, Values>({
    resolver: zodResolver(classSchema),
    refineCoreProps: {
      resource: "classes",
      action: record ? "edit" : "create",
      id: record?.id,
      redirect: "show",
      queryOptions: { enabled: false },
    },
    defaultValues: {
      name: record?.name ?? "",
      description: record?.description ?? "",
      status: record?.status ?? "active",
      subjectId: record?.subjectId,
      teacherId: record?.teacherId,
      level: record?.level ?? "beginner",
      estimatedHours: record?.estimatedHours ?? null,
      bannerUrl: record?.bannerUrl,
    },
  });

  const {
    refineCore: { onFinish },
    handleSubmit,
    formState: { isSubmitting },
    control,
  } = form;
  const [isUploading, setIsUploading] = useState(false);

  const { data: identity } = useGetIdentity<Identity>();
  // Refine shows the error message itself.
  const onSubmit = (values: Values) => onFinish(values).catch(() => {});

  // Fetch subjects list
  const { query: subjectsQuery } = useList<Subject>({
    resource: "subjects",
    pagination: {
      pageSize: 100,
    },
  });

  // Any admin can run a course.
  const { query: adminsQuery } = useList<User>({
    resource: "users",
    filters: [
      {
        field: "role",
        operator: "eq",
        value: "admin",
      },
    ],
    pagination: {
      pageSize: 100,
    },
  });

  const instructors = [
    ...new Map(
      [identity, record?.teacher, ...(adminsQuery.data?.data ?? [])].flatMap(
        (person) => (person ? [[person.id, person.name] as const] : [])
      )
    ),
  ];

  const subjects = subjectsQuery.data?.data || [];
  const subjectsLoading = subjectsQuery.isLoading;

  return (
    <FormPage
      title={record ? "Edit course" : "Create a course"}
      description={
        record
          ? "Learners see your changes straight away."
          : "Add lessons next, then publish it so everyone can find it."
      }
    >
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={control}
            name="bannerUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Banner Image (optional)
                </FormLabel>
                <FormControl>
                  <UploadWidget
                    value={field.value}
                    onChange={field.onChange}
                    onUploadingChange={setIsUploading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Course name <span className="text-orange-600">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Introduction to Biology"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="subjectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Subject <span className="text-orange-600">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={(value) =>
                      value && field.onChange(Number(value))
                    }
                    value={field.value?.toString() ?? ""}
                    disabled={subjectsLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem
                          key={subject.id}
                          value={subject.id.toString()}
                        >
                          {subject.name} ({subject.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {identity && (
              <FormField
                control={control}
                name="teacherId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Instructor
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? identity.id}
                      disabled={adminsQuery.isLoading}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select an instructor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {instructors.map(([id, name]) => (
                          <SelectItem key={id} value={id}>
                            {id === identity.id ? `${name} (you)` : name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="estimatedHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hours to complete (optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      placeholder="10"
                      onChange={(e) =>
                        field.onChange(e.target.value ? Number(e.target.value) : null)
                      }
                      value={field.value ?? ""}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {COURSE_LEVEL_OPTIONS.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Status <span className="text-orange-600">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Description <span className="text-orange-600">*</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="What will people learn, and who is it for?"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Separator />

          <SubmitButton
            isSubmitting={isSubmitting}
            // Saving now would leave out the banner.
            disabled={isUploading}
            label={record ? "Save changes" : "Create course"}
          />
        </form>
      </Form>
    </FormPage>
  );
};

export const ClassCreate = () => <ClassForm />;

export const ClassEdit = () => (
  <RecordLoader<ClassDetails>>
    {(record) => <ClassForm key={record.id} record={record} />}
  </RecordLoader>
);
