import { useOne } from "@refinedev/core";
import { Download } from "lucide-react";
import { Link } from "react-router";
import { GradeBadge } from "@/components/grade-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BACKEND_BASE_URL } from "@/constants";
import type { ClassGrades } from "@/types/index.types";

const average = (value: number | null) => (value === null ? "–" : `${value}%`);

const useGrades = (classId: number) =>
  useOne<ClassGrades>({ resource: `classes/${classId}`, id: "grades" });

const AverageNote = () => (
  <p className="text-sm text-muted-foreground">
    Averages only count graded work, and work worth more points counts for more.
  </p>
);

/** Every grade in the class, one row per student. */
export const Gradebook = ({ classId }: { classId: number }) => {
  const { result: grades } = useGrades(classId);
  if (!grades) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Gradebook</h2>
        <Button variant="outline" asChild>
          <a href={`${BACKEND_BASE_URL}classes/${classId}/grades.csv`}>
            <Download /> Export to CSV
          </a>
        </Button>
      </div>
      {grades.work.length === 0 || grades.students.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Grades appear here once the class has students and published work.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-background">Student</TableHead>
                  <TableHead>Average</TableHead>
                  {grades.work.map((work) => (
                    <TableHead key={work.key}>
                      <Link
                        to={`/${work.kind === "quiz" ? "quizzes" : "assignments"}/${work.id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {work.title}
                      </Link>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="sticky left-0 bg-background font-medium">
                      {student.name}
                    </TableCell>
                    <TableCell className="font-medium">
                      {average(student.average)}
                    </TableCell>
                    {grades.work.map((work) => (
                      <TableCell key={work.key}>
                        <GradeBadge
                          grade={student.grades[work.key]!}
                          points={work.points}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AverageNote />
        </>
      )}
    </section>
  );
};

/** A student's own grades. */
export const MyGrades = ({ classId }: { classId: number }) => {
  const { result: grades } = useGrades(classId);
  const me = grades?.students[0];
  if (!grades || !me) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">My grades</h2>
      <p>
        Average: <strong>{average(me.average)}</strong>
      </p>
      {grades.work.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Work</TableHead>
                <TableHead>Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grades.work.map((work) => (
                <TableRow key={work.key}>
                  <TableCell className="whitespace-normal">{work.title}</TableCell>
                  <TableCell>
                    <GradeBadge grade={me.grades[work.key]!} points={work.points} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <AverageNote />
    </section>
  );
};
