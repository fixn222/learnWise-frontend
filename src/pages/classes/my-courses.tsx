import { useState } from "react";
import { useList } from "@refinedev/core";
import { Link } from "react-router";
import { CourseCover } from "@/components/course-cover";
import { ListIntro, SearchInput } from "@/components/list-toolbar";
import { Pager } from "@/components/pager";
import { ProgressBar } from "@/components/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { certificatePath } from "@/lib/certificates";
import { stepPath } from "@/lib/steps";
import type { ClassDetails } from "@/types/index.types";
import { JoinClassDialog } from "./join-dialog";

const PAGE_SIZE = 12;

const MyCourse = ({ course }: { course: ClassDetails }) => {
  const path = `/classes/show/${course.id}`;
  const isStarted = Boolean(course.completedCount || course.passedQuizCount);
  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <CourseCover bannerUrl={course.bannerUrl} className="h-28" />
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <h2 className="text-lg font-semibold">
          <Link to={path} className="underline-offset-4 hover:underline">
            {course.name}
          </Link>
        </h2>
        {course.completedAt && <Badge>Course completed</Badge>}
        <ProgressBar
          completed={course.completedCount ?? 0}
          total={course.lessonCount}
          passedQuizzes={course.passedQuizCount}
          quizzes={course.quizCount}
        />
        <div className="mt-auto">
          {course.nextStep ? (
            <Button className="w-full" asChild>
              <Link to={stepPath(course.nextStep)}>
                {isStarted ? "Continue learning" : "Start learning"}
              </Link>
            </Button>
          ) : (
            <Button className="w-full" variant="outline" asChild>
              <Link to={path}>Open course</Link>
            </Button>
          )}
          {course.certificateCode && (
            <Button className="mt-2 w-full" variant="outline" asChild>
              <Link to={certificatePath(course.certificateCode)}>See certificate</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

/** What learners see: the courses they joined, and where to go next in each. */
export const MyCourses = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { result, query } = useList<ClassDetails>({
    resource: "classes",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters: [{ field: "search", operator: "eq", value: search }],
  });
  const courses = result?.data ?? [];

  return (
    <section className="class-view space-y-6">
      <ListIntro title="My courses" description="Pick up where you left off.">
        <SearchInput
          placeholder="Search my courses"
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <Button asChild>
          <Link to="/courses">Explore courses</Link>
        </Button>
        <JoinClassDialog />
      </ListIntro>
      {query.isSuccess && courses.length === 0 && (
        <p className="text-muted-foreground">
          {search
            ? "None of your courses match."
            : "You haven't joined a course yet. Explore the courses to find one."}
        </p>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <li key={course.id}>
            <MyCourse course={course} />
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        pageSize={PAGE_SIZE}
        total={result?.total ?? 0}
        isLoading={query.isPlaceholderData}
        onChange={setPage}
      />
    </section>
  );
};
