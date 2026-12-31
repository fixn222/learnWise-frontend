import { useState } from "react";
import { useDelete, useList } from "@refinedev/core";
import { Megaphone } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Pager } from "@/components/pager";
import { Byline, PostDialog } from "@/components/posts";
import { SectionCard } from "@/components/section-card";
import { Button } from "@/components/ui/button";
import { useRefresh } from "@/hooks/use-refresh";
import type { Announcement } from "@/types/index.types";

const PAGE_SIZE = 10;

type AnnouncementsProps = { classId: number; canPost: boolean };

export const Announcements = ({ classId, canPost }: AnnouncementsProps) => {
  const [page, setPage] = useState(1);
  const refresh = useRefresh();
  const { mutate: remove } = useDelete();
  const { result, query } = useList<Announcement>({
    resource: `classes/${classId}/announcements`,
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
  });
  const announcements = result?.data ?? [];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Announcements</h2>
        {canPost && (
          <PostDialog
            trigger={
              <Button>
                <Megaphone /> New announcement
              </Button>
            }
            heading="New announcement"
            description="Every student in this class is notified."
            submitLabel="Post announcement"
            resource={`classes/${classId}/announcements`}
          />
        )}
      </div>
      {query.isSuccess && announcements.length === 0 && (
        <p className="text-sm text-muted-foreground">No announcements yet.</p>
      )}
      {announcements.map((post) => (
        <SectionCard key={post.id} title={post.title}>
          <Byline {...post} />
          <p className="whitespace-pre-line break-words">{post.content}</p>
          {canPost && (
            <div className="flex gap-2">
              <PostDialog
                trigger={
                  <Button variant="outline" size="sm" aria-label={`Edit ${post.title}`}>
                    Edit
                  </Button>
                }
                heading="Edit announcement"
                description="Students aren't notified again."
                submitLabel="Save announcement"
                resource="announcements"
                post={post}
              />
              <ConfirmButton
                variant="ghost"
                size="sm"
                aria-label={`Delete ${post.title}`}
                title={`Delete ${post.title}?`}
                description="Nobody will be able to read it any more."
                confirmLabel="Delete announcement"
                onConfirm={() =>
                  remove(
                    {
                      resource: "announcements",
                      id: post.id,
                      successNotification: false,
                    },
                    { onSuccess: refresh }
                  )
                }
              >
                Delete
              </ConfirmButton>
            </div>
          )}
        </SectionCard>
      ))}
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
