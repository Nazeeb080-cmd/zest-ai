import { SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { useAgentFilters } from "../../hooks/use-agents-fliters";
import { useDebounce } from "@/hooks/use-debounce";

export const SearchFilter=()=>{
    const [filters, setFilters]=useAgentFilters();
    const [localSearch, setLocalSearch] = useState(filters.search || "");

    // Debounce the local search value
    const debouncedSearch = useDebounce(localSearch, 1000);

    // Update filters when debounced value changes
    useEffect(() => {
        if (debouncedSearch !== filters.search) {
            setFilters({ search: debouncedSearch });
        }
    }, [debouncedSearch, filters.search, setFilters]);

    // Sync local search with filters immediately when filters change
    useEffect(() => {
        if (filters.search !== localSearch) {
            setLocalSearch(filters.search || "");
        }
    }, [filters.search]);

    return (
        <div className="relative max-w-xs">
            <SearchIcon className="absolute left-3 size-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
                placeholder="Filter by name"
                className="h-9 bg-white pl-10 w-full"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
            />
        </div>
    )
}