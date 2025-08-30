"use client";  
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { PlusIcon } from "lucide-react";
import NewAgentDialog from "./NewAgentDialog";

const AgentsListHeader = () => {
    const [isOpen, setIsOpen] = useState<boolean>(false)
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
      
    </div>
  
  </>
  )
}

export default AgentsListHeader
