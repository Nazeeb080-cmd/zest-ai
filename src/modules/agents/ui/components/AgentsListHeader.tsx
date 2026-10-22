"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchFilter } from "./agent-search-filter";
import { useAgentFilters } from "../../hooks/use-agents-fliters";

interface Props {
  onClear: () => void;
  resultCount: number;
}

export const AgentsListHeader = ({ onClear, resultCount }: Props) => {
  const [filters] = useAgentFilters();
  const isSearching = Boolean(filters.search?.trim());

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex w-full items-center gap-2 sm:w-auto">
        <SearchFilter />
        {isSearching && (
          <Button variant="outline" size="icon" onClick={onClear} aria-label="Clear search" title="Clear search">
            <X className="size-4" />
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground sm:text-right">
        {isSearching ? `${resultCount} matching ${resultCount === 1 ? "agent" : "agents"}` : `${resultCount} ${resultCount === 1 ? "agent" : "agents"} total`}
      </p>
    </div>
  );
};

