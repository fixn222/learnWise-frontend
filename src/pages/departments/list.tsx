import { useMemo, useState } from "react";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { ListIntro, SearchInput } from "@/components/list-toolbar";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { RowActions } from "@/components/row-actions";
import { Badge } from "@/components/ui/badge";
import type { Department } from "@/types/index.types";

const DepartmentsList = () => {
  const [search, setSearch] = useState("");

  const table = useTable<Department>({
    columns: useMemo<ColumnDef<Department>[]>(
      () => [
        {
          accessorKey: "code",
          header: "Code",
          size: 100,
          cell: ({ row }) => <Badge>{row.original.code}</Badge>,
        },
        { accessorKey: "name", header: "Name", size: 200 },
        { accessorKey: "description", header: "Description", size: 280 },
        { accessorKey: "subjectCount", header: "Subjects", size: 90 },
        {
          id: "actions",
          header: "Actions",
          size: 210,
          cell: ({ row }) => (
            <RowActions resource="departments" id={row.original.id} />
          ),
        },
      ],
      []
    ),
    refineCoreProps: {
      resource: "departments",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [{ field: "search", operator: "eq", value: search }],
      },
    },
  });

  return (
    <ListView>
      <Breadcrumb />
      <ListIntro
        title="Departments"
        description="Departments group the subjects you teach."
      >
        <SearchInput
          placeholder="Search by name or code"
          onSearch={(value) => {
            setSearch(value);
            table.refineCore.setCurrentPage(1);
          }}
        />
        <CreateButton />
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

export default DepartmentsList;
