import React, { Suspense } from 'react'
import MeetingView from '@/modules/meetings/server/ui/views/meeting-view'
import DashboardNavbar from '@/modules/dashboard/ui/components/DashboardNavbar'
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getQueryClient, trpc } from '@/trpc/server';
import { MeetingLoadingState } from '@/modules/meetings/server/ui/views/meeting-view';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorStateBoundary } from '@/modules/meetings/server/ui/views/meeting-view';
import MeetingsListHeader from '@/modules/meetings/server/ui/components/MeetingsListHeader';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { loadSearchParams } from '@/modules/meetings/params';
import type { SearchParams } from 'nuqs';

interface Props{
searchParams:Promise<SearchParams>;
}

const Page = async ({searchParams}:Props) => {
  const filters=await loadSearchParams(searchParams);

  const session=await auth.api.getSession({
    headers : await headers()
  })
  if(!session){
    redirect("/sign-in")
  }
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(trpc.meetings.getMany.queryOptions({...filters}));
  return (
   <>
 <DashboardNavbar/>
 <MeetingsListHeader/>
   <HydrationBoundary state={dehydrate(queryClient)}>
   <Suspense fallback={<MeetingLoadingState/>}>
   <ErrorBoundary FallbackComponent={ErrorStateBoundary}>
   <MeetingView/>
   </ErrorBoundary>
   </Suspense>
   </HydrationBoundary>
   </>
  )
}

export default Page
