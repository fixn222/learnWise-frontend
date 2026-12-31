import type { ClassContent } from "@/types/index.types";

export type Step = {
  kind: "lesson" | "quiz";
  id: number;
  title: string;
  path: string;
  isDone: boolean;
};

export const stepPath = ({ kind, id }: Pick<Step, "kind" | "id">) =>
  `/${kind === "quiz" ? "quizzes" : "lessons"}/${id}`;

/** Everything in a course in order: in each module the lessons come first, then the quizzes. */
export const stepsOf = (content: ClassContent | undefined): Step[] =>
  (content?.modules ?? []).flatMap((module) => [
    ...module.lessons.map(({ id, title, completed }) => ({
      kind: "lesson" as const,
      id,
      title,
      path: stepPath({ kind: "lesson", id }),
      isDone: Boolean(completed),
    })),
    ...module.quizzes.map(({ id, title, passed }) => ({
      kind: "quiz" as const,
      id,
      title,
      path: stepPath({ kind: "quiz", id }),
      isDone: Boolean(passed),
    })),
  ]);
