import { useMemo, useState } from "react";
import {
  useDelete,
  useGetIdentity,
  useInvalidate,
  useUpdate,
} from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { plural } from "@/lib/utils";
import {
  UserRole,
  type ClassDetails,
  type EnrolledStudent,
} from "@/types/index.types";
import { Discussions } from "@/pages/discussions/list";
import { Announcements } from "./announcements";
import { CourseStatus } from "./course-status";
import { StaffLessons, StudentLessons } from "./lessons-section";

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
              description="They'll lose access to this course. Their progress is kept, and they can enrol again while it's published."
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
        <h2 className="text-xl font-bold">Learners</h2>
        <SearchInput
          placeholder="Search learners"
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
          : "Your progress is kept, but this course is hidden, so you can't enrol again for now."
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
      description="This removes the course, its lessons, quizzes and discussions, and everyone's progress for good. Certificates people earned stay valid. To keep its records, edit it and set the status to Archived."
      confirmLabel="Delete course"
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
    announcements: "Announcements",
    discussions: "Discussions",
    ...(isStudent ? {} : { students: "Learners" }),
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
      <TabsContent value="announcements">
        <Announcements classId={id} canPost={!isStudent} />
      </TabsContent>
      <TabsContent value="discussions">
        <Discussions classId={id} />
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

      <Card>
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
