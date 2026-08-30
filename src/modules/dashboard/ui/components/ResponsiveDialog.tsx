"use client";
import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription } from '@/components/ui/drawer'
import { useIsMobile } from '@/hooks/use-mobile'

interface props{
    title:string;
    description:string;
    children:React.ReactNode;
    open:boolean;
    onOpenChange:(open:boolean)=>void;
}
const ResponsiveDialog = ({title,description,children,open,onOpenChange}:props) => {
    const isMobile=useIsMobile();
   if(isMobile){
    return(
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
            <DrawerHeader>
                <DrawerTitle>{title}</DrawerTitle>
                <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            <div className='p-4'>
                {children}
            </div>
        </DrawerContent>
      </Drawer>
    )
   }
return(
    <Dialog open={open} onOpenChange={onOpenChange}>
<DialogContent>
    <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
    </DialogHeader>
    <div className='p-4'>
        {children}
    </div>
</DialogContent>
    </Dialog>
)

}

export default ResponsiveDialog
