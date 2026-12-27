import { useCreate, useOne } from "@refinedev/core";
import { ClipboardList, Pencil, Plus, Timer } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { GradeBadge } from "@/components/grade-badge";
import { TitleDialog } from "@/components/title-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRefresh } from "@/hooks/use-refresh";
import { formatDateTime } from "@/lib/dates";
import type { StaffWork, StudentWork, Work } from "@/types/index.types";

const pathOf = (work: Pick<Work, "kind" | "id">) =>
  `/${work.kind === "quiz" ? "quizzes" : "assignments"}/${work.id}`;

const WorkRow = ({
  work,
  children,
}: {
  work: Omit<Work, "points">;
  children: React.ReactNode;
}) => {
  const Icon = work.kind === "quiz" ? Timer : ClipboardList;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3">
      <div className="flex min-w-0 items-start gap-3">
        <Icon
          className="mt-0.5 size-5 shrink-0 text-muted-foreground"
          aria-label={work.kind === "quiz" ? "Quiz" : "Assignment"}
        />
        <div className="min-w-0">
          <Link
            to={pathOf(work)}
            className="font-medium underline-offset-4 hover:underline"
          >
            {work.title}
          </Link>
          <p className="text-sm text-muted-foreground">
            {work.dueAt
              ? `${work.kind === "quiz" ? "Closes" : "Due"} ${formatDateTime(work.dueAt)}`
              : "No due date"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </li>
  );
};

const AddWork = ({ classId, kind }: { classId: number; kind: Work["kind"] }) => {
  const navigate = useNavigate();
  const refresh = useRefresh();
  const { mutate: create } = useCreate<{ id: number }>();
  const resource = kind === "quiz" ? "quizzes" : "assignments";

  return (
    <TitleDialog
      trigger={
        <Button variant={kind === "quiz" ? "outline" : "default"}>
          <Plus /> Add {kind}
        </Button>
      }
      heading={`Add ${kind === "quiz" ? "a quiz" : "an assignment"}`}
      description="It starts as a draft. Students see it once you publish it."
      submitLabel="Create and edit"
      onSubmit={(title) =>
        create(
          {
            resource: `classes/${classId}/${resource}`,
            values: { title },
            successNotification: false,
          },
          {
            onSuccess: ({ data }) => {
              refresh();
              navigate(`/${resource}/${data.id}/edit`);
            },
          }
        )
      }
    />
  );
};

export const StaffCoursework = ({ classId }: { classId: number }) => {
  const { result, query } = useOne<{ id: number; work: StaffWork[] }>({
    resource: `classes/${classId}`,
    id: "coursework",
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Assignments and quizzes</h2>
        <div className="flex flex-wrap gap-2">
          <AddWork classId={classId} kind="assignment" />
          <AddWork classId={classId} kind="quiz" />
        </div>
      </div>
      {query.isSuccess && result?.work.length === 0 && (
        <p className="text-sm text-muted-foreground">Nothing here yet.</p>
      )}
      {result && result.work.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {result.work.map((work) => (
                <WorkRow key={work.key} work={work}>
                  {work.draft ? (
                    <Badge variant="outline">Draft</Badge>
                  ) : (
                    <Badge variant="secondary">{work.handedIn} done</Badge>
                  )}
                  {work.toMark > 0 && <Badge>{work.toMark} to mark</Badge>}
                  <Button variant="ghost" size="icon" asChild>
                    <Link to={`${pathOf(work)}/edit`} aria-label={`Edit ${work.title}`}>
                      <Pencil />
                    </Link>
                  </Button>
                </WorkRow>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </section>
  );
};

export const StudentCoursework = ({ classId }: { classId: number }) => {
  const { result, query } = useOne<{ id: number; work: StudentWork[] }>({
    resource: `classes/${classId}`,
    id: "coursework",
  });

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Assignments and quizzes</h2>
      {query.isSuccess && result?.work.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Your teacher hasn't set any work yet.
        </p>
      )}
      {result && result.work.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {result.work.map((work) => (
                <WorkRow key={work.key} work={work}>
                  <GradeBadge grade={work} points={work.points} />
                </WorkRow>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </section>
  );
};
