import { useState, type FormEvent } from "react";
import {
  useCreate,
  useDelete,
  useGetIdentity,
  useList,
  useUpdate,
} from "@refinedev/core";
import { Lock, LockOpen } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { RecordLoader } from "@/components/form-page";
import { Pager } from "@/components/pager";
import { Byline, PostDialog } from "@/components/posts";
import { ClassLink } from "@/components/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRefresh } from "@/hooks/use-refresh";
import type { Identity } from "@/lib/auth-client";
import {
  UserRole,
  type DiscussionDetails,
  type Reply,
} from "@/types/index.types";

const PAGE_SIZE = 50;

type ReplyFormProps = { discussionId: number; onPosted: () => void };

const ReplyForm = ({ discussionId, onPosted }: ReplyFormProps) => {
  const [content, setContent] = useState("");
  const { mutate, mutation } = useCreate();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    mutate(
      {
        resource: `discussions/${discussionId}/replies`,
        values: { content },
        successNotification: false,
      },
      {
        onSuccess: () => {
          setContent("");
          onPosted();
        },
      }
    );
  };

  return (
    <form className="space-y-2" onSubmit={submit}>
      <Label htmlFor="reply">Your reply</Label>
      <Textarea
        id="reply"
        rows={4}
        required
        maxLength={10_000}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <Button type="submit" disabled={mutation.isPending || !content.trim()}>
        Post reply
      </Button>
    </form>
  );
};

const DiscussionPage = ({ discussion }: { discussion: DiscussionDetails }) => {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const refresh = useRefresh();
  const { data: identity } = useGetIdentity<Identity>();
  const { mutate: remove } = useDelete();
  const { mutate: update, mutation: updating } = useUpdate();
  const { result, query } = useList<Reply>({
    resource: `discussions/${discussion.id}/replies`,
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
  });
  const replies = result?.data ?? [];
  const total = result?.total ?? 0;

  const isStaff = Boolean(identity) && identity?.role !== UserRole.STUDENT;
  const canPost = isStaff || !discussion.locked;
  const isMine = (post: { author: DiscussionDetails["author"] }) =>
    Boolean(identity) && post.author?.id === identity?.id;

  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <ClassLink {...discussion.class} tab="discussions" />
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="page-title min-w-0 break-words">{discussion.title}</h1>
          {discussion.locked && (
            <Badge variant="outline">
              <Lock /> Locked
            </Badge>
          )}
        </div>
        <Byline {...discussion} />
        <p className="whitespace-pre-line break-words">{discussion.content}</p>
        <div className="flex flex-wrap gap-2">
          {isMine(discussion) && canPost && (
            <PostDialog
              trigger={
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              }
              heading="Edit your post"
              description="It will be marked as edited."
              submitLabel="Save changes"
              resource="discussions"
              post={discussion}
            />
          )}
          {isStaff && (
            <Button
              variant="outline"
              size="sm"
              disabled={updating.isPending}
              onClick={() =>
                update(
                  {
                    resource: "discussions",
                    id: discussion.id,
                    values: { locked: !discussion.locked },
                    successNotification: false,
                  },
                  { onSuccess: refresh }
                )
              }
            >
              {discussion.locked ? <LockOpen /> : <Lock />}
              {discussion.locked ? "Unlock" : "Lock"}
            </Button>
          )}
          {(isStaff || (isMine(discussion) && canPost && total === 0)) && (
            <ConfirmButton
              variant="ghost"
              size="sm"
              title="Delete this discussion?"
              description="All its replies are deleted too, for good."
              confirmLabel="Delete discussion"
              onConfirm={() =>
                remove(
                  {
                    resource: "discussions",
                    id: discussion.id,
                    successNotification: false,
                  },
                  {
                    onSuccess: () => {
                      navigate(`/classes/show/${discussion.class.id}?tab=discussions`);
                      refresh();
                    },
                  }
                )
              }
            >
              Delete
            </ConfirmButton>
          )}
        </div>
      </header>

      <h2 className="text-xl font-bold">
        {total} {total === 1 ? "reply" : "replies"}
      </h2>
      <ul className="space-y-4">
        {replies.map((reply) => (
          <li key={reply.id}>
            <Card>
              <CardContent className="space-y-2">
                <Byline {...reply} />
                <p className="whitespace-pre-line break-words">{reply.content}</p>
                {canPost && (isMine(reply) || isStaff) && (
                  <div className="flex gap-2">
                    {isMine(reply) && (
                      <PostDialog
                        trigger={
                          <Button variant="outline" size="sm" aria-label="Edit reply">
                            Edit
                          </Button>
                        }
                        heading="Edit your reply"
                        description="It will be marked as edited."
                        submitLabel="Save changes"
                        resource="replies"
                        post={reply}
                        hasTitle={false}
                      />
                    )}
                    <ConfirmButton
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete reply by ${reply.author?.name ?? "deleted account"}`}
                      title="Delete this reply?"
                      description="It's removed for everyone."
                      confirmLabel="Delete reply"
                      onConfirm={() =>
                        remove(
                          {
                            resource: "replies",
                            id: reply.id,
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
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        isLoading={query.isPlaceholderData}
        onChange={setPage}
      />

      {identity && canPost && (
        <ReplyForm
          discussionId={discussion.id}
          onPosted={() => {
            // New replies are at the end.
            setPage(Math.ceil((total + 1) / PAGE_SIZE));
            refresh();
          }}
        />
      )}
      {!canPost && (
        <p className="text-sm text-muted-foreground">
          Your teacher locked this discussion, so you can't reply.
        </p>
      )}
    </article>
  );
};

const DiscussionShow = () => {
  const { id } = useParams();
  return (
    <RecordLoader<DiscussionDetails> resource="discussions" id={id}>
      {(discussion) => <DiscussionPage key={discussion.id} discussion={discussion} />}
    </RecordLoader>
  );
};

export default DiscussionShow;
