"use client";  
import { Button } from "@/components/ui/button";
import {  XCircleIcon } from "lucide-react";
import { useState } from "react";
import { PlusIcon } from "lucide-react";
import NewAgentDialog from "./NewAgentDialog";
import { SearchFilter } from "./agent-search-filter";
import { useAgentFilters } from "../../hooks/use-agents-fliters";
import { DEFAULT_PAGE } from "@/constants";

const AgentsListHeader = () => {
  const [filters , setFilters]=useAgentFilters();
    const [isOpen , setIsOpen] = useState<boolean>(false)
    const isAnyFilterModified=!!filters.search;

    const onClearFilter=()=>{
        setFilters({
            search: "",
            page: DEFAULT_PAGE,
        });
    }
  return (
    <>
    <NewAgentDialog 
    open={isOpen} onOpenChange={setIsOpen}/>
    <div className="py-4 px-4 md:px-8 flex flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <h5 className="text-xl font-medium">My agents</h5>
      <Button onClick={()=>{setIsOpen(true)}}>
      <PlusIcon/>
         New Agents
      </Button>
         </div>
         <div className="flex items-center gap-x-2 p-1">
         <SearchFilter/>
         {isAnyFilterModified && (
          <Button variant='outline' size="sm" onClick={onClearFilter}>
             <XCircleIcon/>
          </Button>
         )}
         </div>
    </div>
  </>
  )
}

export default AgentsListHeader
