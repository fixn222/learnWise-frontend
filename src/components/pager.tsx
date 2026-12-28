import { useEffect } from "react";
import { Button } from "@/components/ui/button";

type PagerProps = {
  page: number;
  pageSize: number;
  total: number;
  /** The total is still the one of the previous page. */
  isLoading: boolean;
  onChange: (page: number) => void;
};

/** Previous and next buttons, shown only when there's more than one page. */
export const Pager = ({ page, pageSize, total, isLoading, onChange }: PagerProps) => {
  const pages = Math.ceil(total / pageSize);

  // Deleting the last item of a page can leave it empty.
  useEffect(() => {
    if (!isLoading && pages > 0 && page > pages) onChange(pages);
  }, [page, pages, isLoading, onChange]);

  if (pages <= 1 && page === 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-4 text-sm">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      Page {page} of {Math.max(pages, 1)}
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
};
