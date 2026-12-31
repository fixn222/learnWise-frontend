import { useDelete } from "@refinedev/core";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { MoveButtons } from "@/components/move-buttons";
import { SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRefresh } from "@/hooks/use-refresh";
import { useReorder } from "@/hooks/use-reorder";
import { QuestionDialog } from "./question-dialog";
import { QUESTION_TYPES } from "./question-types";
import type { QuizDetails } from "@/types/index.types";

/** The questions of a quiz. Each change is saved straight away. */
export const QuizQuestions = ({ quiz }: { quiz: QuizDetails }) => {
  const questions = quiz.questions ?? [];
  const isStarted = (quiz.attemptCount ?? 0) > 0;
  const total = questions.reduce((sum, question) => sum + question.points, 0);
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();
  const { reorder, isPending } = useReorder();

  return (
    <SectionCard title={`Questions (${total} points)`}>
      {isStarted && (
        <p className="rounded-md bg-muted p-3 text-sm">
          Learners have started this quiz, so questions can't be added or removed.
          You can still correct one, and everyone is marked again automatically.
        </p>
      )}
      {questions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Add at least one question before publishing.
        </p>
      )}
      <ol className="divide-y">
        {questions.map((question, index) => {
          const name = `question ${index + 1}`;
          return (
            <li key={question.id} className="space-y-2 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 flex-1 basis-60 whitespace-pre-wrap break-words font-medium">
                  {index + 1}. {question.prompt}
                </p>
                <div className="flex items-center">
                  <MoveButtons
                    name={name}
                    index={index}
                    count={questions.length}
                    disabled={isPending}
                    onMove={(to) =>
                      reorder(`quizzes/${quiz.id}/questions`, questions, index, to)
                    }
                  />
                  <QuestionDialog
                    question={question}
                    createPath=""
                    trigger={
                      <Button variant="ghost" size="icon" aria-label={`Edit ${name}`}>
                        <Pencil />
                      </Button>
                    }
                  />
                  {!isStarted && (
                    <ConfirmButton
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${name}`}
                      title={`Delete ${name}?`}
                      description="It's removed from this quiz for good."
                      confirmLabel="Delete question"
                      onConfirm={() =>
                        remove(
                          {
                            resource: "questions",
                            id: question.id,
                            successNotification: false,
                          },
                          { onSuccess: refresh }
                        )
                      }
                    >
                      <Trash2 />
                    </ConfirmButton>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{QUESTION_TYPES[question.type]}</Badge>
                <Badge variant="outline">{question.points} pt</Badge>
              </div>
              {question.correctOption !== null && (
                <p className="text-sm text-muted-foreground">
                  Correct answer: {question.options[question.correctOption]}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {!isStarted && (
        <div className="flex flex-wrap gap-2">
          <QuestionDialog
            createPath={`quizzes/${quiz.id}/questions`}
            trigger={
              <Button>
                <Plus /> Add question
              </Button>
            }
          />
        </div>
      )}
    </SectionCard>
  );
};
