import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray } from "react-hook-form";
import { Link, useParams } from "react-router";
import type { z } from "zod";
import { FileManager } from "@/components/files";
import { RecordLoader, SubmitButton } from "@/components/form-page";
import { RichTextEditor } from "@/components/rich-text-editor";
import { ClassLink, SectionCard } from "@/components/section-card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRefresh } from "@/hooks/use-refresh";
import { lessonSchema } from "@/lib/schema";
import type { LessonDetails } from "@/types/index.types";

type Values = z.infer<typeof lessonSchema>;

const LessonForm = ({ lesson }: { lesson: LessonDetails }) => {
  const refresh = useRefresh();
  const form = useForm<LessonDetails, HttpError, Values>({
    resolver: zodResolver(lessonSchema),
    refineCoreProps: {
      resource: "lessons",
      action: "edit",
      id: lesson.id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        refresh();
      },
      successNotification: { type: "success", message: "Lesson saved" },
    },
    defaultValues: {
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl ?? "",
      links: lesson.links,
      status: lesson.status,
    },
  });
  const links = useFieldArray({ control: form.control, name: "links" });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ClassLink {...lesson.class} />
        <Button variant="outline" size="sm" asChild>
          <Link to={`/lessons/${lesson.id}`}>View lesson</Link>
        </Button>
      </div>
      <h1 className="page-title">Edit lesson</h1>

      <Form {...form}>
        <form
          className="space-y-6"
          onSubmit={form.handleSubmit((values) =>
            // Refine shows the error message itself.
            form.refineCore.onFinish(values).catch(() => {})
          )}
        >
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
            name="videoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Video (optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://www.youtube.com/watch?v=..."
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Paste a YouTube or Vimeo link. Unlisted videos work too.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Text</FormLabel>
                <RichTextEditor
                  label="Lesson text"
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <FormLabel>Links</FormLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => links.append({ title: "", url: "" })}
              >
                <Plus /> Add link
              </Button>
            </div>
            {links.fields.map((link, index) => (
              <div
                key={link.id}
                className="grid grid-cols-[1fr_auto] items-start gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <FormField
                  control={form.control}
                  name={`links.${index}.title`}
                  render={({ field }) => (
                    <FormItem className="col-span-2 sm:col-span-1">
                      <FormControl>
                        <Input
                          placeholder="Title"
                          aria-label="Link title"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`links.${index}.url`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="https://example.com"
                          aria-label="Link URL"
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
                  aria-label="Remove link"
                  onClick={() => links.remove(index)}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visibility</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="draft">Draft: only you can see it</SelectItem>
                    <SelectItem value="published">
                      Published: students can see it
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <SubmitButton
            isSubmitting={form.formState.isSubmitting}
            label="Save lesson"
          />
        </form>
      </Form>

      <SectionCard title="Files">
        <FileManager
          files={lesson.files}
          resource="files"
          uploadPath={`lessons/${lesson.id}/files`}
        />
      </SectionCard>
    </div>
  );
};

const LessonEdit = () => {
  const { id } = useParams();
  return (
    <RecordLoader<LessonDetails> resource="lessons" id={id}>
      {(lesson) => <LessonForm key={lesson.id} lesson={lesson} />}
    </RecordLoader>
  );
};

export default LessonEdit;
