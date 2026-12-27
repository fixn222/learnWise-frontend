import { useMemo, useState } from "react";
import { useDelete } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import {
  FilterSelect,
  ListIntro,
  SearchInput,
} from "@/components/list-toolbar";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Question } from "@/types/index.types";
import { QuestionDialog } from "./question-dialog";
import { QUESTION_TYPES } from "./question-types";

const QuestionBank = () => {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const { mutate: remove } = useDelete();

  const table = useTable<Question>({
    columns: useMemo<ColumnDef<Question>[]>(
      () => [
        {
          accessorKey: "prompt",
          header: "Question",
          size: 400,
          cell: ({ row }) => (
            <span className="line-clamp-2 whitespace-normal">
              {row.original.prompt}
            </span>
          ),
        },
        {
          accessorKey: "type",
          header: "Type",
          size: 150,
          cell: ({ row }) => (
            <Badge variant="secondary">{QUESTION_TYPES[row.original.type]}</Badge>
          ),
        },
        { accessorKey: "points", header: "Points", size: 80 },
        {
          id: "actions",
          header: "Actions",
          size: 180,
          cell: ({ row }) => (
            <div className="flex gap-2">
              <QuestionDialog
                question={row.original}
                createPath="questions"
                trigger={
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                }
              />
              <ConfirmButton
                variant="destructive"
                size="sm"
                title="Delete this question?"
                description="Quizzes that already use it keep their own copy."
                confirmLabel="Delete question"
                onConfirm={() =>
                  remove({
                    resource: "questions",
                    id: row.original.id,
                    successNotification: {
                      type: "success",
                      message: "Question deleted",
                    },
                  })
                }
              >
                Delete
              </ConfirmButton>
            </div>
          ),
        },
      ],
      [remove]
    ),
    refineCoreProps: {
      resource: "questions",
      pagination: { pageSize: 10, mode: "server" },
      filters: {
        permanent: [
          { field: "search", operator: "eq", value: search },
          { field: "type", operator: "eq", value: type },
        ],
      },
    },
  });
  const { setCurrentPage } = table.refineCore;

  return (
    <ListView>
      <Breadcrumb />
      <ListIntro
        title="Question bank"
        description="Your own questions, ready to copy into any quiz."
      >
        <SearchInput
          placeholder="Search questions"
          onSearch={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <FilterSelect
            label="Filter by type"
            allLabel="All types"
            value={type}
            options={Object.entries(QUESTION_TYPES).map(([value, label]) => ({
              value,
              label,
            }))}
            onChange={(value) => {
              setType(value);
              setCurrentPage(1);
            }}
          />
          <QuestionDialog
            createPath="questions"
            trigger={
              <Button>
                <Plus /> Add question
              </Button>
            }
          />
        </div>
      </ListIntro>
      <DataTable table={table} />
    </ListView>
  );
};

export default QuestionBank;
