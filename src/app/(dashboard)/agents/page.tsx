import React, { Suspense } from "react";
import AgentsView from "@/modules/agents/ui/views/agents-view";
import DashboardNavbar from "@/modules/dashboard/ui/components/DashboardNavbar";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import AgentLoadingState from "@/modules/agents/ui/views/agents-view";
import {ErrorBoundary} from "react-error-boundary";
import { ErrorStateBoundary } from "@/modules/agents/ui/views/agents-view";

const page = async () => {
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(trpc.agents.getMany.queryOptions());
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
