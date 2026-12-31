import { useState } from "react";
import { useCreate, useDelete, useList } from "@refinedev/core";
import { Library, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { SearchInput } from "@/components/list-toolbar";
import { MoveButtons } from "@/components/move-buttons";
import { SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRefresh } from "@/hooks/use-refresh";
import { useReorder } from "@/hooks/use-reorder";
import { QuestionDialog } from "@/pages/questions/question-dialog";
import { QUESTION_TYPES } from "@/pages/questions/question-types";
import type { Question, QuizDetails } from "@/types/index.types";

const BankPicker = ({ quizId, onDone }: { quizId: number; onDone: () => void }) => {
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<number[]>([]);
  const refresh = useRefresh();
  const { mutate, mutation } = useCreate();
  const { result, query } = useList<Question>({
    resource: "questions",
    pagination: { pageSize: 50 },
    filters: [{ field: "search", operator: "eq", value: search }],
  });
  const questions = result?.data ?? [];

  return (
    <div className="space-y-4">
      <SearchInput placeholder="Search your bank" onSearch={setSearch} />
      {query.isSuccess && questions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {search
            ? "Nothing matches."
            : "Your bank is empty. Save a question from a quiz, or add some on the Question bank page."}
        </p>
      )}
      <ul className="max-h-80 space-y-3 overflow-y-auto">
        {questions.map((question) => (
          <li key={question.id} className="flex items-start gap-3">
            <Checkbox
              id={`bank-${question.id}`}
              className="mt-0.5"
              checked={chosen.includes(question.id)}
              onCheckedChange={(checked) =>
                setChosen(
                  checked
                    ? [...chosen, question.id]
                    : chosen.filter((id) => id !== question.id)
                )
              }
            />
            <label htmlFor={`bank-${question.id}`} className="text-sm">
              {question.prompt}{" "}
              <span className="text-muted-foreground">
                ({QUESTION_TYPES[question.type]}, {question.points} pt)
              </span>
            </label>
          </li>
        ))}
      </ul>
      {(result?.total ?? 0) > questions.length && (
        <p className="text-sm text-muted-foreground">
          Showing the newest {questions.length}. Search to find others.
        </p>
      )}
      <Button
        className="w-full"
        disabled={chosen.length === 0 || mutation.isPending}
        onClick={() =>
          mutate(
            {
              resource: `quizzes/${quizId}/questions/from-bank`,
              values: { ids: chosen },
              successNotification: { type: "success", message: "Questions added" },
            },
            {
              onSuccess: () => {
                refresh();
                onDone();
              },
            }
          )
        }
      >
        Add {chosen.length || ""} to quiz
      </Button>
    </div>
  );
};

const FromBank = ({ quizId }: { quizId: number }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Library /> Add from bank
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add from your question bank</DialogTitle>
          <DialogDescription>
            The quiz gets its own copy, so later changes to the bank don't affect it.
          </DialogDescription>
        </DialogHeader>
        <BankPicker quizId={quizId} onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};

/** The questions of a quiz. Each change is saved straight away. */
export const QuizQuestions = ({ quiz }: { quiz: QuizDetails }) => {
  const questions = quiz.questions ?? [];
  const isStarted = (quiz.attemptCount ?? 0) > 0;
  const total = questions.reduce((sum, question) => sum + question.points, 0);
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();
  const { mutate: copy } = useCreate();
  const { reorder, isPending } = useReorder();

  return (
    <SectionCard title={`Questions (${total} points)`}>
      {isStarted && (
        <p className="rounded-md bg-muted p-3 text-sm">
          Students have started this quiz, so questions can't be added or removed.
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
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Save ${name} to your bank`}
                    title="Save to your question bank"
                    onClick={() =>
                      copy({
                        resource: `questions/${question.id}/copy-to-bank`,
                        values: {},
                        successNotification: {
                          type: "success",
                          message: "Saved to your question bank",
                        },
                      })
                    }
                  >
                    <Save />
                  </Button>
                  <QuestionDialog
                    question={question}
                    createPath=""
                    autoMarkedOnly={quiz.moduleId !== null}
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
                      description="It's removed from this quiz. A copy in your question bank stays there."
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
            autoMarkedOnly={quiz.moduleId !== null}
            trigger={
              <Button>
                <Plus /> Add question
              </Button>
            }
          />
          <FromBank quizId={quiz.id} />
        </div>
      )}
    </SectionCard>
  );
};
