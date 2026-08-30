
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { trpc } from "@/trpc/server";
import { CallView } from "@/modules/call/ui/views/call-view";
import { getQueryClient } from "@/trpc/server";




interface Props{
    params:Promise<{meetingId:string}>
}

const Page=async({params}:Props)=>{
    const queryClient = getQueryClient()
    const session=await auth.api.getSession({
        headers:await headers()
        
    })
    if(!session){
        redirect("/sign-in");
    }
    const { meetingId } = await params;
    void queryClient.prefetchQuery(
        trpc.meetings.getOne.queryOptions({
            id: meetingId
        })
    )

    return(
        <HydrationBoundary state={dehydrate(queryClient)}>
<CallView meetingid={meetingId}/>
        </HydrationBoundary>
    )

}
export default Page