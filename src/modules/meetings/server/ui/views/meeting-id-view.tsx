"use client";
import { useTRPC } from "@/trpc/client";
import {  useMutation, useSuspenseQuery } from "@tanstack/react-query";
import LoadingState from "@/components/loadingState";
import { useQueryClient } from "@tanstack/react-query";
import ErrorState from "@/components/errorState";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useConfirm } from "@/hooks/use-confirm";
import { MeetingIdViewHeader } from "../components/meeting-id-view-header";
import UpdateMeetingDialog from "../components/UpdateMeetingDialog";
import { useState } from "react";
import { UpcomingState } from "../components/upcoming-state";
import { ActiveState } from "../components/active-state";
import { CancelledState } from "../components/cancelled-state";
import { ProcessingState } from "../components/processing-state";
import { CompletedState } from "../components/completed-state";




interface Props{
    meetingid:string
}
export const MeetingIdView=({meetingid}:Props)=>{
   // Guard against undefined meetingid
   if (!meetingid) {
       return <div>Invalid meeting ID</div>;
   }

   const queryClient=useQueryClient()
   const router = useRouter()
    const trpc = useTRPC();
    const [updateMeetingDialogOpen, setupdateMeetingDialogOpen] = useState(false);
  
   const [RemoveConfirmation, confirmationRemove]=useConfirm({
    title:"Are you sure?",
    description:"The following action will remove this meeting"
   })

    const { data} = useSuspenseQuery({
        ...trpc.meetings.getOne.queryOptions({ id: meetingid }),
        refetchInterval: (query) => query.state.data?.status === "processing" ? 3000 : false,
    })
    const removeMeeting=useMutation(
        trpc.meetings.remove.mutationOptions({
            onSuccess:async()=>{
         queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}))
         router.push("/meetings")
            },
            onError:(error)=>{
                toast.error(error.message)
            }
        })
    )
    const editMeeting=useMutation(
        trpc.meetings.update.mutationOptions({
            onSuccess:async()=>{
         queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}))
         queryClient.invalidateQueries(trpc.meetings.getOne.queryOptions({id: meetingid}))
         setupdateMeetingDialogOpen(false)
         toast.success("Meeting updated successfully")
            },
            onError:(error)=>{
                toast.error(error.message)
            }
        })
    )

    const handleEditMeeting = async (updatedMeetingData: any) => {
        await editMeeting.mutateAsync(updatedMeetingData);
    }

    const handleRemoveMeeting=async()=>{
     const ok=await confirmationRemove();
     if(!ok) return;
     await removeMeeting.mutateAsync({id:meetingid})
    }
    const isActive=data.status==="active";
    const isCancelled=data.status==="cancelled";
    const isUpcoming=data.status==="upcoming";
    const isCompleted=data.status==="completed";
    const isProcessing=data.status==="processing";


return (
    <>
    <RemoveConfirmation/>
    <UpdateMeetingDialog open={updateMeetingDialogOpen} onOpenChange={setupdateMeetingDialogOpen} initialValues={data}/>
    <div className="flex-1 py-4 px-4 md:px-8 flex flex-col gap-y-4">
        <MeetingIdViewHeader
        meetingid={meetingid}
        meetingName={data.name}
        onEdit={()=>{setupdateMeetingDialogOpen(true)}}
        onRemove={handleRemoveMeeting}
        />
{isCancelled && ( <div><CancelledState meetingid={meetingid}/></div>)}
{isCompleted && ( <div><CompletedState data={data}/></div>)}
{isProcessing && ( <div><ProcessingState meetingid={meetingid} transcriptReady={Boolean(data.transcriptUrl)}/> </div>)}
{isActive && ( <div><ActiveState meetingid={meetingid}/></div>)}
{isUpcoming && ( <div><UpcomingState meetingid={meetingid} onCancelMeeting={()=>{}} isCancelling={false} /></div>)}

    </div>+
    </>
)
}

export const MeetingLoadingState=()=>{
    return (
        <LoadingState title="Loading meeting..." description="This may take a few seconds"/>
    )
}

export const MeetingIdViewError=()=>{
    return (
        <ErrorState
        title="Error loading meeting"
        description="Please try again later"
        />
    )
}