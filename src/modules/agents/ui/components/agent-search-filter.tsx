"use client";

import { SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { useAgentFilters } from "../../hooks/use-agents-fliters";
import { useDebounce } from "@/hooks/use-debounce";

export const SearchFilter = () => {
  const [filters, setFilters] = useAgentFilters();
  const [localSearch, setLocalSearch] = useState(filters.search || "");
  const debouncedSearch = useDebounce(localSearch, 300);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilters({ search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch, filters.search, setFilters]);

  useEffect(() => {
    if (filters.search !== localSearch) setLocalSearch(filters.search || "");
  }, [filters.search]);

  return (
    <label className="relative block w-full sm:w-72">
      <span className="sr-only">Search agents by name</span>
      <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search agents"
        className="h-10 bg-background pl-10"
        value={localSearch}
        onChange={(event) => setLocalSearch(event.target.value)}
      />
    </label>
  );
};
