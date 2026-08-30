import {JSX , useState} from "react"
import ResponsiveDialog from "@/modules/dashboard/ui/components/ResponsiveDialog"
import { Button } from "@/components/ui/button"

interface Props{
    title:string,
    description:string,
}

export const useConfirm=({title,description}:Props): [() => JSX.Element, () => Promise<boolean>] =>{

const [promise, setPromise] = useState<{resolve:(value:boolean)=>void}|null >(null)

const confirm = (): Promise<boolean> => {
    return new Promise<boolean>((resolve)=>{
        setPromise({resolve});
    })
}
const handleClose=()=>{
    setPromise(null)
}
const handleConfirm=()=>{
    promise?.resolve(true);
    handleClose()
}
const handleCancel=()=>{
    promise?.resolve(false);
    handleClose()
}
  const ConfirmationDialog=()=>{
   return <ResponsiveDialog title={title} description={description}
   open={promise!==null} onOpenChange={handleClose}
   >
<div className="pt-4 w-full flex flex-col-reverse gap-y-2 lg:flex-row gap-x-2 items-center justify-end">
    <Button variant="outline" onClick={handleCancel}
    className="w-full lg:w-auto">
        Cancel
    </Button>
    <Button variant="outline" onClick={handleConfirm}
    className="w-full lg:w-auto">
        Confirm
    </Button>
</div>
   </ResponsiveDialog>
  }
  return  [ConfirmationDialog, confirm] 
  
}
