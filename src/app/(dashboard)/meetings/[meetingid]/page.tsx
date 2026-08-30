
import { auth } from "@/lib/auth";
import { trpc } from "@/trpc/server";
import { getQueryClient } from "@/trpc/server";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ErrorBoundary } from "react-error-boundary";
import { MeetingIdView } from "@/modules/meetings/server/ui/views/meeting-id-view";
import DashboardNavbar from "@/modules/dashboard/ui/components/DashboardNavbar";
import { MeetingIdViewError } from "@/modules/meetings/server/ui/views/meeting-id-view";
import { MeetingLoadingState} from "@/modules/meetings/server/ui/views/meeting-id-view";

interface Props {
  params: Promise<{ meetingid: string }>;
}

const Page = async ({ params }: Props) => {
  
  const queryClient = getQueryClient();
 
  const { meetingid } = await params;

  // Validate meetingid exists
  if (!meetingid) {
    redirect("/meetings");
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/sign-in");
  }

  void queryClient.prefetchQuery(
    trpc.meetings.getOne.queryOptions({ id: meetingid })
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardNavbar/>
      <Suspense fallback={<MeetingLoadingState/>}>
        <ErrorBoundary fallback={<MeetingIdViewError/>}>
          <MeetingIdView meetingid={meetingid}/>
        </ErrorBoundary>
      </Suspense>
    </HydrationBoundary>
  );
};
export default Page