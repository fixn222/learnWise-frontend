import { useCreate, useDelete, useOne, useUpdate } from "@refinedev/core";
import {
  Award,
  CheckCircle2,
  Circle,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
  Trophy,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { MoveButtons } from "@/components/move-buttons";
import { ProgressBar } from "@/components/progress-bar";
import { TitleDialog } from "@/components/title-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRefresh } from "@/hooks/use-refresh";
import { useReorder } from "@/hooks/use-reorder";
import { certificatePath } from "@/lib/certificates";
import { formatDate } from "@/lib/dates";
import { stepsOf } from "@/lib/steps";
import type {
  ClassContent,
  LessonSummary,
  ModuleQuiz,
  ModuleSummary,
} from "@/types/index.types";

const useContent = (classId: number) =>
  useOne<ClassContent>({ resource: `classes/${classId}`, id: "content" });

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

const StaffQuiz = ({ quiz }: { quiz: ModuleQuiz }) => (
  <li className="flex flex-wrap items-center justify-between gap-2 py-2">
    <div className="flex min-w-0 items-center gap-2">
      <ListChecks
        className="size-5 shrink-0 text-muted-foreground"
        aria-label="Quiz"
      />
      <Link
        to={`/quizzes/${quiz.id}`}
        className="truncate font-medium underline-offset-4 hover:underline"
      >
        {quiz.title}
      </Link>
      {quiz.status === "draft" && <Badge variant="outline">Draft</Badge>}
    </div>
    <Button variant="ghost" size="icon" asChild>
      <Link to={`/quizzes/${quiz.id}/edit`} aria-label={`Edit ${quiz.title}`}>
        <Pencil />
      </Link>
    </Button>
  </li>
);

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
            description="This removes the module, all its lessons, files and quizzes, and everyone's progress on them for good."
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
          {module.quizzes.map((quiz) => (
            <StaffQuiz key={`quiz-${quiz.id}`} quiz={quiz} />
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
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
          <TitleDialog
            trigger={
              <Button variant="outline" size="sm">
                <Plus /> Add quiz
              </Button>
            }
            heading={`Add a quiz to ${module.title}`}
            description="Learners have to pass it to finish the course. It starts as a draft."
            submitLabel="Create and edit"
            onSubmit={(title) =>
              create(
                {
                  resource: `modules/${module.id}/quizzes`,
                  values: { title },
                  successNotification: false,
                },
                {
                  onSuccess: ({ data }) => {
                    refresh();
                    navigate(`/quizzes/${data.id}/edit`);
                  },
                }
              )
            }
          />
        </div>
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

/** What students see: their progress, where to go next, and every lesson and quiz. */
export const StudentLessons = ({ classId }: { classId: number }) => {
  const { result: content, query } = useContent(classId);
  const modules = content?.modules ?? [];
  const steps = stepsOf(content);
  const lessons = steps.filter((step) => step.kind === "lesson");
  const quizzes = steps.filter((step) => step.kind === "quiz");
  const next = steps.find((step) => !step.isDone);

  if (!query.isSuccess) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Lessons</h2>
        {next && (
          <Button asChild>
            <Link to={next.path}>
              {steps.some((step) => step.isDone)
                ? "Continue learning"
                : "Start learning"}
            </Link>
          </Button>
        )}
      </div>

      {content?.completedAt && (
        <Card className="border-green-600/40 bg-green-600/5">
          <CardContent className="flex flex-wrap items-center gap-3">
            <Trophy className="size-6 shrink-0 text-green-600" />
            <div>
              <p className="font-semibold">You've completed this course. Well done!</p>
              <p className="text-sm text-muted-foreground">
                Finished on {formatDate(content.completedAt)}.
                {next && " New material has been added since then."}
              </p>
            </div>
            {content.certificateCode && (
              <Button className="sm:ml-auto" asChild>
                <Link to={certificatePath(content.certificateCode)}>
                  <Award /> See your certificate
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {steps.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          There are no lessons here yet.
        </p>
      ) : (
        <ProgressBar
          completed={lessons.filter((step) => step.isDone).length}
          total={lessons.length}
          passedQuizzes={quizzes.filter((step) => step.isDone).length}
          quizzes={quizzes.length}
        />
      )}
      {!content?.completedAt && quizzes.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Complete every lesson and pass every quiz to finish the course.
        </p>
      )}

      {modules.map((module) => (
        <Card key={module.id}>
          <CardHeader>
            <CardTitle>{module.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {stepsOf({ id: classId, modules: [module], completedAt: null }).map((step) => (
                <li key={step.path}>
                  <Link
                    to={step.path}
                    className="flex items-center gap-3 py-3 underline-offset-4 hover:underline"
                  >
                    {step.isDone ? (
                      <CheckCircle2
                        className="size-5 shrink-0 text-green-600"
                        aria-label={step.kind === "quiz" ? "Passed" : "Completed"}
                      />
                    ) : step.kind === "quiz" ? (
                      <ListChecks
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-label="Quiz, not passed yet"
                      />
                    ) : (
                      <Circle
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-label="Not completed"
                      />
                    )}
                    {step.title}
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
