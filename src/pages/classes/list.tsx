import { useMemo, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "react-router";
import {
  FilterSelect,
  ListIntro,
  SearchInput,
} from "@/components/list-toolbar";
import { ProgressBar } from "@/components/progress-bar";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { RowActions } from "@/components/row-actions";
import { Badge } from "@/components/ui/badge";
import { CLASS_STATUS_OPTIONS } from "@/constants";
import { useCanManage } from "@/hooks/use-can-manage";
import type { Identity } from "@/lib/auth-client";
import { UserRole, type ClassDetails } from "@/types/index.types";
import { JoinClassDialog } from "./join-dialog";

const DESCRIPTIONS: Record<UserRole, string> = {
  [UserRole.ADMIN]: "Every class in the school.",
  [UserRole.TEACHER]: "The classes you teach.",
  [UserRole.STUDENT]:
    "The classes you've joined. Ask your teacher for an invite code to join another.",
};

const ClassesList = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const { data: identity } = useGetIdentity<Identity>();
  const canManage = useCanManage("classes");
  const isStudent = identity?.role === UserRole.STUDENT;

  const table = useTable<ClassDetails>({
    columns: useMemo<ColumnDef<ClassDetails>[]>(() => {
      const columns: ColumnDef<ClassDetails>[] = [
        {
          accessorKey: "name",
          header: "Class",
          size: 220,
          cell: ({ row }) => (
            <Link
              to={`/classes/show/${row.original.id}`}
              className="font-semibold underline-offset-4 hover:underline"
            >
              {row.original.name}
            </Link>
          ),
        },
        { accessorKey: "subject.name", header: "Subject", size: 200 },
        { accessorKey: "teacher.name", header: "Teacher", size: 150 },
        {
          accessorKey: "studentCount",
          header: "Students",
          size: 90,
          cell: ({ row }) =>
            `${row.original.studentCount} / ${row.original.capacity}`,
        },
        {
          id: "progress",
          header: "Progress",
          size: 180,
          cell: ({ row }) => (
            <ProgressBar
              completed={row.original.completedCount ?? 0}
              total={row.original.lessonCount}
            />
          ),
        },
        {
          accessorKey: "status",
          header: "Status",
          size: 100,
          cell: ({ row }) => (
            <Badge
              variant={row.original.status === "active" ? "default" : "secondary"}
              className="capitalize"
            >
              {row.original.status}
            </Badge>
          ),
        },
      ];
      // Only students have progress of their own.
      if (!isStudent) columns.splice(4, 1);
      if (canManage) {
        columns.push({
          id: "actions",
          header: "Actions",
          size: 210,
          cell: ({ row }) => (
            <RowActions resource="classes" id={row.original.id} />
          ),
        });
      }
      return columns;
    }, [canManage, isStudent]),
    refineCoreProps: {
      resource: "classes",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [
          { field: "search", operator: "eq", value: search },
          { field: "status", operator: "eq", value: status },
        ],
      },
    },
  });
  const { setCurrentPage } = table.refineCore;

  return (
    <ListView>
      <Breadcrumb />
      <ListIntro
        title="Classes"
        description={identity ? DESCRIPTIONS[identity.role] : ""}
      >
        <SearchInput
          placeholder="Search by class or subject"
          onSearch={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <FilterSelect
            label="Filter by status"
            allLabel="All statuses"
            value={status}
            options={CLASS_STATUS_OPTIONS}
            onChange={(value) => {
              setStatus(value);
              setCurrentPage(1);
            }}
          />
          <CreateButton />
          {isStudent && <JoinClassDialog />}
        </div>
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

export default ClassesList;
