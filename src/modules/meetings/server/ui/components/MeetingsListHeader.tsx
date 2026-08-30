"use client";

import { PlusIcon, XCircleIcon } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScrollBar } from "@/components/ui/scroll-area";
import { useState } from "react";
import NewMeetingDialog from "./NewMeetingDialog";
import { Button } from "@/components/ui/button";
import { SearchFilter } from "./meeting-search-filter";
import { useMeetingFilters } from "@/modules/meetings/hooks/use-meetings-fliters";
import { StatusFilter } from "./meeting-status-filter";
import { AgentIdFilters } from "./agentId-filter";

const MeetingsListHeader = () => {
   const [filters, setFilters] = useMeetingFilters();
   const [isDialogOpen, setIsDialogOpen] = useState(false);
   const isAnyFilterModified = !!filters.search || !!filters.status || !!filters.agentId;
   const onFilterClear=()=>{
    setFilters({
      status:undefined,
      agentId:"",
      search:"",
      page:1,
    })
   }

  return (
    <>
    <NewMeetingDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}/>
    <div className="py-4 px-4 md:px-8 flex flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <h5 className="text-xl font-medium">My Meetings</h5>
      <Button onClick={()=>setIsDialogOpen(true)}>

      <PlusIcon/>
   New Meeting
      </Button>
         </div>
         <ScrollArea>

         
         <div className="flex items-center gap-x-2 p-1">
           <SearchFilter/>
           <StatusFilter/>
           <AgentIdFilters/>
           {isAnyFilterModified && (
             <Button variant='outline' size="sm" onClick={onFilterClear}>
               <XCircleIcon className="size-4"/>
             </Button>
           )}
         </div>
         <ScrollBar orientation="horizontal" />
         </ScrollArea>
    </div>
  </>
  )
}

export default MeetingsListHeader
