import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type CourseCoverProps = { bannerUrl?: string | null; className?: string };

/** The course's picture, or a plain one when it has none. */
export const CourseCover = ({ bannerUrl, className }: CourseCoverProps) =>
  bannerUrl ? (
    <img src={bannerUrl} alt="" className={cn("w-full object-cover", className)} />
  ) : (
    <div
      aria-hidden
      className={cn(
        "flex w-full items-center justify-center bg-linear-to-br from-primary/60 to-primary/10",
        className
      )}
    >
      <BookOpen className="size-10 text-foreground/60" />
    </div>
  );
