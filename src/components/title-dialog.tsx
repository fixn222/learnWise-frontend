import { useState, type ReactNode } from "react";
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

type TitleDialogProps = {
  trigger: ReactNode;
  heading: string;
  description: string;
  submitLabel: string;
  initialTitle?: string;
  label?: string;
  onSubmit: (title: string) => void;
};

/** Asks for a title or name, for creating or renaming things. */
export const TitleDialog = ({
  trigger,
  heading,
  description,
  submitLabel,
  initialTitle = "",
  label = "Title",
  onSubmit,
}: TitleDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState(initialTitle);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setTitle(initialTitle);
        setIsOpen(open);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(title.trim());
            setIsOpen(false);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="title">{label}</Label>
            <Input
              id="title"
              autoComplete="off"
              required
              minLength={2}
              maxLength={255}
              pattern=".*\S.*\S.*"
              title="At least 2 characters"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            {submitLabel}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
