import { useEffect, useState } from "react";
import {
  useCreate,
  useGetIdentity,
  useList,
  useUpdate,
  useWarnAboutChange,
} from "@refinedev/core";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { FileList, FileManager } from "@/components/files";
import { RecordLoader } from "@/components/form-page";
import { GradeBadge } from "@/components/grade-badge";
import { ClassLink, RichText, SectionCard } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import { formatDateTime } from "@/lib/dates";
import {
  UserRole,
  type AssignmentDetails,
  type StudentSubmission,
} from "@/types/index.types";

/** The student's side: write, attach files, hand in, and see the grade. */
const MyWork = ({ assignment }: { assignment: AssignmentDetails }) => {
  const submission = assignment.submission;
  const [content, setContent] = useState(submission?.content ?? "");
  const refresh = useRefresh();
  const { mutate: update, mutation } = useUpdate();
  const { mutate: takeBack, mutation: takingBack } = useCreate();

  // Asks before leaving the page with text that isn't saved.
  const { setWarnWhen } = useWarnAboutChange();
  const isUnsaved = content !== (submission?.content ?? "");
  useEffect(() => {
    setWarnWhen(isUnsaved);
    return () => setWarnWhen(false);
  }, [isUnsaved, setWarnWhen]);

  if (submission && (submission.submittedAt || submission.grade !== null)) {
    const isGraded = submission.grade !== null;
    return (
      <SectionCard title="Your work">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {submission.submittedAt
            ? `Handed in ${formatDateTime(submission.submittedAt)}`
            : "Not handed in"}
          {submission.late && <Badge variant="outline">Late</Badge>}
          {!isGraded && <Badge variant="secondary">Waiting for marking</Badge>}
        </div>
        {isGraded && (
          <div className="space-y-2 rounded-md border p-4">
            <p className="text-lg font-bold">
              Grade: {submission.grade} / {assignment.points}
            </p>
            {submission.feedback && (
              <p className="whitespace-pre-line">{submission.feedback}</p>
            )}
          </div>
        )}
        {submission.content && (
          <p className="whitespace-pre-line break-words">{submission.content}</p>
        )}
        <FileList files={submission.files} resource="submission-files" />
        {!isGraded && (
          <ConfirmButton
            variant="outline"
            disabled={takingBack.isPending}
            title="Take back your work?"
            description="You can change it, but you have to hand it in again. If the due date has passed by then, it will be marked as late."
            confirmLabel="Take it back"
            onConfirm={() =>
              takeBack(
                {
                  resource: `assignments/${assignment.id}/submission/take-back`,
                  values: {},
                  successNotification: false,
                },
                { onSuccess: refresh }
              )
            }
          >
            Change my work
          </ConfirmButton>
        )}
      </SectionCard>
    );
  }

  const save = (handIn: boolean) =>
    update(
      {
        resource: `assignments/${assignment.id}`,
        id: "submission",
        values: { content, handIn },
        successNotification: {
          type: "success",
          message: handIn ? "Your work was handed in" : "Draft saved",
        },
      },
      { onSuccess: refresh }
    );

  return (
    <SectionCard title="Your work">
      <div className="space-y-2">
        <Label htmlFor="content">Your answer</Label>
        <Textarea
          id="content"
          rows={8}
          maxLength={50_000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <FileManager
        files={submission?.files ?? []}
        resource="submission-files"
        uploadPath={`assignments/${assignment.id}/submission/files`}
      />
      <div className="flex flex-wrap gap-2">
        <Button disabled={mutation.isPending} onClick={() => save(true)}>
          Hand in
        </Button>
        <Button
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => save(false)}
        >
          Save draft
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Your teacher can't see your work until you hand it in.
      </p>
    </SectionCard>
  );
};

const GradeForm = ({
  assignment,
  student,
  onDone,
}: {
  assignment: AssignmentDetails;
  student: StudentSubmission;
  onDone: () => void;
}) => {
  const [grade, setGrade] = useState(student.grade?.toString() ?? "");
  const [feedback, setFeedback] = useState(student.feedback);
  const refresh = useRefresh();
  const { mutate, mutation } = useUpdate();

  return (
    <form
      className="space-y-4 border-t pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutate(
          {
            resource: `assignments/${assignment.id}/grades`,
            id: student.id,
            values: { grade: grade === "" ? null : Number(grade), feedback },
            successNotification: {
              type: "success",
              message:
                grade === ""
                  ? `${student.name}'s grade was removed`
                  : `${student.name} was graded`,
            },
          },
          {
            onSuccess: () => {
              refresh();
              onDone();
            },
          }
        );
      }}
    >
      {student.content && (
        <p className="whitespace-pre-line break-words rounded-md bg-muted p-4">
          {student.content}
        </p>
      )}
      <FileList files={student.files} resource="submission-files" />
      {!student.submittedAt && (
        <p className="text-sm text-muted-foreground">
          Nothing handed in. You can still give a grade, for example zero or for
          work done on paper.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="grade">Grade out of {assignment.points}</Label>
        <Input
          id="grade"
          type="number"
          min={0}
          max={assignment.points}
          step="0.01"
          className="max-w-32"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        />
        {student.grade !== null && (
          <p className="text-sm text-muted-foreground">
            Empty this to remove the grade, so the student can change their work.
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="feedback">Feedback</Label>
        <Textarea
          id="feedback"
          maxLength={10_000}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        Save grade
      </Button>
    </form>
  );
};

/** The teacher's side: everyone in the class, with what they handed in. */
const Submissions = ({ assignment }: { assignment: AssignmentDetails }) => {
  const [openId, setOpenId] = useState("");
  const { result, query } = useList<StudentSubmission>({
    resource: `assignments/${assignment.id}/submissions`,
    pagination: { mode: "off" },
  });
  const students = result?.data ?? [];

  return (
    <SectionCard title="Students' work">
      {query.isSuccess && students.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nobody has joined this class yet.
        </p>
      )}
      <ul className="divide-y">
        {students.map((student) => (
          <li key={student.id} className="space-y-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{student.name}</p>
                <p className="text-sm text-muted-foreground">
                  {student.submittedAt
                    ? `Handed in ${formatDateTime(student.submittedAt)}`
                    : "Not handed in"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {(student.submittedAt || student.grade !== null) && (
                  <GradeBadge
                    points={assignment.points}
                    grade={{
                      status: student.grade === null ? "submitted" : "graded",
                      score: student.grade,
                      late: student.late,
                    }}
                  />
                )}
                <Button
                  variant="outline"
                  size="sm"
                  aria-expanded={openId === student.id}
                  aria-label={`Grade ${student.name}`}
                  onClick={() => setOpenId(openId === student.id ? "" : student.id)}
                >
                  {openId === student.id ? "Close" : "Grade"}
                </Button>
              </div>
            </div>
            {openId === student.id && (
              <GradeForm
                assignment={assignment}
                student={student}
                onDone={() => setOpenId("")}
              />
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
};

const AssignmentPage = ({ assignment }: { assignment: AssignmentDetails }) => {
  const { data: identity } = useGetIdentity<Identity>();
  const isStudent = identity?.role === UserRole.STUDENT;
  const isPublished = assignment.status === "published";

  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <ClassLink {...assignment.class} tab="work" />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="page-title">{assignment.title}</h1>
          <p className="text-sm text-muted-foreground">
            {assignment.points} points
            {assignment.dueAt && `, due ${formatDateTime(assignment.dueAt)}`}
          </p>
          {!isPublished && (
            <Badge variant="outline">Draft: students can't see this yet</Badge>
          )}
        </div>
        {identity && !isStudent && (
          <Button variant="outline" asChild>
            <Link to={`/assignments/${assignment.id}/edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
        )}
      </header>

      <RichText html={assignment.instructions} />
      {assignment.files.length > 0 && (
        <SectionCard title="Files">
          <FileList files={assignment.files} resource="assignment-files" />
        </SectionCard>
      )}

      {isStudent && (
        // Starts fresh after handing in or taking back, but not after adding a file.
        <MyWork
          key={assignment.submission?.submittedAt ?? "draft"}
          assignment={assignment}
        />
      )}
      {identity && !isStudent && isPublished && (
        <Submissions assignment={assignment} />
      )}
    </article>
  );
};

const AssignmentShow = () => {
  const { id } = useParams();
  return (
    <RecordLoader<AssignmentDetails> resource="assignments" id={id}>
      {(assignment) => <AssignmentPage key={assignment.id} assignment={assignment} />}
    </RecordLoader>
  );
};

export default AssignmentShow;
