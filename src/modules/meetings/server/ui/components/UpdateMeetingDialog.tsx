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

import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { MeetingGetOne } from "../../type";


interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues:MeetingGetOne;
}


const UpdateMeetingDialog = ({ open,initialValues, onOpenChange }: Props) => {
  

  const isMobile = useIsMobile();


  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="pl-4 pr-4 pt-2 pb-4" title="New Agent">
          <DrawerHeader>
            <DrawerTitle className="font-bold text-medium">Edit meeting</DrawerTitle>
            <DrawerDescription className="text-muted-foreground">Edit the meeting details</DrawerDescription>
          </DrawerHeader>
          <MeetingForm onSuccess={(id)=>{
        onOpenChange(false);
      }} 
      initialValues={initialValues}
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
          <DialogTitle className="font-bold text-medium">Edit Meeting</DialogTitle>
          <DialogDescription className="text-muted-foreground">Edit the meeting details</DialogDescription>
        </DialogHeader>
      <MeetingForm onSuccess={(id)=>{
        onOpenChange(false);
      }} 
      initialValues={initialValues}
      onCancel={()=>{
        onOpenChange(false)
      }}/>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateMeetingDialog;
