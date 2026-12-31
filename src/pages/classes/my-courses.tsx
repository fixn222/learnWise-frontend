import { useState } from "react";
import { useList } from "@refinedev/core";
import { Link } from "react-router";
import { CourseCover } from "@/components/course-cover";
import { ListIntro, SearchInput } from "@/components/list-toolbar";
import { Pager } from "@/components/pager";
import { ProgressBar } from "@/components/progress-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ClassDetails } from "@/types/index.types";
import { JoinClassDialog } from "./join-dialog";

const PAGE_SIZE = 12;

const MyCourse = ({ course }: { course: ClassDetails }) => {
  const path = `/classes/show/${course.id}`;
  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <CourseCover bannerUrl={course.bannerUrl} className="h-28" />
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <h2 className="text-lg font-semibold">
          <Link to={path} className="underline-offset-4 hover:underline">
            {course.name}
          </Link>
        </h2>
        <ProgressBar
          completed={course.completedCount ?? 0}
          total={course.lessonCount}
        />
        <div className="mt-auto">
          {course.nextLessonId ? (
            <Button className="w-full" asChild>
              <Link to={`/lessons/${course.nextLessonId}`}>
                {course.completedCount ? "Continue learning" : "Start learning"}
              </Link>
            </Button>
          ) : (
            <Button className="w-full" variant="outline" asChild>
              <Link to={path}>
                {course.lessonCount ? "All lessons completed" : "Open course"}
              </Link>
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
