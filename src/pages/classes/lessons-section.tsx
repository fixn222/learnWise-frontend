import { useCreate, useDelete, useOne, useUpdate } from "@refinedev/core";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { ProgressBar } from "@/components/progress-bar";
import { TitleDialog } from "@/components/title-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRefresh } from "@/hooks/use-refresh";
import type {
  ClassContent,
  LessonSummary,
  ModuleSummary,
} from "@/types/index.types";

const useContent = (classId: number) =>
  useOne<ClassContent>({ resource: `classes/${classId}`, id: "content" });

const moved = <T,>(items: T[], from: number, to: number) => {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** Saves a new order for modules or lessons. */
const useReorder = () => {
  const refresh = useRefresh();
  const { mutate, mutation } = useUpdate();

  return {
    isPending: mutation.isPending,
    reorder: (resource: string, items: { id: number }[], from: number, to: number) =>
      mutate(
        {
          resource,
          id: "order",
          values: { ids: moved(items, from, to).map((item) => item.id) },
          meta: { method: "put" },
          successNotification: false,
        },
        // Also after an error: it usually means the list on screen is out of date.
        { onSettled: refresh }
      ),
  };
};

type MoveButtonsProps = {
  name: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (to: number) => void;
};

const MoveButtons = ({ name, index, count, disabled, onMove }: MoveButtonsProps) => (
  <>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} up`}
      disabled={disabled || index === 0}
      onClick={() => onMove(index - 1)}
    >
      <ArrowUp />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} down`}
      disabled={disabled || index === count - 1}
      onClick={() => onMove(index + 1)}
    >
      <ArrowDown />
    </Button>
  </>
);

const StaffLesson = ({
  lesson,
  moveButtons,
}: {
  lesson: LessonSummary;
  moveButtons: React.ReactNode;
}) => {
  const refresh = useRefresh();
  const { mutate: update, mutation } = useUpdate();
  const { mutate: remove } = useDelete();
  const isDraft = lesson.status === "draft";

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to={`/lessons/${lesson.id}`}
          className="truncate font-medium underline-offset-4 hover:underline"
        >
          {lesson.title}
        </Link>
        {isDraft && <Badge variant="outline">Draft</Badge>}
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={mutation.isPending}
          onClick={() =>
            update(
              {
                resource: "lessons",
                id: lesson.id,
                values: { status: isDraft ? "published" : "draft" },
                successNotification: {
                  type: "success",
                  message: isDraft
                    ? `${lesson.title} is now visible to students`
                    : `${lesson.title} is hidden from students`,
                },
              },
              { onSuccess: refresh }
            )
          }
        >
          {isDraft ? "Publish" : "Unpublish"}
        </Button>
        {moveButtons}
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/lessons/${lesson.id}/edit`} aria-label={`Edit ${lesson.title}`}>
            <Pencil />
          </Link>
        </Button>
        <ConfirmButton
          variant="ghost"
          size="icon"
          aria-label={`Delete ${lesson.title}`}
          title={`Delete ${lesson.title}?`}
          description="This removes the lesson, its files and everyone's progress on it for good."
          confirmLabel="Delete lesson"
          onConfirm={() =>
            remove(
              {
                resource: "lessons",
                id: lesson.id,
                successNotification: {
                  type: "success",
                  message: `${lesson.title} was deleted`,
                },
              },
              { onSuccess: refresh }
            )
          }
        >
          <Trash2 />
        </ConfirmButton>
      </div>
    </li>
  );
};

const StaffModule = ({
  module,
  moveButtons,
}: {
  module: ModuleSummary;
  moveButtons: React.ReactNode;
}) => {
  const refresh = useRefresh();
  const navigate = useNavigate();
  const { mutate: create } = useCreate<LessonSummary>();
  const { mutate: update } = useUpdate();
  const { mutate: remove } = useDelete();
  const { reorder, isPending } = useReorder();

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle>{module.title}</CardTitle>
        <div className="flex items-center gap-1">
          {moveButtons}
          <TitleDialog
            trigger={
              <Button variant="ghost" size="icon" aria-label={`Rename ${module.title}`}>
                <Pencil />
              </Button>
            }
            heading="Rename module"
            description="Students see this name on the class page."
            submitLabel="Save"
            initialTitle={module.title}
            onSubmit={(title) =>
              update(
                {
                  resource: "modules",
                  id: module.id,
                  values: { title },
                  successNotification: { type: "success", message: "Module renamed" },
                },
                { onSuccess: refresh }
              )
            }
          />
          <ConfirmButton
            variant="ghost"
            size="icon"
            aria-label={`Delete ${module.title}`}
            title={`Delete ${module.title}?`}
            description="This removes the module, all its lessons and files, and everyone's progress on them for good."
            confirmLabel="Delete module"
            onConfirm={() =>
              remove(
                {
                  resource: "modules",
                  id: module.id,
                  successNotification: {
                    type: "success",
                    message: `${module.title} was deleted`,
                  },
                },
                { onSuccess: refresh }
              )
            }
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="divide-y">
          {module.lessons.map((lesson, index) => (
            <StaffLesson
              key={lesson.id}
              lesson={lesson}
              moveButtons={
                <MoveButtons
                  name={lesson.title}
                  index={index}
                  count={module.lessons.length}
                  disabled={isPending}
                  onMove={(to) =>
                    reorder(`modules/${module.id}/lessons`, module.lessons, index, to)
                  }
                />
              }
            />
          ))}
        </ul>
        <TitleDialog
          trigger={
            <Button variant="outline" size="sm">
              <Plus /> Add lesson
            </Button>
          }
          heading={`Add a lesson to ${module.title}`}
          description="It starts as a draft. Students see it once you publish it."
          submitLabel="Create and edit"
          onSubmit={(title) =>
            create(
              {
                resource: `modules/${module.id}/lessons`,
                values: { title },
                successNotification: false,
              },
              {
                onSuccess: ({ data }) => {
                  refresh();
                  navigate(`/lessons/${data.id}/edit`);
                },
              }
            )
          }
        />
      </CardContent>
    </Card>
  );
};

/** Lets teachers build a class out of modules and lessons. */
export const StaffLessons = ({ classId }: { classId: number }) => {
  const { result: content, query } = useContent(classId);
  const refresh = useRefresh();
  const { mutate: create } = useCreate();
  const { reorder, isPending } = useReorder();
  const modules = content?.modules ?? [];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Lessons</h2>
        <TitleDialog
          trigger={
            <Button>
              <Plus /> Add module
            </Button>
          }
          heading="Add a module"
          description="Modules group lessons, for example by week or topic."
          submitLabel="Add module"
          onSubmit={(title) =>
            create(
              {
                resource: `classes/${classId}/modules`,
                values: { title },
                successNotification: { type: "success", message: `${title} was added` },
              },
              { onSuccess: refresh }
            )
          }
        />
      </div>
      {query.isSuccess && modules.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No lessons yet. Add a module to get started.
        </p>
      )}
      {modules.map((module, index) => (
        <StaffModule
          key={module.id}
          module={module}
          moveButtons={
            <MoveButtons
              name={module.title}
              index={index}
              count={modules.length}
              disabled={isPending}
              onMove={(to) => reorder(`classes/${classId}/modules`, modules, index, to)}
            />
          }
        />
      ))}
    </section>
  );
};

/** What students see: their progress, where to go next, and every lesson. */
export const StudentLessons = ({ classId }: { classId: number }) => {
  const { result: content, query } = useContent(classId);
  const modules = content?.modules ?? [];
  const lessons = modules.flatMap((module) => module.lessons);
  const completed = lessons.filter((lesson) => lesson.completed).length;
  const next = lessons.find((lesson) => !lesson.completed);

  if (!query.isSuccess) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Lessons</h2>
        {next && (
          <Button asChild>
            <Link to={`/lessons/${next.id}`}>
              {completed === 0 ? "Start learning" : "Continue learning"}
            </Link>
          </Button>
        )}
      </div>

      {lessons.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Your teacher hasn't published any lessons yet.
        </p>
      ) : (
        <ProgressBar completed={completed} total={lessons.length} />
      )}
      {lessons.length > 0 && !next && (
        <p className="font-medium">You've completed every lesson. Well done!</p>
      )}

      {modules.map((module) => (
        <Card key={module.id}>
          <CardHeader>
            <CardTitle>{module.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {module.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <Link
                    to={`/lessons/${lesson.id}`}
                    className="flex items-center gap-3 py-3 underline-offset-4 hover:underline"
                  >
                    {lesson.completed ? (
                      <CheckCircle2
                        className="size-5 shrink-0 text-green-600"
                        aria-label="Completed"
                      />
                    ) : (
                      <Circle
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-label="Not completed"
                      />
                    )}
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </section>
  );
};
