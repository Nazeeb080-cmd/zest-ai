import { useState } from "react";
import { format } from "date-fns";
import { HighlighterIcon, SearchIcon } from "lucide-react";
import Highlighter from "react-highlight-words"
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GenerateAvatarUri } from "@/lib/avatar";
import { AvatarImage,Avatar } from '@/components/ui/avatar';

interface Props{
    meetingId:string
}

export const Transcript=({meetingId}:Props)=>{

    const trpc=useTRPC()
    const { data, isPending, isError } = useQuery(trpc.meetings.getTranscript.queryOptions({ id: meetingId }))
    const [searchQuery,setSearchQuery]=useState("");
    const filteredData=(data??[]).filter((item)=>{
        return item?.text.toString().toLowerCase().includes(searchQuery.toLowerCase())
    })
    return(
        <div className="bg-white rounded-lg border px-4 py-5 flex flex-col gap-y-4 w-full">
            <p className="text-sm font-medium">Transcript</p>
            <div className="relative">
                <input type="text"
                placeholder="Search Transcript"
                value={searchQuery}
                onChange={(e)=>setSearchQuery(e.target.value)}
                className="pl-7 h-9 w-[240px]"
                 />
                 <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 size-4 text-muted-foreground "/>
                 
            </div>
            <ScrollArea className="flex flex-col gap-y-4">
                {isPending && <p className="p-4 text-sm text-muted-foreground">Loading transcript...</p>}
                {isError && <p role="alert" className="p-4 text-sm text-destructive">Could not load the transcript. Please try again.</p>}
                {!isPending && !isError && data?.length === 0 && (
                    <p className="p-4 text-sm text-muted-foreground">
                        No transcript is available for this meeting yet. Check that call transcription is enabled and wait for the meeting to finish processing.
                    </p>
                )}
                {!isPending && !isError && data && data.length > 0 && filteredData.length === 0 && (
                    <p className="p-4 text-sm text-muted-foreground">No transcript lines match your search.</p>
                )}
                {
                filteredData.map((item)=>{
                    return (
                        <div key={item?.start_ts}
                        className="flex flex-col gap-y-2 hover:bg-muted p-4 rounded-md border">
                            <div className="flex flex-x-2 items-center">
                                <Avatar className="size-6">
                                    <AvatarImage
                                    src={(item?.user.image ?? GenerateAvatarUri({
                                        seed: item?.user.name ?? "default",
                                        variant: "initials"
                                    })) as string}
                                    alt="user Avatar"/>
                                </Avatar>
                      <p className="text-sm font-medium">
                        {item?.user.name}
                      </p>
                      <p className="text-sm text-blue-500 font-medium">
                        {format(new Date(0,0,0,0,0,0 , item?.start_ts),"mm:ss")}
                      </p>
                            </div>
                            {item && (
                                <Highlighter highlightClassName="text-sm text-neutral-700"
                                searchWords={[searchQuery]}
                                autoEscape={true}
                                textToHighlight={item.text}/>
                            )}
                        </div>
                    )
                })
                }

            </ScrollArea>

        </div>
    )
}