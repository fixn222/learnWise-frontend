import { useList } from "@refinedev/core";
import { Clock, PlayCircle } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { CourseCover } from "@/components/course-cover";
import { FilterSelect, ListIntro, SearchInput } from "@/components/list-toolbar";
import { Pager } from "@/components/pager";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { COURSE_LEVEL_OPTIONS } from "@/constants";
import { plural } from "@/lib/utils";
import type { CourseCategory, CourseSummary } from "@/types/index.types";

const PAGE_SIZE = 12;

const CourseCard = ({ course }: { course: CourseSummary }) => (
  <Card className="relative h-full gap-0 overflow-hidden py-0 transition-shadow focus-within:ring-2 hover:shadow-md">
    <CourseCover bannerUrl={course.bannerUrl} className="h-36" />
    <CardContent className="flex flex-1 flex-col gap-3 p-5">
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{course.category.name}</Badge>
        {course.enrolled && <Badge>Enrolled</Badge>}
      </div>
      <h2 className="text-lg font-semibold">
        {/* Stretched over the card, so all of it can be clicked. */}
        <Link
          to={`/courses/${course.id}`}
          className="outline-none after:absolute after:inset-0"
        >
          {course.name}
        </Link>
      </h2>
      <p className="line-clamp-3 text-sm text-muted-foreground">
        {course.description}
      </p>
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm text-muted-foreground">
        <span className="capitalize">{course.level}</span>
        <span className="flex items-center gap-1">
          <PlayCircle className="size-4" /> {plural(course.lessonCount, "lesson")}
        </span>
        {course.estimatedHours && (
          <span className="flex items-center gap-1">
            <Clock className="size-4" /> {plural(course.estimatedHours, "hour")}
          </span>
        )}
      </div>
    </CardContent>
  </Card>
);

const CourseList = () => {
  // In the address, so the back button returns to the same results.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
  const get = (name: string) => params.get(name) ?? "";
  const set = (name: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== "page") next.delete("page");
        return next;
      },
      { replace: name !== "page" }
    );

  const { result, query } = useList<CourseSummary>({
    resource: "courses",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
    filters: ["search", "categoryId", "level"].map((field) => ({
      field,
      operator: "eq" as const,
      value: get(field),
    })),
    errorNotification: false,
  });
  const { result: categories } = useList<CourseCategory>({
    resource: "courses/categories",
    pagination: { mode: "off" },
    errorNotification: false,
  });
  const courses = result?.data ?? [];
  const isFiltered = Boolean(get("search") || get("categoryId") || get("level"));

  return (
    <section className="class-view space-y-6">
      <ListIntro
        title="Explore courses"
        description="Learn something new. Every course is free."
      >
        <SearchInput
          placeholder="Search courses"
          defaultValue={get("search")}
          onSearch={(value) => set("search", value)}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <FilterSelect
            label="Filter by category"
            allLabel="All categories"
            value={get("categoryId")}
            options={(categories?.data ?? []).map((category) => ({
              value: String(category.id),
              label: `${category.name} (${category.courseCount})`,
            }))}
            onChange={(value) => set("categoryId", value)}
          />
          <FilterSelect
            label="Filter by level"
            allLabel="All levels"
            value={get("level")}
            options={COURSE_LEVEL_OPTIONS}
            onChange={(value) => set("level", value)}
          />
        </div>
      </ListIntro>

      {query.isError && (
        <p role="alert">{query.error.message || "Courses could not be loaded."}</p>
      )}
      {query.isSuccess && courses.length === 0 && (
        <p className="text-muted-foreground">
          {isFiltered
            ? "No courses match. Try another search or filter."
            : "No courses yet. Check back soon."}
        </p>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <li key={course.id}>
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        pageSize={PAGE_SIZE}
        total={result?.total ?? 0}
        isLoading={query.isPlaceholderData}
        onChange={(next) => set("page", next > 1 ? String(next) : "")}
      />
    </section>
  );
};

export default CourseList;
