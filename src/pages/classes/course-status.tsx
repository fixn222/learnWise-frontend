import { Badge } from "@/components/ui/badge";
import type { ClassDetails } from "@/types/index.types";

/** Whether visitors can find the course. */
export const CourseStatus = ({ course }: { course: ClassDetails }) => {
  if (course.status !== "active") {
    return (
      <Badge variant="secondary" className="capitalize">
        {course.status}
      </Badge>
    );
  }
  return course.publishedAt ? (
    <Badge>Published</Badge>
  ) : (
    <Badge variant="outline">Hidden</Badge>
  );
};
