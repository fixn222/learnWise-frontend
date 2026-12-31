import { useState } from "react";
import { useCreate, useInvalidate } from "@refinedev/core";
import { useNavigate } from "react-router";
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

export const JoinClassDialog = () => {
  const [inviteCode, setInviteCode] = useState("");
  const navigate = useNavigate();
  const invalidate = useInvalidate();
  const { mutate: join, mutation } = useCreate<{ id: number; name: string }>();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    join(
      {
        resource: "classes/join",
        values: { inviteCode },
        successNotification: (data) => ({
          type: "success",
          message: `You joined ${data?.data.name}`,
        }),
        errorNotification: (error) => ({
          type: "error",
          message: error?.message ?? "Could not join that class",
        }),
      },
      {
        onSuccess: ({ data }) => {
          invalidate({ resource: "classes", invalidates: ["all"] });
          navigate(`/classes/show/${data.id}`);
        },
      }
    );
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Use an invite code</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join a class</DialogTitle>
          <DialogDescription>
            Enter the invite code your teacher gave you.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="inviteCode">Invite code</Label>
            <Input
              id="inviteCode"
              autoComplete="off"
              autoCapitalize="characters"
              className="font-mono uppercase tracking-widest"
              maxLength={20}
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? "Joining..." : "Join class"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
