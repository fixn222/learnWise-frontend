import { useMemo, useState } from "react";
import { useList } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import {
  FilterSelect,
  ListIntro,
  SearchInput,
} from "@/components/list-toolbar";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { RowActions } from "@/components/row-actions";
import { Badge } from "@/components/ui/badge";
import { useCanManage } from "@/hooks/use-can-manage";
import type { Department, Subject } from "@/types/index.types";

const SubjectsList = () => {
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const canManage = useCanManage("subjects");

  const { result: departments } = useList<Department>({
    resource: "departments",
    pagination: { pageSize: 100 },
  });

  const table = useTable<Subject>({
    columns: useMemo<ColumnDef<Subject>[]>(() => {
      const columns: ColumnDef<Subject>[] = [
        {
          accessorKey: "code",
          header: "Code",
          size: 100,
          cell: ({ row }) => <Badge>{row.original.code}</Badge>,
        },
        { accessorKey: "name", header: "Name", size: 200 },
        {
          accessorKey: "department.name",
          header: "Department",
          size: 180,
          cell: ({ row }) => (
            <Badge variant="secondary">{row.original.department?.name}</Badge>
          ),
        },
        {
          accessorKey: "description",
          header: "Description",
          size: 280,
          cell: ({ row }) => (
            <span className="line-clamp-2 whitespace-normal">
              {row.original.description}
            </span>
          ),
        },
      ];
      if (canManage) {
        columns.push({
          id: "actions",
          header: "Actions",
          size: 210,
          cell: ({ row }) => (
            <RowActions resource="subjects" id={row.original.id} />
          ),
        });
      }
      return columns;
    }, [canManage]),
    refineCoreProps: {
      resource: "subjects",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [
          { field: "search", operator: "eq", value: search },
          { field: "departmentId", operator: "eq", value: departmentId },
        ],
      },
    },
  });
  const { setCurrentPage } = table.refineCore;

  return (
    <ListView>
      <Breadcrumb />
      <ListIntro
        title="Subjects"
        description="Everything taught, by department."
      >
        <SearchInput
          placeholder="Search by name or code"
          onSearch={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <FilterSelect
            label="Filter by department"
            allLabel="All departments"
            value={departmentId}
            options={(departments?.data ?? []).map((d) => ({
              value: String(d.id),
              label: d.name,
            }))}
            onChange={(value) => {
              setDepartmentId(value);
              setCurrentPage(1);
            }}
          />
          <CreateButton />
        </div>
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

export default SubjectsList;
