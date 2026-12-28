import { useState } from "react";
import { useList, useOne, useUpdate } from "@refinedev/core";
import {
  Award,
  BookOpen,
  ClipboardList,
  Clock,
  Megaphone,
  MessageSquare,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { Pager } from "@/components/pager";
import { SectionCard } from "@/components/section-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMarkRead } from "@/hooks/use-mark-read";
import { useRefresh } from "@/hooks/use-refresh";
import { useUnreadCount } from "@/hooks/use-unread-count";
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/index.types";

const PAGE_SIZE = 20;

const KINDS: Record<Notification["kind"], { icon: LucideIcon; path: string }> = {
  announcement: { icon: Megaphone, path: "" },
  lesson: { icon: BookOpen, path: "lessons" },
  assignment: { icon: ClipboardList, path: "assignments" },
  assignment_grade: { icon: Award, path: "assignments" },
  assignment_due: { icon: Clock, path: "assignments" },
  quiz: { icon: Timer, path: "quizzes" },
  quiz_grade: { icon: Award, path: "quizzes" },
  quiz_due: { icon: Clock, path: "quizzes" },
  discussion: { icon: MessageSquare, path: "discussions" },
  reply: { icon: MessageSquare, path: "discussions" },
};

const linkTo = ({ kind, refId, class: { id } }: Notification) =>
  kind === "announcement"
    ? `/classes/show/${id}?tab=announcements`
    : `/${KINDS[kind].path}/${refId}`;

const EmailSetting = () => {
  const refresh = useRefresh();
  const { mutate, mutation } = useUpdate();
  const { result } = useOne<{ id: string; emailSummary: boolean }>({
    resource: "settings",
    id: "notifications",
  });
  if (!result) return null;

  return (
    <SectionCard title="Email">
      <div className="flex items-center gap-3">
        <Switch
          id="email-summary"
          checked={result.emailSummary}
          disabled={mutation.isPending}
          onCheckedChange={(emailSummary) =>
            mutate(
              {
                resource: "settings",
                id: "notifications",
                values: { emailSummary },
                successNotification: {
                  type: "success",
                  message: emailSummary ? "Daily email turned on" : "Daily email turned off",
                },
              },
              { onSuccess: refresh }
            )
          }
        />
        <Label htmlFor="email-summary">
          Email me a daily summary of what I haven't read
        </Label>
      </div>
    </SectionCard>
  );
};

const Notifications = () => {
  const [page, setPage] = useState(1);
  const markRead = useMarkRead();
  const unreadCount = useUnreadCount();
  const { result, query } = useList<Notification>({
    resource: "notifications",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
  });
  const notifications = result?.data ?? [];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Notifications</h1>
        <Button
          variant="outline"
          disabled={unreadCount === 0}
          onClick={() => markRead()}
        >
          Mark all as read
        </Button>
      </div>
      {query.isSuccess && notifications.length === 0 && (
        <p className="text-muted-foreground">You're all caught up.</p>
      )}
      {notifications.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {notifications.map((item) => {
                const Icon = KINDS[item.kind].icon;
                return (
                  <li key={item.id}>
                    <Link
                      to={linkTo(item)}
                      className="flex items-start gap-3 rounded-md py-3 hover:bg-muted/50"
                      onClick={() => {
                        if (!item.readAt) markRead([item.id]);
                      }}
                    >
                      <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block break-words", !item.readAt && "font-bold")}>
                          {item.text}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {item.class.name}
                          {item.dueAt && `, due ${formatDateTime(item.dueAt)}`}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </span>
                      {!item.readAt && (
                        <span className="mt-2 size-2 shrink-0 rounded-full bg-destructive">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
      <Pager
        page={page}
        pageSize={PAGE_SIZE}
        total={result?.total ?? 0}
        isLoading={query.isPlaceholderData}
        onChange={setPage}
      />
      <EmailSetting />
    </div>
  );
};

export default Notifications;
