import { useState } from "react";
import { useList } from "@refinedev/core";
import { Lock, MessageSquarePlus } from "lucide-react";
import { Link } from "react-router";
import { Pager } from "@/components/pager";
import { PostDialog } from "@/components/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/dates";
import type { DiscussionSummary } from "@/types/index.types";

const PAGE_SIZE = 20;

/** The discussions of one course, the most recently active first. */
export const Discussions = ({ classId }: { classId: number }) => {
  const [page, setPage] = useState(1);
  const { result, query } = useList<DiscussionSummary>({
    resource: `classes/${classId}/discussions`,
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
  });
  const discussions = result?.data ?? [];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Discussions</h2>
        <PostDialog
          trigger={
            <Button>
              <MessageSquarePlus /> Start a discussion
            </Button>
          }
          heading="Start a discussion"
          description="Everyone in this course can read it and reply."
          submitLabel="Post"
          resource={`classes/${classId}/discussions`}
        />
      </div>
      {query.isSuccess && discussions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nothing here yet. Ask the first question.
        </p>
      )}
      {discussions.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {discussions.map((topic) => (
                <li
                  key={topic.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/discussions/${topic.id}`}
                      className="break-words font-medium underline-offset-4 hover:underline"
                    >
                      {topic.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {topic.author?.name ?? "Deleted account"}, last post{" "}
                      {formatDateTime(topic.lastPostAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {topic.locked && (
                      <Badge variant="outline">
                        <Lock /> Locked
                      </Badge>
                    )}
                    <Badge variant="secondary">
                      {topic.replyCount} {topic.replyCount === 1 ? "reply" : "replies"}
                    </Badge>
                  </div>
                </li>
              ))}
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
    </section>
  );
};
