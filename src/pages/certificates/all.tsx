import { useMemo, useState } from "react";
import { useUpdate } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { Link } from "react-router";
import { ConfirmButton } from "@/components/confirm-button";
import { ListIntro, SearchInput } from "@/components/list-toolbar";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView } from "@/components/refine-ui/views/list-view";
import { TitleDialog } from "@/components/title-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { certificatePath } from "@/lib/certificates";
import { formatIssueDate } from "@/lib/dates";
import type { CertificateSummary } from "@/types/index.types";

const Actions = ({ certificate }: { certificate: CertificateSummary }) => {
  const { mutate, mutation } = useUpdate();
  const { code, learnerName, revokedAt } = certificate;
  const save = (values: object, message: string) =>
    mutate({
      resource: "certificates",
      id: code,
      values,
      successNotification: { type: "success", message },
    });

  return (
    <div className="flex items-center gap-2">
      <TitleDialog
        trigger={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Correct the name on ${learnerName}'s certificate`}
          >
            <Pencil />
          </Button>
        }
        heading="Correct the name"
        label="Name"
        description="This changes the certificate only, not their account."
        submitLabel="Save"
        initialTitle={learnerName}
        onSubmit={(name) => save({ learnerName: name }, "Name corrected")}
      />
      {revokedAt ? (
        <Button
          variant="outline"
          size="sm"
          disabled={mutation.isPending}
          onClick={() => save({ revoked: false }, "The certificate is valid again")}
        >
          Bring back
        </Button>
      ) : (
        <ConfirmButton
          variant="outline"
          size="sm"
          disabled={mutation.isPending}
          title={`Cancel ${learnerName}'s certificate?`}
          description="Its page will say it isn't valid, and it can't be downloaded any more. You can bring it back later."
          confirmLabel="Cancel certificate"
          onConfirm={() => save({ revoked: true }, "The certificate was cancelled")}
        >
          Cancel
        </ConfirmButton>
      )}
    </div>
  );
};

/** Every certificate, for admins. */
export const AllCertificates = () => {
  const [search, setSearch] = useState("");
  const table = useTable<CertificateSummary>({
    columns: useMemo<ColumnDef<CertificateSummary>[]>(
      () => [
        {
          accessorKey: "learnerName",
          header: "Learner",
          size: 220,
          cell: ({ row }) => (
            <div>
              <p className="font-medium">{row.original.learnerName}</p>
              <p className="text-sm text-muted-foreground">{row.original.email}</p>
            </div>
          ),
        },
        { accessorKey: "courseName", header: "Course", size: 200 },
        {
          accessorKey: "code",
          header: "Number",
          size: 190,
          cell: ({ row }) => (
            <Link
              to={certificatePath(row.original.code)}
              className="underline underline-offset-4"
            >
              {row.original.code}
            </Link>
          ),
        },
        {
          accessorKey: "issuedAt",
          header: "Issued",
          size: 170,
          cell: ({ row }) => (
            <div className="space-y-1">
              <p>{formatIssueDate(row.original.issuedAt)}</p>
              {row.original.revokedAt && <Badge variant="destructive">Cancelled</Badge>}
            </div>
          ),
        },
        {
          id: "actions",
          header: "Actions",
          size: 170,
          cell: ({ row }) => <Actions certificate={row.original} />,
        },
      ],
      []
    ),
    refineCoreProps: {
      resource: "certificates",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [{ field: "search", operator: "eq", value: search }],
      },
    },
  });
  const { setCurrentPage } = table.refineCore;

  return (
    <ListView>
      <ListIntro
        title="Certificates"
        description="Everyone who completed a course. Cancel a certificate if it was given by mistake."
      >
        <SearchInput
          placeholder="Search by name, course or number"
          onSearch={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};
