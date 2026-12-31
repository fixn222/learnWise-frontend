import type { PropsWithChildren } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

type SearchInputProps = {
  placeholder: string;
  defaultValue?: string;
  onSearch: (value: string) => void;
};

/** Search box that waits for a pause in typing before searching. */
export const SearchInput = ({
  placeholder,
  defaultValue,
  onSearch,
}: SearchInputProps) => {
  const search = useDebouncedCallback(onSearch);

  return (
    <div className="search-field">
      <Search className="search-icon" />
      <Input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        defaultValue={defaultValue}
        className="w-full pl-10"
        onChange={(e) => search(e.target.value.trim())}
      />
    </div>
  );
};

type FilterSelectProps = {
  label: string;
  allLabel: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** Dropdown filter. An empty string means "no filter". */
export const FilterSelect = ({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps) => (
  <Select
    value={value || "all"}
    onValueChange={(next) => onChange(next === "all" ? "" : next)}
  >
    <SelectTrigger aria-label={label}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">{allLabel}</SelectItem>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

type ListIntroProps = PropsWithChildren<{ title: string; description: string }>;

/** Page title and description, with search, filters and buttons beside them. */
export const ListIntro = ({ title, description, children }: ListIntroProps) => (
  <>
    <h1 className="page-title">{title}</h1>
    <div className="intro-row">
      <p>{description}</p>
      <div className="actions-row">{children}</div>
    </div>
  </>
);
