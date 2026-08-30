import {useState,useEffect} from "react"
import { useMutation } from "@tanstack/react-query"
import type {Channel as StreamChannel} from "stream-chat"
import { useTRPC } from "@/trpc/client"

import {
    useCreateChatClient,
    Chat,
    Channel,
    MessageInput,
    MessageList,
    Thread,
    Window,
} from "stream-chat-react";
import LoadingState from "@/components/loadingState";
import { GenerateAvatarUri } from '../../../../../lib/avatar';

interface ChatUIProps{
    meetingId: string;
    meetingName: string;
    userId:string;
    userName:string;
    userImage:string | undefined;
}
export const ChatUI =({meetingId, meetingName, userId, userName, userImage}: ChatUIProps)=>{
const trpc = useTRPC();
const {mutateAsync:GenerateChatToken} = useMutation(trpc.meetings.generateToken.mutationOptions())
const [channel , setChannel] = useState<StreamChannel>();
const chatClient = useCreateChatClient({
    apiKey : process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY!,
    tokenOrProvider : GenerateChatToken,
    userData:{
        id:userId,
        name:userName,
        image:userImage,
    },
    
})
useEffect(()=>{
    if(!chatClient) return 
    const channel = chatClient.channel("messaging",meetingId,{
        members:[userId],
    });
    setChannel(channel);
},[chatClient,meetingId,userId,meetingName])

if(!chatClient){
    return(
        <LoadingState title="Connecting to chat..." description="Please wait while we connect you to the chat" />
    )
}
return(
    <div className="bg-white rounded-lg border overflow-hidden">
       <Chat client= {chatClient}>
         <Channel channel={channel}>
            <Window>
                <div className="flex-1 overflow-y-auto max-h-[calc(100vh-23rem)] border-b">
                    <MessageList/>
                </div>
            </Window>
         </Channel>
       </Chat>
    </div>
)
}
