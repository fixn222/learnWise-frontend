import { Badge } from "@/components/ui/badge";
import type { Grade } from "@/types/index.types";

/** Where a student stands on one assignment or quiz. */
export const GradeBadge = ({ grade, points }: { grade: Grade; points: number }) => (
  <span className="inline-flex flex-wrap items-center gap-1">
    {grade.score !== null && (
      <Badge>
        {grade.score} / {points}
      </Badge>
    )}
    {grade.status === "submitted" && (
      <Badge variant="secondary">Waiting for marking</Badge>
    )}
    {grade.status === "missing" && <Badge variant="destructive">Missing</Badge>}
    {grade.status === "todo" && <Badge variant="outline">To do</Badge>}
    {grade.late && <Badge variant="outline">Late</Badge>}
  </span>
);
