import EmptyState from "@/components/EmptyState"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { VideoIcon } from "lucide-react"

interface Props{
    meetingid:string;
   
}

export const ActiveState=({meetingid}:Props)=>{

    return(
        <div className="bg-white rounded-lg px-4 py-5 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState image="/upcming.svg" title="Meeting is active"
            description="Meeting will end once all the participants have left"/>
            <div className="flex flex-col-reverse lg:flex-row lg:justify-center items-center gap-2 w-full ">
                <Button  asChild className="w-full lg:w-auto">
                    <Link href={`/call/${meetingid}`}>
                    <VideoIcon/>
                 Join meeting
                    </Link>
                </Button>
            </div>
        </div>
    )
}