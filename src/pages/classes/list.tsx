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
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { RowActions } from "@/components/row-actions";
import { CLASS_STATUS_OPTIONS } from "@/constants";
import { useCanManage } from "@/hooks/use-can-manage";
import type { Identity } from "@/lib/auth-client";
import { UserRole, type ClassDetails } from "@/types/index.types";
import { CourseStatus } from "./course-status";
import { MyCourses } from "./my-courses";

const ManageCourses = ({ isAdmin }: { isAdmin: boolean }) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const canManage = useCanManage("classes");

  const table = useTable<ClassDetails>({
    columns: useMemo<ColumnDef<ClassDetails>[]>(() => {
      const columns: ColumnDef<ClassDetails>[] = [
        {
          accessorKey: "name",
          header: "Course",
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
        { accessorKey: "teacher.name", header: "Instructor", size: 150 },
        {
          accessorKey: "studentCount",
          header: "Learners",
          size: 90,
        },
        {
          accessorKey: "status",
          header: "Status",
          size: 100,
          cell: ({ row }) => <CourseStatus course={row.original} />,
        },
      ];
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
    }, [canManage]),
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
        title="Manage courses"
        description={isAdmin ? "Every course, published or not." : "The courses you teach."}
      >
        <SearchInput
          placeholder="Search by course or subject"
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
        </div>
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

const ClassesList = () => {
  const { data: identity } = useGetIdentity<Identity>();
  if (!identity) return null;
  if (identity.role === UserRole.STUDENT) return <MyCourses />;
  return <ManageCourses isAdmin={identity.role === UserRole.ADMIN} />;
};

export default ClassesList;
