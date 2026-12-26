import { useMemo, useState } from "react";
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
import { ROLE_OPTIONS } from "@/constants";
import type { User } from "@/types/index.types";

const UsersList = () => {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const table = useTable<User>({
    columns: useMemo<ColumnDef<User>[]>(
      () => [
        { accessorKey: "name", header: "Name", size: 180 },
        { accessorKey: "email", header: "Email", size: 240 },
        {
          accessorKey: "role",
          header: "Role",
          size: 100,
          cell: ({ row }) => (
            <Badge variant="secondary" className="capitalize">
              {row.original.role}
            </Badge>
          ),
        },
        {
          accessorKey: "emailVerified",
          header: "Email verified",
          size: 120,
          cell: ({ row }) => (row.original.emailVerified ? "Yes" : "Not yet"),
        },
        {
          id: "actions",
          header: "Actions",
          size: 210,
          cell: ({ row }) => (
            <RowActions resource="users" id={row.original.id} />
          ),
        },
      ],
      []
    ),
    refineCoreProps: {
      resource: "users",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [
          { field: "search", operator: "eq", value: search },
          { field: "role", operator: "eq", value: role },
        ],
      },
    },
  });
  const { setCurrentPage } = table.refineCore;

  return (
    <ListView>
      <Breadcrumb />
      <ListIntro
        title="Users"
        description="Invite people and choose what they can do."
      >
        <SearchInput
          placeholder="Search by name or email"
          onSearch={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <FilterSelect
            label="Filter by role"
            allLabel="All roles"
            value={role}
            options={ROLE_OPTIONS}
            onChange={(value) => {
              setRole(value);
              setCurrentPage(1);
            }}
          />
          <CreateButton>Invite user</CreateButton>
        </div>
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

export default UsersList;
