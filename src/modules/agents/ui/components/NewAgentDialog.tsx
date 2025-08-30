"use client";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import AgentsForm from "./AgentsForm";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
const NewAgentDialog = ({ open, onOpenChange }: Props) => {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="pl-4 pr-4 pt-2 pb-4" title="New Agent">
          <DrawerHeader>
            <DrawerTitle className="font-bold text-medium">New agent</DrawerTitle>
            <DrawerDescription className="text-muted-foreground">Create a new agent</DrawerDescription>
          </DrawerHeader>
          <AgentsForm onCancel={()=>onOpenChange(false)} onSuccess={()=>onOpenChange(false)}/>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-bold text-medium">New agent</DialogTitle>
          <DialogDescription className="text-muted-foreground">Create a new agent</DialogDescription>
        </DialogHeader>
        <AgentsForm onCancel={()=>onOpenChange(false)} onSuccess={()=>onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default NewAgentDialog;
