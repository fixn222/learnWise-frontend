import { useEffect } from "react";
import { useCreate, useDelete, useGetIdentity, useList } from "@refinedev/core";
import { CheckCircle2, Pencil } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { RecordLoader } from "@/components/form-page";
import { ClassLink, RichText, SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { formatDateTime, formatTime } from "@/lib/dates";
import {
  UserRole,
  type AttemptSummary,
  type QuizDetails,
  type StudentAttempt,
} from "@/types/index.types";

const Score = ({ attempt }: { attempt: AttemptSummary }) => (
  <span className="inline-flex flex-wrap gap-1">
    <Badge>
      {attempt.score} / {attempt.points}
    </Badge>
    {attempt.passed !== undefined && (
      <Badge variant={attempt.passed ? "secondary" : "outline"}>
        {attempt.passed ? "Passed" : "Not passed"}
      </Badge>
    )}
    {attempt.toMark > 0 && <Badge variant="secondary">{attempt.toMark} to mark</Badge>}
  </span>
);

const TakeQuiz = ({ quiz }: { quiz: QuizDetails }) => {
  const navigate = useNavigate();
  const { mutate: start, mutation } = useCreate<{ id: number }>();
  const attempts = quiz.attempts ?? [];

  const startButton = (label: string) => (
    <ConfirmButton
      disabled={mutation.isPending}
      title={`Start ${quiz.title}?`}
      description={
        quiz.timeLimitMinutes
          ? `You have ${quiz.timeLimitMinutes} minutes. The clock keeps running even if you close the page.`
          : quiz.maxAttempts
            ? "Your answers are saved as you go. This uses one attempt."
            : "Your answers are saved as you go."

      }
      confirmLabel="Start now"
      onConfirm={() =>
        start(
          {
            resource: `quizzes/${quiz.id}/attempts`,
            values: {},
            successNotification: false,
          },
          { onSuccess: ({ data }) => navigate(`/attempts/${data.id}`) }
        )
      }
    >
      {label}
    </ConfirmButton>
  );

  const refresh = useRefresh();
  const { retryAt } = quiz;
  // Shows the button by itself when the wait is over.
  useEffect(() => {
    if (!retryAt) return;
    const wait = Math.max(1000, new Date(retryAt).getTime() - Date.now() + 500);
    const timer = setTimeout(refresh, Math.min(wait, 2_147_483_647));
    return () => clearTimeout(timer);
  }, [retryAt, refresh]);

  return (
    <>
      {quiz.passed && (
        <p className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="size-5 text-green-600" /> You passed this quiz.
        </p>
      )}
      {quiz.currentAttemptId ? (
        <Button asChild>
          <Link to={`/attempts/${quiz.currentAttemptId}`}>Continue quiz</Link>
        </Button>
      ) : quiz.canStart ? (
        startButton(attempts.length > 0 ? "Try again" : "Start quiz")
      ) : (
        <p className="font-medium">
          {quiz.closed
            ? "This quiz is closed."
            : !quiz.attemptsLeft
              ? "You have no attempts left."
              : retryAt && `You can try again after ${formatTime(retryAt)}.`}
        </p>
      )}
      {attempts.length > 0 && (
        <SectionCard title="Your attempts">
          <ul className="divide-y">
            {attempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <Link
                  to={`/attempts/${attempt.id}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  Attempt {attempt.number}
                </Link>
                <Score attempt={attempt} />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  );
};

const Results = ({ quiz }: { quiz: QuizDetails }) => {
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();
  const { result, query } = useList<StudentAttempt>({
    resource: `quizzes/${quiz.id}/attempts`,
    pagination: { mode: "off" },
  });
  const attempts = result?.data ?? [];

  return (
    <SectionCard title="Results">
      {query.isSuccess && attempts.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nobody has taken this quiz yet.
        </p>
      )}
      <ul className="divide-y">
        {attempts.map((attempt) => (
          <li
            key={attempt.id}
            className="flex flex-wrap items-center justify-between gap-2 py-3"
          >
            <div>
              <p className="font-medium">{attempt.student.name}</p>
              <p className="text-sm text-muted-foreground">
                Attempt {attempt.number}
                {attempt.finished && attempt.submittedAt
                  ? `, ${formatDateTime(attempt.submittedAt)}`
                  : ", in progress"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {attempt.finished && (
                <>
                  <Score attempt={attempt} />
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      to={`/attempts/${attempt.id}`}
                      aria-label={`Open ${attempt.student.name}'s attempt ${attempt.number}`}
                    >
                      {attempt.toMark > 0 ? "Mark" : "Open"}
                    </Link>
                  </Button>
                </>
              )}
              <ConfirmButton
                variant="ghost"
                size="sm"
                aria-label={`Remove ${attempt.student.name}'s attempt ${attempt.number}`}
                title={`Remove this attempt by ${attempt.student.name}?`}
                description="The answers and score are deleted, and they can take the quiz again. Use this if something went wrong for them."
                confirmLabel="Remove attempt"
                onConfirm={() =>
                  remove(
                    {
                      resource: "attempts",
                      id: attempt.id,
                      successNotification: false,
                    },
                    { onSuccess: refresh }
                  )
                }
              >
                Remove
              </ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
};

const QuizPage = ({ quiz }: { quiz: QuizDetails }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isStudent = identity?.role === UserRole.STUDENT;
  const questions = quiz.questionCount ?? quiz.questions?.length ?? 0;
  const points =
    quiz.points ?? quiz.questions?.reduce((sum, q) => sum + q.points, 0) ?? 0;

  const facts = [
    `${questions} ${questions === 1 ? "question" : "questions"}`,
    `${points} points`,
    `${quiz.passMark}% to pass`,
    quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes} minutes` : "no time limit",
    quiz.maxAttempts
      ? `${quiz.maxAttempts} ${quiz.maxAttempts === 1 ? "attempt" : "attempts"}`
      : "unlimited attempts",
    ...(quiz.closesAt
      ? [`${quiz.closed ? "closed" : "closes"} ${formatDateTime(quiz.closesAt)}`]
      : []),
  ];

  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <ClassLink
        {...quiz.class}
        tab={quiz.moduleId === null ? "work" : undefined}
      />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="page-title">{quiz.title}</h1>
          <p className="text-sm text-muted-foreground">{facts.join(" · ")}</p>
          {quiz.status === "draft" && (
            <Badge variant="outline">Draft: students can't see this yet</Badge>
          )}
        </div>
        {identity && !isStudent && (
          <Button variant="outline" asChild>
            <Link to={`/quizzes/${quiz.id}/edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
        )}
      </header>
      <RichText html={quiz.instructions} />
      {isStudent && <TakeQuiz quiz={quiz} />}
      {identity && !isStudent && <Results quiz={quiz} />}
    </article>
  );
};

const QuizShow = () => {
  const { id } = useParams();
  return (
    <RecordLoader<QuizDetails> resource="quizzes" id={id}>
      {(quiz) => <QuizPage key={quiz.id} quiz={quiz} />}
    </RecordLoader>
  );
};

export default QuizShow;
