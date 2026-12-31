import { useMemo, useState } from "react";
import {
  useCreate,
  useDelete,
  useGetIdentity,
  useInvalidate,
  useNotification,
  useUpdate,
} from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { Copy, RefreshCw } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { RecordLoader } from "@/components/form-page";
import { SearchInput } from "@/components/list-toolbar";
import { ProgressBar } from "@/components/progress-bar";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ShowView } from "@/components/refine-ui/views/show-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DAYS_OF_WEEK } from "@/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { plural } from "@/lib/utils";
import {
  UserRole,
  type ClassDetails,
  type EnrolledStudent,
  type Schedule,
} from "@/types/index.types";
import { Discussions } from "@/pages/discussions/list";
import { Announcements } from "./announcements";
import { CourseStatus } from "./course-status";
import { StaffCoursework, StudentCoursework } from "./coursework";
import { Gradebook, MyGrades } from "./gradebook";
import { StaffLessons, StudentLessons } from "./lessons-section";

const WeeklySchedule = ({ schedules }: { schedules: Schedule[] }) => {
  const sorted = [...schedules].sort(
    (a, b) =>
      DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day) ||
      a.startTime.localeCompare(b.startTime)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly schedule</CardTitle>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">No times set yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {sorted.map((s) => (
              <li
                key={`${s.day}-${s.startTime}-${s.endTime}`}
                className="flex justify-between gap-4"
              >
                <span className="font-medium">{s.day}</span>
                <span>
                  {s.startTime} – {s.endTime}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

const InviteCode = ({ id, code }: { id: number; code: string }) => {
  const { open } = useNotification();
  const invalidate = useInvalidate();
  const { mutate: replaceCode, mutation } = useCreate();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      open?.({ type: "success", message: "Invite code copied" });
    } catch {
      open?.({ type: "error", message: "Couldn't copy. Select the code instead." });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite code</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-mono text-2xl font-bold tracking-widest">{code}</p>
        <p className="text-sm text-muted-foreground">
          Learners choose &quot;Use an invite code&quot; on their My courses page and enter this code.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={copy}>
            <Copy /> Copy
          </Button>
          <ConfirmButton
            variant="outline"
            size="sm"
            disabled={mutation.isPending}
            title="Replace the invite code?"
            description="The current code will stop working. Students already in the class stay in it."
            confirmLabel="Replace code"
            onConfirm={() =>
              replaceCode(
                {
                  resource: `classes/${id}/invite-code`,
                  values: {},
                  successNotification: {
                    type: "success",
                    message: "New invite code ready",
                  },
                },
                {
                  onSuccess: () =>
                    invalidate({ resource: "classes", invalidates: ["all"] }),
                }
              )
            }
          >
            <RefreshCw /> Replace
          </ConfirmButton>
        </div>
      </CardContent>
    </Card>
  );
};

const Roster = ({
  classId,
  lessonCount,
  quizCount,
}: {
  classId: number;
  lessonCount: number;
  quizCount: number;
}) => {
  const resource = `classes/${classId}/students`;
  const [search, setSearch] = useState("");
  const invalidate = useInvalidate();
  const { mutate: remove } = useDelete();

  const table = useTable<EnrolledStudent>({
    columns: useMemo<ColumnDef<EnrolledStudent>[]>(
      () => [
        { accessorKey: "name", header: "Name", size: 200 },
        { accessorKey: "email", header: "Email", size: 260 },
        {
          accessorKey: "completedCount",
          header: "Progress",
          size: 180,
          cell: ({ row }) => (
            <div className="space-y-1">
              {row.original.completedAt && <Badge>Completed</Badge>}
              <ProgressBar
                completed={row.original.completedCount}
                total={lessonCount}
                passedQuizzes={row.original.passedQuizCount}
                quizzes={quizCount}
              />
            </div>
          ),
        },
        {
          id: "actions",
          header: "Actions",
          size: 120,
          cell: ({ row }) => (
            <ConfirmButton
              variant="outline"
              size="sm"
              title={`Remove ${row.original.name}?`}
              description="They'll lose access to this class. They can rejoin with the invite code."
              confirmLabel="Remove"
              onConfirm={() =>
                remove(
                  {
                    resource,
                    id: row.original.id,
                    successNotification: {
                      type: "success",
                      message: `${row.original.name} was removed`,
                    },
                  },
                  {
                    onSuccess: () =>
                      invalidate({ resource: "classes", invalidates: ["all"] }),
                  }
                )
              }
            >
              Remove
            </ConfirmButton>
          ),
        },
      ],
      [invalidate, lessonCount, quizCount, remove, resource]
    ),
    refineCoreProps: {
      resource,
      syncWithLocation: false,
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [{ field: "search", operator: "eq", value: search }],
      },
    },
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Students</h2>
        <SearchInput
          placeholder="Search students"
          onSearch={(value) => {
            setSearch(value);
            table.refineCore.setCurrentPage(1);
          }}
        />
      </div>
      <DataTable table={table} />
    </section>
  );
};

const LeaveButton = ({
  record,
  studentId,
}: {
  record: ClassDetails;
  studentId: string;
}) => {
  const navigate = useNavigate();
  const invalidate = useInvalidate();
  const { mutate: leave, mutation } = useDelete();

  return (
    <ConfirmButton
      variant="outline"
      disabled={mutation.isPending}
      title={`Leave ${record.name}?`}
      description={
        record.publishedAt
          ? "Your progress is kept, and you can enrol again at any time."
          : "You'll need the invite code to join again."
      }
      confirmLabel="Leave course"
      onConfirm={() =>
        leave(
          {
            resource: `classes/${record.id}/students`,
            id: studentId,
            successNotification: {
              type: "success",
              message: `You left ${record.name}`,
            },
          },
          {
            onSuccess: () => {
              navigate("/classes");
              invalidate({ resource: "classes", invalidates: ["list"] });
            },
          }
        )
      }
    >
      Leave course
    </ConfirmButton>
  );
};

const PublishButton = ({ record }: { record: ClassDetails }) => {
  const refresh = useRefresh();
  const { mutate: update, mutation } = useUpdate();
  const isPublished = Boolean(record.publishedAt);

  return (
    <Button
      type="button"
      variant={isPublished ? "outline" : "default"}
      disabled={mutation.isPending}
      onClick={() =>
        update(
          {
            resource: "classes",
            id: record.id,
            values: { published: !isPublished },
            successNotification: {
              type: "success",
              message: isPublished
                ? `${record.name} is hidden. People who joined can still use it.`
                : `Everyone can now find ${record.name}`,
            },
            errorNotification: (error) => ({
              type: "error",
              message: error?.message ?? "Could not change the course",
            }),
          },
          { onSuccess: refresh }
        )
      }
    >
      {isPublished ? "Hide course" : "Publish course"}
    </Button>
  );
};

const DeleteClassButton = ({ record }: { record: ClassDetails }) => {
  const navigate = useNavigate();
  const { mutate: deleteClass, mutation } = useDelete();

  return (
    <ConfirmButton
      variant="destructive"
      disabled={mutation.isPending}
      title={`Delete ${record.name}?`}
      description="This removes the class, its lessons, assignments, quizzes, grades and discussions, and everyone's enrollment for good. To keep its records, edit it and set the status to Archived."
      confirmLabel="Delete class"
      onConfirm={() =>
        deleteClass(
          { resource: "classes", id: record.id },
          { onSuccess: () => navigate("/classes") }
        )
      }
    >
      Delete
    </ConfirmButton>
  );
};

const ClassTabs = ({
  record,
  isStudent,
}: {
  record: ClassDetails;
  isStudent: boolean;
}) => {
  // In the address, so links and the back button return to the same tab.
  const [params, setParams] = useSearchParams();
  const tabs = {
    lessons: "Lessons",
    work: "Assignments and quizzes",
    announcements: "Announcements",
    discussions: "Discussions",
    grades: "Grades",
    ...(isStudent ? {} : { students: "Students" }),
  };
  const requested = params.get("tab") ?? "";
  const { id } = record;

  return (
    <Tabs
      value={requested in tabs ? requested : "lessons"}
      onValueChange={(tab) => setParams({ tab }, { replace: true })}
      className="gap-4"
    >
      <TabsList className="h-auto flex-wrap justify-start">
        {Object.entries(tabs).map(([value, label]) => (
          <TabsTrigger key={value} value={value} className="flex-none px-3 py-1.5">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="lessons">
        {isStudent ? <StudentLessons classId={id} /> : <StaffLessons classId={id} />}
      </TabsContent>
      <TabsContent value="work">
        {isStudent ? (
          <StudentCoursework classId={id} />
        ) : (
          <StaffCoursework classId={id} />
        )}
      </TabsContent>
      <TabsContent value="announcements">
        <Announcements classId={id} canPost={!isStudent} />
      </TabsContent>
      <TabsContent value="discussions">
        <Discussions classId={id} />
      </TabsContent>
      <TabsContent value="grades">
        {isStudent ? <MyGrades classId={id} /> : <Gradebook classId={id} />}
      </TabsContent>
      {!isStudent && (
        <TabsContent value="students">
          <Roster
            classId={id}
            lessonCount={record.lessonCount}
            quizCount={record.quizCount}
          />
        </TabsContent>
      )}
    </Tabs>
  );
};

const ClassPage = ({ record }: { record: ClassDetails }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isStudent = identity?.role === UserRole.STUDENT;

  return (
    <ShowView className="class-view">
      <Breadcrumb />

      {record.bannerUrl && (
        <img
          src={record.bannerUrl}
          alt=""
          className="aspect-5/1 w-full rounded-xl object-cover shadow-md"
        />
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <h1 className="page-title">{record.name}</h1>
          <div className="flex flex-wrap gap-2">
            {!isStudent && <CourseStatus course={record} />}
            <Badge variant="outline" className="capitalize">
              {record.level}
            </Badge>
            <Badge variant="outline">
              {plural(record.studentCount, "learner")}
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <EditButton
            resource="classes"
            recordItemId={record.id}
            variant="outline"
          />
          {identity?.role === UserRole.ADMIN && (
            <>
              <PublishButton record={record} />
              <DeleteClassButton record={record} />
            </>
          )}
          {isStudent && (
            <LeaveButton record={record} studentId={identity.id} />
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>About this course</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="whitespace-pre-line text-sm">{record.description}</p>
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Instructor</dt>
                <dd className="font-medium">{record.teacher?.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Subject</dt>
                <dd className="font-medium">
                  {record.subject?.name} ({record.subject?.code})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Department</dt>
                <dd className="font-medium">{record.department?.name}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {record.schedules.length > 0 && (
            <WeeklySchedule schedules={record.schedules} />
          )}
          {record.inviteCode && (
            <InviteCode id={record.id} code={record.inviteCode} />
          )}
        </div>
      </div>

      {identity && <ClassTabs record={record} isStudent={isStudent} />}
    </ShowView>
  );
};

const ClassShow = () => (
  <RecordLoader<ClassDetails>>
    {(record) => <ClassPage key={record.id} record={record} />}
  </RecordLoader>
);

export default ClassShow;
