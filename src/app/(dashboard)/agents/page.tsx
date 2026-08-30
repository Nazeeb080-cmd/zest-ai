import React, { Suspense } from "react";
import AgentsView from "@/modules/agents/ui/views/agents-view";
import DashboardNavbar from "@/modules/dashboard/ui/components/DashboardNavbar";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import {ErrorBoundary} from "react-error-boundary";
import { AgentLoadingState, ErrorStateBoundary } from "@/modules/agents/ui/views/agents-view";
import { SearchParams } from "nuqs";
import { loadSearchParams } from "@/modules/agents/params";

interface Props {
  searchParams: Promise<SearchParams>; 
}

const page = async ({ searchParams }: Props) => {
  const filters= await loadSearchParams(searchParams)
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(trpc.agents.getMany.queryOptions({...filters}));
  return (
    <>
      <DashboardNavbar />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<AgentLoadingState />}>
          <ErrorBoundary fallback={<ErrorStateBoundary />}>
           <AgentsView />
           </ErrorBoundary>
        </Suspense>
      </HydrationBoundary>
    </>
  );
};

export default page;
