import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

/** The round badge someone earns for completing a course. */
export const CourseBadge = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "flex size-20 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-primary/50 text-primary-foreground shadow-md ring-4 ring-primary/20",
      className
    )}
  >
    <Award className="size-1/2" />
  </span>
);
