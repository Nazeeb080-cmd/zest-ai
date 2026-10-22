"use client";
import { useTRPC } from "@/trpc/client";
import {
  StreamCall,
  StreamVideo,
  StreamVideoClient,
  CallingState,
  Call
} from "@stream-io/video-react-sdk";
import { useMutation } from "@tanstack/react-query";
import { useState,useEffect } from "react";
import { LoaderIcon } from "lucide-react";
import { CallUi } from "./call-ui";
interface Props{
    meetingId:string;
    meetingName:string;
    userId:string;
    userName:string;
    userImage:string;
}

export const CallConnect=({meetingId,meetingName,userId,userName,userImage}:Props)=>{
const trpc=useTRPC();
const {mutateAsync:generateToken}=useMutation(trpc.meetings.generatedToken.mutationOptions());

const [client,setClient]=useState<StreamVideoClient>();
useEffect(()=>{
  const _client=new StreamVideoClient({
    apiKey:process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY!,
    user:{
      id:userId,
      name:userName,
      image:userImage
    },
    tokenProvider:generateToken
  })
  setClient(_client);

  return ()=>{
    _client.disconnectUser();
    setClient(undefined)
  };
},[userId,userName,userImage])

const [call,setCall]=useState<Call>()

useEffect(() => {
  if(!client) return;
  const _call=client.call("default",meetingId);
  _call.camera.disable();
  _call.microphone.disable();
  setCall(_call)

  return () => {
    // This effect can be cleaned up during React Strict Mode remounts or when
    // the call/client changes. Leave our participant session, but never end
    // the shared meeting from effect cleanup.
    if (_call.state.callingState !== CallingState.LEFT) {
      void _call.leave().catch((error) => {
        console.error("Failed to leave Stream call during cleanup:", error);
      });
    }
    setCall(undefined);
  };
}, [client, meetingId])

if(!client || !call){
  return(
    <div className="flex h-screen items-center justify-center bg-radial from-sidebar-accent-to-sidebar">
        <LoaderIcon className="size-6 animate-spin text-white"/>
    </div>
  )
}
return(
  <div className="h-dvh min-h-[360px] w-full overflow-hidden bg-black">
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <CallUi meetingName={meetingName}/>
      </StreamCall>
    </StreamVideo>
  </div>
)
}