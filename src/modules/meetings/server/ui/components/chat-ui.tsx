import { useState, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import type {Channel as StreamChannel} from "stream-chat"
import { useTRPC } from "@/trpc/client"

import {
    useCreateChatClient,
    Chat,
    Channel,
    MessageInput,
    MessageList,
    Window,
} from "stream-chat-react";
import LoadingState from "@/components/loadingState";
import { Sparkles } from "lucide-react";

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
    let cancelled = false;
    const nextChannel = chatClient.channel("messaging", meetingId, {
        members: [userId],
    });
    void nextChannel.watch().then(() => {
        if (!cancelled) setChannel(nextChannel);
    }).catch((error) => {
        console.error("Failed to connect to meeting chat:", error);
    });
    return () => {
        cancelled = true;
    };
},[chatClient,meetingId,userId])

if(!chatClient){
    return(
        <LoadingState title="Connecting to chat..." description="Please wait while we connect you to the chat" />
    )
}
return(
    <section className="ai-chat-shell overflow-hidden rounded-2xl border bg-card shadow-sm" aria-label="Ask AI about this meeting">
       <header className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
             <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="size-5" aria-hidden="true" />
             </span>
             <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">Meeting assistant</h2>
                <p className="truncate text-xs text-muted-foreground">Ask questions about {meetingName}</p>
             </div>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground sm:inline-flex">
             <span className="size-1.5 rounded-full bg-emerald-500" />
             Context ready
          </span>
       </header>
       <div className="ai-chat-conversation">
          <Chat client={chatClient}>
             <Channel channel={channel}>
                <Window>
                   <MessageList />
                   <MessageInput focus />
                </Window>
             </Channel>
          </Chat>
       </div>
    </section>
)
}
