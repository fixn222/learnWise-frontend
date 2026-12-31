import { useOne } from "@refinedev/core";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DAYS_OF_WEEK } from "@/constants";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type { CalendarMonth } from "@/types/index.types";

const pad = (value: number) => String(value).padStart(2, "0");
const monthKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
const dayKey = (date: Date) => `${monthKey(date)}-${pad(date.getDate())}`;
/** Monday is 0. */
const weekday = (date: Date) => (date.getDay() + 6) % 7;

/** Whole weeks, Monday to Sunday, that cover the month. */
const daysToShow = (first: Date) => {
  const year = first.getFullYear();
  const month = first.getMonth();
  const before = weekday(first);
  const inMonth = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((before + inMonth) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => new Date(year, month, 1 - before + i));
};

type Entry = {
  key: string;
  time: string;
  title: string;
  detail: string;
  to: string;
  isDeadline: boolean;
};

const entriesOn = (day: Date, data: CalendarMonth): Entry[] => {
  const key = dayKey(day);
  const name = DAYS_OF_WEEK[weekday(day)];
  const classNames = new Map(data.classes.map(({ id, name }) => [id, name]));

  const lessons = data.classes.flatMap((item) =>
    item.schedules
      .filter((schedule) => schedule.day === name)
      .map((schedule) => ({
        key: `class-${item.id}-${schedule.startTime}-${schedule.endTime}`,
        time: schedule.startTime,
        title: item.name,
        detail: `until ${schedule.endTime}`,
        to: `/classes/show/${item.id}`,
        isDeadline: false,
      }))
  );
  const deadlines = data.deadlines
    .filter(({ dueAt }) => dayKey(new Date(dueAt)) === key)
    .map((item) => {
      const due = new Date(item.dueAt);
      return {
        key: `${item.kind}-${item.id}`,
        time: `${pad(due.getHours())}:${pad(due.getMinutes())}`,
        title: `${item.kind === "quiz" ? "Closes" : "Due"}: ${item.title}`,
        detail: `${classNames.get(item.classId) ?? ""}${item.draft ? " (draft)" : ""}`,
        to: `/${item.kind === "quiz" ? "quizzes" : "assignments"}/${item.id}`,
        isDeadline: true,
      };
    });
  return [...lessons, ...deadlines].sort((a, b) => a.time.localeCompare(b.time));
};

const Entries = ({ entries }: { entries: Entry[] }) => (
  <ul className="space-y-1">
    {entries.map((entry) => (
      <li key={entry.key}>
        <Link
          to={entry.to}
          title={`${entry.time} ${entry.title}, ${entry.detail}`}
          className={cn(
            "block rounded px-1.5 py-1 text-xs break-words hover:underline",
            entry.isDeadline ? "bg-destructive/10" : "bg-muted"
          )}
        >
          <span className="font-medium">{entry.time}</span> {entry.title}
          <span className="block text-muted-foreground">{entry.detail}</span>
        </Link>
      </li>
    ))}
  </ul>
);

const Calendar = () => {
  const [params, setParams] = useSearchParams();
  const isMobile = useIsMobile();
  const today = new Date();
  const asked = params.get("month") ?? "";
  const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) ? asked : monthKey(today);
  const [year, number] = month.split("-").map(Number) as [number, number];
  const first = new Date(year, number - 1, 1);

  const { result, query } = useOne<CalendarMonth>({ resource: "calendar", id: month });
  const days = result
    ? daysToShow(first).map((date) => ({
        date,
        key: dayKey(date),
        isToday: dayKey(date) === dayKey(today),
        isInMonth: date.getMonth() === first.getMonth(),
        entries: entriesOn(date, result),
      }))
    : [];
  const busyDays = days.filter((day) => day.isInMonth && day.entries.length > 0);

  const goTo = (offset: number) =>
    setParams({ month: monthKey(new Date(year, number - 1 + offset, 1)) }, { replace: true });

  return (
    <div className="space-y-4 pb-8">
      <h1 className="page-title">Calendar</h1>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => goTo(-1)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next month" onClick={() => goTo(1)}>
          <ChevronRight />
        </Button>
        <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
          Today
        </Button>
        <h2 className="text-xl font-bold" aria-live="polite">
          {first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </h2>
      </div>
      {query.isLoading && <p className="text-muted-foreground">Loading...</p>}

      {result && isMobile && (
        <ol className="space-y-4">
          {busyDays.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing this month.</p>
          )}
          {busyDays.map((day) => (
            <li key={day.key} className="space-y-1">
              <h3 className="text-sm font-bold">
                {day.date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
                {day.isToday && " (today)"}
              </h3>
              <Entries entries={day.entries} />
            </li>
          ))}
        </ol>
      )}

      {result && !isMobile && (
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr>
              {DAYS_OF_WEEK.map((name) => (
                <th key={name} className="border p-2 text-left text-sm font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: days.length / 7 }, (_, week) => (
              <tr key={days[week * 7]!.key}>
                {days.slice(week * 7, week * 7 + 7).map((day) => (
                  <td
                    key={day.key}
                    className={cn("h-28 border p-1 align-top", !day.isInMonth && "opacity-50")}
                    aria-current={day.isToday ? "date" : undefined}
                  >
                    <span
                      className={cn(
                        "mb-1 inline-flex size-7 items-center justify-center rounded-full text-sm",
                        day.isToday && "bg-primary font-bold text-primary-foreground"
                      )}
                    >
                      {day.date.getDate()}
                    </span>
                    <Entries entries={day.entries} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Calendar;
