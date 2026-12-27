import { useDelete, useGetIdentity, useOne, useUpdate } from "@refinedev/core";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Pencil,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { RecordLoader } from "@/components/form-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { formatFileSize, lessonFileUrl } from "@/lib/lesson-files";
import {
  UserRole,
  type ClassContent,
  type LessonDetails,
} from "@/types/index.types";

const CompletionButton = ({ lesson }: { lesson: LessonDetails }) => {
  const refresh = useRefresh();
  const { mutate: complete, mutation: completing } = useUpdate();
  const { mutate: undo, mutation: undoing } = useDelete();
  const isPending = completing.isPending || undoing.isPending;
  const target = {
    resource: `lessons/${lesson.id}`,
    id: "completion",
    successNotification: false as const,
  };

  if (lesson.completed) {
    return (
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="size-5 text-green-600" /> Completed
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() => undo(target, { onSuccess: refresh })}
        >
          Undo
        </Button>
      </div>
    );
  }

  return (
    <Button
      disabled={isPending}
      onClick={() =>
        complete(
          { ...target, values: {}, meta: { method: "put" } },
          { onSuccess: refresh }
        )
      }
    >
      <CheckCircle2 /> Mark as complete
    </Button>
  );
};

const LessonNavigation = ({ lesson }: { lesson: LessonDetails }) => {
  const { result: content } = useOne<ClassContent>({
    resource: `classes/${lesson.class.id}`,
    id: "content",
  });
  const lessons = content?.modules.flatMap((module) => module.lessons) ?? [];
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = index >= 0 ? lessons[index + 1] : undefined;

  return (
    <nav
      aria-label="Lessons"
      className="flex flex-wrap justify-between gap-2 border-t pt-4"
    >
      {previous ? (
        <Button variant="outline" asChild>
          <Link to={`/lessons/${previous.id}`}>
            <ArrowLeft /> {previous.title}
          </Link>
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button variant="outline" asChild>
          <Link to={`/lessons/${next.id}`}>
            {next.title} <ArrowRight />
          </Link>
        </Button>
      )}
    </nav>
  );
};

const LessonPage = ({ lesson }: { lesson: LessonDetails }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isStudent = identity?.role === UserRole.STUDENT;
  const isEmpty =
    !lesson.content &&
    !lesson.videoEmbedUrl &&
    lesson.files.length === 0 &&
    lesson.links.length === 0;

  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <Link
        to={`/classes/show/${lesson.class.id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {lesson.class.name}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{lesson.module.title}</p>
          <h1 className="page-title">{lesson.title}</h1>
          {lesson.status === "draft" && (
            <Badge variant="outline">Draft: students can't see this yet</Badge>
          )}
        </div>
        {identity && !isStudent && (
          <Button variant="outline" asChild>
            <Link to={`/lessons/${lesson.id}/edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
        )}
      </header>

      {isEmpty && <p className="text-muted-foreground">This lesson is empty.</p>}

      {lesson.videoEmbedUrl && (
        <iframe
          src={lesson.videoEmbedUrl}
          title={`Video for ${lesson.title}`}
          className="aspect-video w-full rounded-xl border"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      )}

      {lesson.content && (
        <div
          className="lesson-content"
          // Safe to show: the API removes everything except basic formatting when saving.
          dangerouslySetInnerHTML={{ __html: lesson.content }}
        />
      )}

      {lesson.files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Files</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {lesson.files.map((file) => (
                <li key={file.id}>
                  <a
                    href={lessonFileUrl(file.id)}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
                  >
                    <FileText className="size-4 shrink-0" /> {file.name}
                    <span className="text-sm text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {lesson.links.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Links</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {lesson.links.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
                  >
                    <ExternalLink className="size-4 shrink-0" /> {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {isStudent && <CompletionButton lesson={lesson} />}
      <LessonNavigation lesson={lesson} />
    </article>
  );
};

const LessonShow = () => {
  const { id } = useParams();
  return (
    <RecordLoader<LessonDetails> resource="lessons" id={id}>
      {(lesson) => <LessonPage key={lesson.id} lesson={lesson} />}
    </RecordLoader>
  );
};

export default LessonShow;
