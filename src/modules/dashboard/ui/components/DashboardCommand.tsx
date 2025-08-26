import { CommandResponsiveDialog, CommandInput,CommandList } from "@/components/ui/command";
import { CommandItem } from "cmdk";

import { Dispatch, SetStateAction } from "react";

interface Props{
    open:boolean,
    setOpen:Dispatch<SetStateAction<boolean>>
}
const DashboardCommand = ({open,setOpen}:Props) => {
  return (
   <CommandResponsiveDialog open={open} onOpenChange={setOpen}>
   <CommandInput placeholder="Find a meeting or agent"/>
   <CommandList>
    <CommandItem>
        test
    </CommandItem>
   </CommandList>
   </CommandResponsiveDialog>
  )
}

export default DashboardCommand
