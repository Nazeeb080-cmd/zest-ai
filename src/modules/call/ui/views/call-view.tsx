"use client";
import { CallProvider } from "@/app/call/ui/components/call-provider";
import ErrorState from "@/components/errorState";
import { useTRPC } from "@/trpc/client"
import { useSuspenseQuery } from "@tanstack/react-query"



interface Props{
    meetingid:string
}

export const CallView=(({meetingid}:Props)=>{
 const trpc=useTRPC()
 const {data}=useSuspenseQuery(trpc.meetings.getOne.queryOptions({id:meetingid}))
 if(data.status==="completed"){
    return(
        <div className="flex h-screen items-center justify-between">
            <ErrorState 
            title="Meeting has ended"
            description="You can no longer join this meeting"/>
        </div>
    )
 }
return(
    <div>
       <CallProvider meetingName={data.name} meetingId={meetingid}/>
    
    </div>
)
}
)
