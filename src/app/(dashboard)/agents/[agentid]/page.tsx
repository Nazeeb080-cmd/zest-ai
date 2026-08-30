import { getQueryClient } from "@/trpc/server";
import { trpc } from "@/trpc/server";

import {dehydrate, HydrationBoundary} from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";// Replace with your custom ErrorBoundary component
import { Suspense } from "react";
import{ AgentIdView }from "@/modules/agents/ui/views/agent-id-view";
import DashboardNavbar from "@/modules/dashboard/ui/components/DashboardNavbar";

interface Props {
    params: Promise<{agentid:string}>
}
const page = async ({params}:Props)=>{
 const {agentid}=await params;
 const queryClient=getQueryClient();
 void queryClient.prefetchQuery(
    trpc.agents.getOne.queryOptions({id:agentid})
 )
 return (
    <>
      <DashboardNavbar />
      <div className="flex-1 pb-4 px-4 md:px-8">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<p>Loading...</p>}>
              <ErrorBoundary fallback={<p>Error</p>}>
                <AgentIdView agentId={agentid}/>
              </ErrorBoundary>
          </Suspense>
        </HydrationBoundary>
      </div>
    </>
 )

}

export default page;