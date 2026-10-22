"use client";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import AgentsForm from "./AgentsForm";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { AgentGetOne } from "@/modules/agents/type";
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues:AgentGetOne;
}
const UpdateAgentDialog = ({ open, onOpenChange,initialValues }: Props) => {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="pl-4 pr-4 pt-2 pb-4" title="Edit agent">
          <DrawerHeader>
            <DrawerTitle className="font-bold text-medium">Edit agent</DrawerTitle>
            <DrawerDescription className="text-muted-foreground">Update the name or meeting instructions for this agent.</DrawerDescription>
          </DrawerHeader>
          <AgentsForm onCancel={()=>onOpenChange(false)} onSuccess={()=>onOpenChange(false)} initialValues={initialValues}/>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-bold text-medium">Edit agent</DialogTitle>
          <DialogDescription className="text-muted-foreground">Update the name or meeting instructions for this agent.</DialogDescription>
        </DialogHeader>
        <AgentsForm onCancel={()=>onOpenChange(false)} onSuccess={()=>onOpenChange(false)} initialValues={initialValues}/>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateAgentDialog;
