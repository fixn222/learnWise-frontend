import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDelete, useNotification, type HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { ArrowLeft, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useFieldArray } from "react-hook-form";
import { Link, useParams } from "react-router";
import type { z } from "zod";
import { ConfirmButton } from "@/components/confirm-button";
import { RecordLoader, SubmitButton } from "@/components/form-page";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  formatFileSize,
  LESSON_FILE_TYPES,
  lessonFileUrl,
  uploadLessonFile,
} from "@/lib/lesson-files";
import { lessonSchema } from "@/lib/schema";
import type { LessonDetails } from "@/types/index.types";

type Values = z.infer<typeof lessonSchema>;

/** Files save as soon as they're added or removed, separately from the form. */
const LessonFiles = ({ lesson }: { lesson: LessonDetails }) => {
  const input = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { open } = useNotification();
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();

  const handleFiles = async (files: File[]) => {
    setIsUploading(true);
    for (const file of files) {
      try {
        await uploadLessonFile(lesson.id, file);
      } catch (error) {
        open?.({
          type: "error",
          message: `${file.name} wasn't uploaded`,
          description: (error as Error).message,
        });
      }
    }
    setIsUploading(false);
    refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Files</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          PDF, images, Word, PowerPoint, Excel, text or zip, up to 10 MB each.
          Files are saved straight away.
        </p>
        {lesson.files.length > 0 && (
          <ul className="divide-y">
            {lesson.files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <a
                  href={lessonFileUrl(file.id)}
                  target="_blank"
                  rel="noopener"
                  className="min-w-0 truncate underline-offset-4 hover:underline"
                >
                  {file.name}{" "}
                  <span className="text-sm text-muted-foreground">
                    {formatFileSize(file.size)}
                  </span>
                </a>
                <ConfirmButton
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${file.name}`}
                  title={`Remove ${file.name}?`}
                  description="Students won't be able to open it any more."
                  confirmLabel="Remove file"
                  onConfirm={() =>
                    remove(
                      {
                        resource: "files",
                        id: file.id,
                        successNotification: false,
                      },
                      { onSuccess: refresh }
                    )
                  }
                >
                  <Trash2 />
                </ConfirmButton>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={LESSON_FILE_TYPES}
          aria-label="Choose files"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            // Lets the same file be chosen again after an error.
            e.target.value = "";
            if (files.length > 0) handleFiles(files);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => input.current?.click()}
        >
          {isUploading ? <Loader2 className="animate-spin" /> : <Upload />}
          {isUploading ? "Uploading..." : "Add files"}
        </Button>
      </CardContent>
    </Card>
  );
};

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
        <Link
          to={`/classes/show/${lesson.class.id}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {lesson.class.name}
        </Link>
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

      <LessonFiles lesson={lesson} />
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
