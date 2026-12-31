import { Progress } from "@/components/ui/progress";

type ProgressBarProps = {
  completed: number;
  total: number;
  passedQuizzes?: number;
  quizzes?: number;
};

/** "3 of 8 lessons, 1 of 2 quizzes" with a bar. Shows nothing when a course is still empty. */
export const ProgressBar = ({
  completed,
  total,
  passedQuizzes = 0,
  quizzes = 0,
}: ProgressBarProps) => {
  if (total + quizzes === 0) return null;
  const percent = Math.round(
    ((completed + passedQuizzes) / (total + quizzes)) * 100
  );
  const parts = [
    `${completed} of ${total} lessons`,
    ...(quizzes > 0 ? [`${passedQuizzes} of ${quizzes} quizzes`] : []),
  ];

  return (
    <div className="space-y-1">
      <Progress value={percent} aria-label="Course progress" />
      <p className="text-xs text-muted-foreground">
        {parts.join(", ")} ({percent}%)
      </p>
    </div>
  );
};
