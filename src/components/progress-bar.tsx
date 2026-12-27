import { Progress } from "@/components/ui/progress";

type ProgressBarProps = { completed: number; total: number };

/** "3 of 8 lessons" with a bar. Shows nothing when there are no lessons yet. */
export const ProgressBar = ({ completed, total }: ProgressBarProps) => {
  if (total === 0) return null;
  const percent = Math.round((completed / total) * 100);

  return (
    <div className="space-y-1">
      <Progress value={percent} aria-label="Lessons completed" />
      <p className="text-xs text-muted-foreground">
        {completed} of {total} lessons ({percent}%)
      </p>
    </div>
  );
};
