import type { PropsWithChildren, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SectionCardProps = PropsWithChildren<{ title: ReactNode }>;

export const SectionCard = ({ title, children }: SectionCardProps) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">{children}</CardContent>
  </Card>
);

/** Goes back to one tab of a course page. */
export const ClassLink = ({
  id,
  name,
  tab,
}: {
  id: number;
  name: string;
  tab?: string;
}) => (
  <Link
    to={`/classes/show/${id}${tab ? `?tab=${tab}` : ""}`}
    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft className="size-4" /> {name}
  </Link>
);

/** Text written in the rich text editor. */
export const RichText = ({ html }: { html: string }) =>
  html ? (
    <div
      className="lesson-content"
      // Safe to show: the API removes everything except basic formatting when saving.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  ) : null;
