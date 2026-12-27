import type { PropsWithChildren, ReactNode } from "react";
import {
  useBack,
  useOne,
  useResourceParams,
  type BaseKey,
  type BaseRecord,
  type HttpError,
} from "@refinedev/core";
import { Loader2 } from "lucide-react";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { CreateView } from "@/components/refine-ui/views/create-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type FormPageProps = PropsWithChildren<{ title: string; description: string }>;

/** Layout shared by the create and edit pages. */
export const FormPage = ({ title, description, children }: FormPageProps) => {
  const back = useBack();

  return (
    <CreateView className="class-view">
      <Breadcrumb />
      <h1 className="page-title">{title}</h1>
      <div className="intro-row">
        <p>{description}</p>
        <Button type="button" variant="outline" onClick={() => back()}>
          Go Back
        </Button>
      </div>
      <Separator />
      <Card className="class-form-card my-4">
        <CardContent>{children}</CardContent>
      </Card>
    </CreateView>
  );
};

type SubmitButtonProps = {
  isSubmitting: boolean;
  label: string;
  disabled?: boolean;
};

export const SubmitButton = ({
  isSubmitting,
  label,
  disabled = false,
}: SubmitButtonProps) => (
  <Button
    type="submit"
    size="lg"
    className="w-full"
    disabled={isSubmitting || disabled}
  >
    {isSubmitting && <Loader2 className="animate-spin" />}
    {isSubmitting ? "Saving..." : label}
  </Button>
);

type RecordLoaderProps<T> = {
  /** Both default to what the URL points at. */
  resource?: string;
  id?: BaseKey;
  children: (record: T) => ReactNode;
};

/** Loads a record before showing a page or edit form for it. */
export const RecordLoader = <T extends BaseRecord>({
  resource: resourceName,
  id: recordId,
  children,
}: RecordLoaderProps<T>) => {
  const { id, resource } = useResourceParams();
  const { result, query } = useOne<T, HttpError>({
    resource: resourceName ?? resource?.name,
    id: recordId ?? id,
    errorNotification: false,
  });

  if (query.isLoading) {
    return <Loader2 className="mx-auto mt-12 animate-spin" aria-label="Loading" />;
  }
  if (!result) {
    return <p>{query.error?.message ?? "That page could not be found."}</p>;
  }
  return <>{children(result)}</>;
};
