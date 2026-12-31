import { useCallback, useEffect, useRef, useState } from "react";
import {
  useGetIdentity,
  useNotification,
  useOne,
  useUpdate,
  type HttpError,
} from "@refinedev/core";
import { Check, CheckCircle2, Loader2, X, XCircle } from "lucide-react";
import { Link, useParams } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { RichText, SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useAnswerSaver, type Answer } from "@/hooks/use-answer-saver";
import { useRefresh } from "@/hooks/use-refresh";
import { sendJson } from "@/lib/api";
import type { Identity } from "@/lib/auth-client";
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  UserRole,
  type Attempt,
  type FinishedAttempt,
  type OpenAttempt,
} from "@/types/index.types";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Counts down to a moment on this computer's clock. */
const useSecondsLeft = (endsAt: number | null) => {
  const left = () =>
    endsAt === null ? null : Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(left);

  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(
      () => setSeconds(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))),
      500
    );
    return () => window.clearInterval(id);
  }, [endsAt]);

  return seconds;
};

type TakingProps = {
  attempt: OpenAttempt;
  endsAt: number | null;
  onFinished: () => void;
};

const TakingQuiz = ({ attempt, endsAt, onFinished }: TakingProps) => {
  const [answers, setAnswers] = useState<Record<number, Answer>>(() =>
    Object.fromEntries(
      attempt.questions.map(({ id, choice, text }) => [
        id,
        { questionId: id, choice, text: text ?? "" },
      ])
    )
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { open } = useNotification();
  const { save, status } = useAnswerSaver(attempt.id, onFinished);
  const secondsLeft = useSecondsLeft(endsAt);

  const change = (answer: Answer, delay?: number) => {
    setAnswers((old) => ({ ...old, [answer.questionId]: answer }));
    save(answer, delay);
  };

  const submit = async () => {
    setIsSubmitting(true);
    try {
      // Everything goes along, so nothing that was still being saved gets lost.
      await sendJson("POST", `attempts/${attempt.id}/submit`, {
        answers: Object.values(answers),
      });
      onFinished();
    } catch (error) {
      open?.({
        type: "error",
        message: "Your quiz wasn't handed in",
        description: (error as Error).message,
      });
      setIsSubmitting(false);
    }
  };

  // Hands in by itself when the time is up.
  const isTimeUp = secondsLeft === 0;
  const latestSubmit = useRef(submit);
  useEffect(() => {
    latestSubmit.current = submit;
  });
  useEffect(() => {
    if (isTimeUp) latestSubmit.current();
  }, [isTimeUp]);

  const answered = Object.values(answers).filter(
    (answer) => answer.choice != null || answer.text?.trim()
  ).length;
  const blank = attempt.questions.length - answered;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="sticky top-12 z-10 md:top-16 flex flex-wrap items-center justify-between gap-2 border-b bg-background py-3">
        <h1 className="text-xl font-bold">{attempt.quiz.title}</h1>
        <div className="flex items-center gap-3 text-sm">
          <span role="status" className="text-muted-foreground">
            {status === "saved" && "Answers saved"}
            {status === "saving" && "Saving..."}
            {status === "offline" && "Not saved yet. Trying again..."}
          </span>
          {secondsLeft !== null && (
            <Badge
              variant={secondsLeft <= 60 ? "destructive" : "outline"}
              className="text-base tabular-nums"
              role="timer"
              aria-label="Time left"
            >
              {clock(secondsLeft)}
            </Badge>
          )}
        </div>
      </div>

      <RichText html={attempt.quiz.instructions} />

      <fieldset disabled={isTimeUp || isSubmitting} className="space-y-6">
        {attempt.questions.map((question, index) => {
          const answer = answers[question.id]!;
          return (
            <SectionCard
              key={question.id}
              title={
                <span className="flex items-start justify-between gap-4">
                  <span
                    id={`question-${question.id}`}
                    className="min-w-0 whitespace-pre-wrap break-words leading-normal"
                  >
                    {index + 1}. {question.prompt}
                  </span>
                  <Badge variant="outline">{question.points} pt</Badge>
                </span>
              }
            >
              {question.type === "short_answer" ? (
                <Textarea
                  aria-labelledby={`question-${question.id}`}
                  maxLength={10_000}
                  value={answer.text}
                  onChange={(e) =>
                    change({ questionId: question.id, text: e.target.value }, 800)
                  }
                />
              ) : (
                <RadioGroup
                  aria-labelledby={`question-${question.id}`}
                  // An empty value keeps it controlled while nothing is chosen.
                  value={answer.choice?.toString() ?? ""}
                  onValueChange={(value) =>
                    change({ questionId: question.id, choice: Number(value) })
                  }
                >
                  {question.options.map((option, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <RadioGroupItem value={String(i)} id={`q${question.id}-${i}`} />
                      <Label
                        htmlFor={`q${question.id}-${i}`}
                        className="min-w-0 flex-1 cursor-pointer break-words py-1 font-normal"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </SectionCard>
          );
        })}
      </fieldset>

      {isTimeUp && !isSubmitting ? (
        <div className="space-y-2">
          <p>The time is up. The answers that were saved still count.</p>
          <Button onClick={submit}>See my result</Button>
        </div>
      ) : (
        <ConfirmButton
          size="lg"
          disabled={isSubmitting}
          title="Hand in this quiz?"
          description={
            blank > 0
              ? `You haven't answered ${blank} of ${attempt.questions.length} questions. You can't change your answers afterwards.`
              : "You can't change your answers afterwards."
          }
          confirmLabel="Hand in now"
          onConfirm={submit}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          Hand in
        </ConfirmButton>
      )}
    </div>
  );
};

const Result = ({ attempt }: { attempt: FinishedAttempt }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isStaff = Boolean(identity) && identity?.role !== UserRole.STUDENT;
  const refresh = useRefresh();
  const { mutate: update, mutation } = useUpdate();
  // Only what the teacher typed; anything else keeps its saved mark.
  const [marks, setMarks] = useState<Record<number, string>>({});
  const changed = Object.entries(marks).filter(([, value]) => value !== "");

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <Link
        to={`/quizzes/${attempt.quiz.id}`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        Back to {attempt.quiz.title}
      </Link>
      <header className="space-y-2">
        <h1 className="page-title">
          {isStaff ? attempt.student.name : "Your result"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Attempt {attempt.number}, handed in {formatDateTime(attempt.submittedAt)}
        </p>
        <p className="text-2xl font-bold">
          {attempt.score} / {attempt.points}
        </p>
        {(attempt.passed || attempt.toMark === 0) && (
          <p className="flex items-center gap-2 font-medium">
            {attempt.passed ? (
              <CheckCircle2 className="size-5 text-green-600" />
            ) : (
              <XCircle className="size-5 text-destructive" />
            )}
            {attempt.passed
              ? `Passed. The pass mark is ${attempt.passMark}%.`
              : `Not passed yet. The pass mark is ${attempt.passMark}%.`}
          </p>
        )}
        {attempt.toMark > 0 && (
          <p>
            {isStaff
              ? `${attempt.toMark} short ${attempt.toMark === 1 ? "answer" : "answers"} to mark below.`
              : "Your teacher still has to mark some answers, so your score may go up."}
          </p>
        )}
      </header>

      {!attempt.showAnswers && (
        <p className="text-muted-foreground">
          {attempt.questions.length > 0
            ? "You'll see the correct answers once you pass."
            : "You'll see the correct answers when the quiz closes, or after your last attempt if it doesn't close."}
        </p>
      )}

      {!isStaff && attempt.lessonsToReview.length > 0 && (
        <SectionCard title="Look at these lessons again before you retry">
          <ul className="space-y-2">
            {attempt.lessonsToReview.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  to={`/lessons/${lesson.id}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {lesson.title}
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {!isStaff && attempt.passed && (
        <Button asChild>
          <Link to={`/classes/show/${attempt.quiz.classId}`}>Back to the course</Link>
        </Button>
      )}

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          update(
            {
              resource: `attempts/${attempt.id}`,
              id: "marks",
              values: {
                marks: changed.map(([id, value]) => ({
                  questionId: Number(id),
                  points: Number(value),
                })),
              },
              successNotification: { type: "success", message: "Marks saved" },
            },
            {
              onSuccess: () => {
                setMarks({});
                refresh();
              },
            }
          );
        }}
      >
        {attempt.questions.map((question, index) => (
          <SectionCard
            key={question.id}
            title={
              <span className="flex items-start justify-between gap-4">
                <span className="min-w-0 whitespace-pre-wrap break-words leading-normal">
                  {index + 1}. {question.prompt}
                </span>
                <Badge variant={question.needsMarking ? "secondary" : "outline"}>
                  {question.needsMarking
                    ? "Not marked yet"
                    : `${question.awarded} / ${question.points}`}
                </Badge>
              </span>
            }
          >
            {question.type === "short_answer" ? (
              <>
                <p className="whitespace-pre-line break-words">
                  {question.text?.trim() || <em>No answer</em>}
                </p>
                {question.sampleAnswer && (
                  <p className="whitespace-pre-line text-sm text-muted-foreground">
                    Example of a good answer: {question.sampleAnswer}
                  </p>
                )}
                {isStaff && (
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`mark-${question.id}`}>
                      Points out of {question.points}
                    </Label>
                    <Input
                      id={`mark-${question.id}`}
                      type="number"
                      min={0}
                      max={question.points}
                      step="0.01"
                      className="w-24"
                      value={
                        marks[question.id] ??
                        (question.needsMarking ? "" : String(question.awarded))
                      }
                      onChange={(e) =>
                        setMarks({ ...marks, [question.id]: e.target.value })
                      }
                    />
                  </div>
                )}
              </>
            ) : (
              <ul className="space-y-2">
                {question.options.map((option, i) => {
                  const isChosen = i === question.choice;
                  // Without the answer key, only their own right answers can be shown.
                  const isCorrect = attempt.showAnswers
                    ? i === question.correctOption
                    : isChosen && question.awarded > 0;
                  return (
                    <li
                      key={i}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-2 py-1",
                        isCorrect && "bg-green-600/10",
                        isChosen && !isCorrect && "bg-destructive/10"
                      )}
                    >
                      {isCorrect ? (
                        <Check className="size-4 shrink-0 text-green-600" aria-label="Correct answer" />
                      ) : isChosen ? (
                        <X className="size-4 shrink-0 text-destructive" aria-label="Wrong" />
                      ) : (
                        <span className="size-4 shrink-0" />
                      )}
                      <span className="min-w-0 break-words">{option}</span>
                      {isChosen && (
                        <span className="text-sm text-muted-foreground">
                          ({isStaff ? "their" : "your"} answer)
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </SectionCard>
        ))}
        {isStaff && attempt.questions.some((q) => q.type === "short_answer") && (
          <Button type="submit" disabled={mutation.isPending || changed.length === 0}>
            Save marks
          </Button>
        )}
      </form>
    </div>
  );
};

const AttemptShow = () => {
  const { id } = useParams();
  const refresh = useRefresh();
  const { result: attempt, query } = useOne<Attempt, HttpError>({
    resource: "attempts",
    id,
    errorNotification: false,
    queryOptions: {
      // Always start from what the server has, never from an old copy with old answers.
      gcTime: 0,
      refetchOnWindowFocus: false,
    },
  });
  const onFinished = useCallback(() => {
    refresh();
  }, [refresh]);

  if (query.isLoading) {
    return <Loader2 className="mx-auto mt-12 animate-spin" aria-label="Loading" />;
  }
  if (!attempt) {
    return <p>{query.error?.message ?? "That page could not be found."}</p>;
  }
  if (attempt.finished) return <Result key={attempt.id} attempt={attempt} />;
  return (
    <TakingQuiz
      key={attempt.id}
      attempt={attempt}
      endsAt={
        attempt.secondsLeft === null
          ? null
          : query.dataUpdatedAt + attempt.secondsLeft * 1000
      }
      onFinished={onFinished}
    />
  );
};

export default AttemptShow;
