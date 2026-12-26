import { zodResolver } from "@hookform/resolvers/zod";
import { useGetIdentity, type HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import type { z } from "zod";
import { FormPage, RecordLoader, SubmitButton } from "@/components/form-page";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_OPTIONS } from "@/constants";
import type { Identity } from "@/lib/auth-client";
import { userSchema } from "@/lib/schema";
import { UserRole, type User } from "@/types/index.types";

type Values = z.infer<typeof userSchema>;

const UserForm = ({ record }: { record?: User }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isSelf = Boolean(record) && identity?.id === record?.id;

  const form = useForm<User, HttpError, Values>({
    resolver: zodResolver(userSchema),
    refineCoreProps: {
      resource: "users",
      action: record ? "edit" : "create",
      id: record?.id,
      queryOptions: { enabled: false },
      successNotification: record
        ? undefined
        : (_data, values) => ({
            type: "success",
            message: "Invitation sent",
            description: `${(values as Values).email} will get a link to choose a password.`,
          }),
    },
    defaultValues: {
      name: record?.name ?? "",
      email: record?.email ?? "",
      role: record?.role ?? UserRole.STUDENT,
    },
  });

  return (
    <FormPage
      title={record ? "Edit user" : "Invite a user"}
      description={
        record
          ? record.email
          : "They'll get an email with a link to choose a password."
      }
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
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {!record && (
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isSelf}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ROLE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isSelf && (
                  <FormDescription>
                    You can't change your own role.
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <SubmitButton
            isSubmitting={form.formState.isSubmitting}
            label={record ? "Save changes" : "Send invitation"}
          />
        </form>
      </Form>
    </FormPage>
  );
};

export const UserCreate = () => <UserForm />;

export const UserEdit = () => (
  <RecordLoader<User>>
    {(record) => <UserForm key={record.id} record={record} />}
  </RecordLoader>
);
