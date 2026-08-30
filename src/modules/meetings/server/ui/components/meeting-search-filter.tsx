import { SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { useMeetingFilters } from "@/modules/meetings/hooks/use-meetings-fliters";
import { useDebounce } from "@/hooks/use-debounce";

export const SearchFilter=()=>{
    const [filters, setFilters]=useMeetingFilters();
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
        <div className="relative">
            <SearchIcon className="size-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground"/>
            <Input
                placeholder="Filter by name"
                className="h-9 bg-white w-[200px] pl-8"
                value={localSearch}
                onChange={(e)=>setLocalSearch(e.target.value)}
            />
        </div>
    )
}