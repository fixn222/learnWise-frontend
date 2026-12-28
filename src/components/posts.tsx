import { useState, type FormEvent, type ReactNode } from "react";
import { useCreate, useUpdate } from "@refinedev/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRefresh } from "@/hooks/use-refresh";
import { formatDateTime } from "@/lib/dates";
import { UserRole, type Author } from "@/types/index.types";

type BylineProps = { author: Author; createdAt: string; editedAt: string | null };

/** Who wrote a post, and when. */
export const Byline = ({ author, createdAt, editedAt }: BylineProps) => (
  <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
    <span className="font-medium text-foreground">
      {author?.name ?? "Deleted account"}
    </span>
    {author && author.role !== UserRole.STUDENT && (
      <Badge variant="secondary" className="capitalize">
        {author.role}
      </Badge>
    )}
    <span>
      {formatDateTime(createdAt)}
      {editedAt && " (edited)"}
    </span>
  </p>
);

type PostDialogProps = {
  trigger: ReactNode;
  heading: string;
  description: string;
  submitLabel: string;
  /** Where it's saved, for example "announcements" or "classes/1/announcements". */
  resource: string;
  /** The post to edit. Without it, a new one is created. */
  post?: { id: number; title?: string; content: string };
  /** Replies have no title. */
  hasTitle?: boolean;
};

const PostForm = ({
  submitLabel,
  resource,
  post,
  hasTitle = true,
  onDone,
}: PostDialogProps & { onDone: () => void }) => {
  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const refresh = useRefresh();
  const { mutate: create, mutation: creating } = useCreate();
  const { mutate: update, mutation: updating } = useUpdate();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const values = { content, ...(hasTitle ? { title } : {}) };
    const done = {
      onSuccess: () => {
        refresh();
        onDone();
      },
    };
    if (post) {
      update({ resource, id: post.id, values, successNotification: false }, done);
    } else {
      create({ resource, values, successNotification: false }, done);
    }
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      {hasTitle && (
        <div className="space-y-2">
          <Label htmlFor="post-title">Title</Label>
          <Input
            id="post-title"
            autoComplete="off"
            required
            minLength={2}
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="post-content">Message</Label>
        <Textarea
          id="post-content"
          required
          rows={6}
          maxLength={10_000}
          className="max-h-[50dvh]"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        className="w-full"
        disabled={creating.isPending || updating.isPending}
      >
        {submitLabel}
      </Button>
    </form>
  );
};

/** Writes or edits an announcement, discussion or reply. */
export const PostDialog = (props: PostDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{props.trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.heading}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
        <PostForm {...props} onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};
