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
import MeetingForm from "./MeetingForm";
import { useRouter } from "next/navigation";

import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";



interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialAgentId?: string;
}


const NewMeetingDialog = ({ open, onOpenChange, initialAgentId }: Props) => {
  const router=useRouter();


  const isMobile = useIsMobile();


  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="pl-4 pr-4 pt-2 pb-4" title="New Agent">
          <DrawerHeader>
            <DrawerTitle className="font-bold text-medium">New meeting</DrawerTitle>
            <DrawerDescription className="text-muted-foreground">Set up a meeting with your selected agent.</DrawerDescription>
          </DrawerHeader>
          <MeetingForm initialAgentId={initialAgentId} onSuccess={(id)=>{
        onOpenChange(false);
        router.push(`/meetings/${id}`)
      }} 
      onCancel={()=>{
        onOpenChange(false)
      }}/>
        </DrawerContent>
      </Drawer>
    );
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-bold text-medium">New Meeting</DialogTitle>
          <DialogDescription className="text-muted-foreground">Set up a meeting with your selected agent.</DialogDescription>
        </DialogHeader>
      <MeetingForm initialAgentId={initialAgentId} onSuccess={(id)=>{
        onOpenChange(false);
        router.push(`/meetings/${id}`)
      }} 
      onCancel={()=>{
        onOpenChange(false)
      }}/>
      </DialogContent>
    </Dialog>
  );
};

export default NewMeetingDialog;
