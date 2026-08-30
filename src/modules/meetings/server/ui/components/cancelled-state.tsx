import EmptyState from "@/components/EmptyState"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { VideoIcon } from "lucide-react"

interface Props{
    meetingid:string;
   
}

export const CancelledState=({meetingid}:Props)=>{

    return(
        <div className="bg-white rounded-lg px-4 py-5 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState image="/cancelled.svg" title="Meeting cancelled"
            description="This meeting has been cancelled"/>
           
        </div>
    )
}