import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Link, useParams } from "react-router";
import type { z } from "zod";
import { RecordLoader, SubmitButton } from "@/components/form-page";
import { RichTextEditor } from "@/components/rich-text-editor";
import { ClassLink } from "@/components/section-card";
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
import { Switch } from "@/components/ui/switch";
import { useRefresh } from "@/hooks/use-refresh";
import { fromDateInput, toDateInput } from "@/lib/dates";
import { quizSchema } from "@/lib/schema";
import type { QuizDetails } from "@/types/index.types";
import { QuizQuestions } from "./questions";

type Values = z.infer<typeof quizSchema>;

const numberOrNull = (value: string) => (value === "" ? null : Number(value));

const QuizForm = ({ quiz }: { quiz: QuizDetails }) => {
  const isInModule = quiz.moduleId !== null;
  const refresh = useRefresh();
  const form = useForm<QuizDetails, HttpError, Values>({
    resolver: zodResolver(quizSchema),
    refineCoreProps: {
      resource: "quizzes",
      action: "edit",
      id: quiz.id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        refresh();
      },
      successNotification: { type: "success", message: "Quiz saved" },
    },
    defaultValues: {
      title: quiz.title,
      instructions: quiz.instructions,
      timeLimitMinutes: quiz.timeLimitMinutes?.toString() ?? "",
      maxAttempts: quiz.maxAttempts?.toString() ?? "",
      closesAt: toDateInput(quiz.closesAt),
      passMark: String(quiz.passMark),
      retryWaitMinutes: String(quiz.retryWaitMinutes),
      shuffle: quiz.shuffle,
      status: quiz.status,
    },
  });

  const onSubmit = (values: Values) => {
    // The form keeps what was typed; the API wants numbers and a full date.
    const body = {
      ...values,
      timeLimitMinutes: numberOrNull(values.timeLimitMinutes),
      maxAttempts: numberOrNull(values.maxAttempts),
      closesAt: fromDateInput(values.closesAt),
      passMark: Number(values.passMark),
      retryWaitMinutes: Number(values.retryWaitMinutes),
    } as unknown as Values;
    // Refine shows the error message itself.
    return form.refineCore.onFinish(body).catch(() => {});
  };

  return (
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
        <div className="grid items-start gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="timeLimitMinutes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time limit in minutes</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" placeholder="No limit" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="passMark"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pass mark (%)</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="retryWaitMinutes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Wait between attempts</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" {...field} />
                </FormControl>
                <FormDescription>In minutes. 0 means no wait.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {!isInModule && (
            <>
              <FormField
                control={form.control}
                name="maxAttempts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Attempts allowed</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="No limit" {...field} />
                    </FormControl>
                    <FormDescription>The best one counts.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="closesAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Closes (optional)</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {isInModule
            ? "Learners have to pass this quiz to finish the course, so they can try as often as they need. They see which answers were wrong, and the correct ones once they pass."
            : "Students see the correct answers once the quiz closes. Without a closing time, they see them after their last attempt."}
        </p>
        <FormField
          control={form.control}
          name="shuffle"
          render={({ field }) => (
            <FormItem className="flex items-center gap-3">
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel>Give each student a random question order</FormLabel>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <StatusField value={field.value} onChange={field.onChange} />
          )}
        />
        <SubmitButton isSubmitting={form.formState.isSubmitting} label="Save quiz" />
      </form>
    </Form>
  );
};

const QuizEdit = () => {
  const { id } = useParams();
  return (
    <RecordLoader<QuizDetails> resource="quizzes" id={id}>
      {(quiz) => (
        <div key={quiz.id} className="mx-auto w-full max-w-3xl space-y-6 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ClassLink
              {...quiz.class}
              tab={quiz.moduleId === null ? "work" : undefined}
            />
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/quizzes/${quiz.id}`}>View quiz</Link>
              </Button>
              <DeleteWork
                resource="quizzes"
                id={quiz.id}
                title={quiz.title}
                classId={quiz.class.id}
              />
            </div>
          </div>
          <h1 className="page-title">Edit quiz</h1>
          <QuizQuestions quiz={quiz} />
          <h2 className="text-xl font-bold">Settings</h2>
          <QuizForm quiz={quiz} />
        </div>
      )}
    </RecordLoader>
  );
};

export default QuizEdit;
