import { useEffect } from "react";
import { useCreate, useGetIdentity } from "@refinedev/core";
import { ArrowLeft, FileText, ListChecks, PlayCircle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { CourseCover } from "@/components/course-cover";
import { RecordLoader } from "@/components/form-page";
import { ProgressBar } from "@/components/progress-bar";
import { SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { forgetCourse, rememberCourse } from "@/lib/return-to";
import { plural } from "@/lib/utils";
import { UserRole, type CourseDetails } from "@/types/index.types";

const EnrolButton = ({ course }: { course: CourseDetails }) => {
  const { data: identity, isLoading } = useGetIdentity<Identity | null>();
  const navigate = useNavigate();
  const refresh = useRefresh();
  const { mutate: enrol, mutation } = useCreate();
  const path = `/courses/${course.id}`;
  const classPath = `/classes/show/${course.id}`;

  // They're here now, so signing in later shouldn't bring them back again.
  useEffect(() => {
    if (identity) forgetCourse();
  }, [identity]);

  if (isLoading) return null;

  if (!identity) {
    return (
      <div className="space-y-2">
        <Button size="lg" className="w-full" asChild>
          <Link to="/register" onClick={() => rememberCourse(path)}>
            Enrol for free
          </Link>
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/login"
            onClick={() => rememberCourse(path)}
            className="font-medium text-foreground underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    );
  }
  if (course.enrolled || identity.role === UserRole.ADMIN) {
    return (
      <Button size="lg" className="w-full" asChild>
        <Link to={classPath}>
          {course.enrolled ? "Go to course" : "Manage course"}
        </Link>
      </Button>
    );
  }
  if (identity.role !== UserRole.STUDENT) return null;

  return (
    <Button
      size="lg"
      className="w-full"
      disabled={mutation.isPending}
      onClick={() =>
        enrol(
          {
            resource: `courses/${course.id}/enrolment`,
            values: {},
            successNotification: {
              type: "success",
              message: `You're enrolled in ${course.name}`,
            },
            errorNotification: (error) => ({
              type: "error",
              message: error?.message ?? "Could not enrol. Please try again.",
            }),
          },
          {
            onSuccess: () => {
              refresh();
              navigate(classPath);
            },
          }
        )
      }
    >
      {mutation.isPending ? "Enrolling..." : "Enrol for free"}
    </Button>
  );
};

const Facts = ({ course }: { course: CourseDetails }) => (
  <dl className="grid grid-cols-2 gap-4 text-sm">
    {[
      ["Level", <span className="capitalize">{course.level}</span>],
      ["Lessons", course.lessonCount],
      ...(course.quizCount > 0 ? [["Quizzes", course.quizCount]] : []),
      ["Time", course.estimatedHours ? `About ${plural(course.estimatedHours, "hour")}` : "At your own pace"],
      ["Learners", course.learnerCount],
    ].map(([label, value]) => (
      <div key={String(label)}>
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    ))}
  </dl>
);

const CoursePage = ({ course }: { course: CourseDetails }) => (
  <article className="class-view space-y-6">
    <Link
      to="/courses"
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> All courses
    </Link>

    <div className="grid items-start gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Badge variant="secondary">{course.category.name}</Badge>
        <h1 className="page-title">{course.name}</h1>
        <p className="whitespace-pre-line">{course.description}</p>
      </div>

      <Card className="gap-0 overflow-hidden py-0 lg:row-span-2">
        <CourseCover bannerUrl={course.bannerUrl} className="h-40" />
        <CardContent className="space-y-5 p-5">
          <Facts course={course} />
          {course.enrolled && course.completedAt && <Badge>Course completed</Badge>}
          {course.enrolled && (
            <ProgressBar
              completed={course.completedCount}
              total={course.lessonCount}
              passedQuizzes={course.passedQuizCount}
              quizzes={course.quizCount}
            />
          )}
          <EnrolButton course={course} />
        </CardContent>
      </Card>

      <section className="space-y-4 lg:col-span-2">
        <h2 className="text-xl font-bold">What you'll learn</h2>
        {course.modules.map((module) => (
          <SectionCard key={module.id} title={module.title}>
            <ul className="divide-y">
              {module.lessons.map((lesson) => (
                <li key={lesson.id} className="flex items-center gap-3 py-3">
                  {lesson.hasVideo ? (
                    <PlayCircle
                      className="size-5 shrink-0 text-muted-foreground"
                      aria-label="Video"
                    />
                  ) : (
                    <FileText
                      className="size-5 shrink-0 text-muted-foreground"
                      aria-label="Reading"
                    />
                  )}
                  {lesson.title}
                </li>
              ))}
              {module.quizzes.map((quiz) => (
                <li key={`quiz-${quiz.id}`} className="flex items-center gap-3 py-3">
                  <ListChecks
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-label="Quiz"
                  />
                  {quiz.title}
                </li>
              ))}
            </ul>
          </SectionCard>
        ))}
      </section>
    </div>
  </article>
);

const CourseShow = () => (
  <RecordLoader<CourseDetails>>
    {(course) => <CoursePage key={course.id} course={course} />}
  </RecordLoader>
);

export default CourseShow;
