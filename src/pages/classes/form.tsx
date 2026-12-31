import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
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
import { useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { classSchema } from "@/lib/schema";
import UploadWidget from "@/components/upload-widget";
import { COURSE_LEVEL_OPTIONS, DAYS_OF_WEEK } from "@/constants";
import type { Identity } from "@/lib/auth-client";
import {
  UserRole,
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
      schedules: record?.schedules ?? [],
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

  const {
    fields: schedules,
    append: addSchedule,
    remove: removeSchedule,
  } = useFieldArray({ control, name: "schedules" });

  // Admins can choose someone else to run the course.
  const { data: identity } = useGetIdentity<Identity>();
  const isAdmin = identity?.role === UserRole.ADMIN;
  // Refine shows the error message itself.
  const onSubmit = (values: Values) => onFinish(values).catch(() => {});

  // Fetch subjects list
  const { query: subjectsQuery } = useList<Subject>({
    resource: "subjects",
    pagination: {
      pageSize: 100,
    },
  });

  // Fetch teachers list
  const { query: teachersQuery } = useList<User>({
    resource: "users",
    filters: [
      {
        field: "role",
        operator: "eq",
        value: "teacher",
      },
    ],
    pagination: {
      pageSize: 100,
    },
    queryOptions: { enabled: isAdmin },
  });

  // The person who runs it now may be an admin, who isn't in the list of teachers.
  const teachers = [
    ...new Map(
      [identity, record?.teacher, ...(teachersQuery.data?.data ?? [])].flatMap(
        (person) => (person ? [[person.id, person.name] as const] : [])
      )
    ),
  ];
  const teachersLoading = teachersQuery.isLoading;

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

            {isAdmin && (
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
                      disabled={teachersLoading}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select an instructor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {teachers.map(([id, name]) => (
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

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <FormLabel>Weekly schedule</FormLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  addSchedule({
                    day: "Monday",
                    startTime: "09:00",
                    endTime: "10:00",
                  })
                }
              >
                <Plus className="size-4" /> Add time
              </Button>
            </div>

            {schedules.map((schedule, index) => (
              <div
                key={schedule.id}
                className="grid grid-cols-[1fr_1fr_auto] items-start gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]"
              >
                <FormField
                  control={control}
                  name={`schedules.${index}.day`}
                  render={({ field }) => (
                    <FormItem className="col-span-3 sm:col-span-1">
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger
                            className="w-full"
                            aria-label="Day"
                          >
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {DAYS_OF_WEEK.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`schedules.${index}.startTime`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="time"
                          aria-label="Start time"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`schedules.${index}.endTime`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="time"
                          aria-label="End time"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove time"
                  onClick={() => removeSchedule(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>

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
