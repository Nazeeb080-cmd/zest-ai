import { ScrollBar, ScrollArea } from "@/components/ui/scroll-area"
import { MeetingGetOne } from "../../type"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpenTextIcon, SparklesIcon, FileTextIcon, FileVideoIcon, ClockFadingIcon } from "lucide-react"
import MarkDown from "react-markdown";
import Link from "next/link";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/utils";
import { Transcript } from "./transcript";
import { ChatProvider } from "./chat-provider";

interface Props {
    data: MeetingGetOne
}
export const CompletedState = ({ data }: Props) => {


    return (
        <div className="flex flex-col gap-y-4">
            <Tabs defaultValue="summary">
                <div>
                    <ScrollArea>
                        <TabsList>
                            <TabsTrigger value="summary"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground">
                                <BookOpenTextIcon />
                                Summary
                            </TabsTrigger>
                            <TabsTrigger value="transcript"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground">
                                <FileTextIcon />
                                Transcript
                            </TabsTrigger>
                            <TabsTrigger value="transcript"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground">
                                <SparklesIcon />
                                Ask AI
                            </TabsTrigger>
                        </TabsList>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>
                <TabsContent value="transcript">
                    <Transcript meetingId={data.id} />
                </TabsContent>
                <TabsContent value="chat">
                    <ChatProvider meetingId={data.id} meetingName={data.name} />
                </TabsContent>
                <TabsContent value="recording">
                    <div className="bg-white rounded-lg border px-4 py-5">
                        <video src={data.recordingUrl!}
                            className="w-full rounded-lg"
                            controls
                        ></video>
                    </div>
                </TabsContent>
                <TabsContent value="summary">
                    <div className="bg-white rounded-lg border">
                        <div className="px-4 py-5 gap-y-5 flex flex-col col-span-5">
                            <h2 className="text-2xl font-medium capitalize">
                                {data.name}
                            </h2>
                            <div className="flex gap-x-2 items-center">
                                <Link href={`/agents/${data.agentId}`}
                                    className="flex items-center gap-x-2 underline underline-offset-4 capitalize">
                                    <GeneratedAvatar seed={data.name} variant="botttsNeutral" className="size-5" />
                                    {data.name}
                                </Link>{" "}
                                <p> {data.startAt ? format(data.startAt, "PPP") : ""}</p>
                            </div>
                            <div className="flex gap-x2 items-center">
                                <SparklesIcon className="size-4" />
                                <p>General summary</p>
                            </div>
                            <Badge variant="outline" className="flex items-center gap-x-2 [&>svg]:size-4">
                                <ClockFadingIcon />
                                {data.duration ? formatDuration(data.duration) : ""}
                            </Badge>
                            <div>
                                <MarkDown components={{
                                    h1: (props) => (
                                        <h1 className="text-2xl font-medium mb-6"
                                            {...props} />
                                    ),
                                    h2: (props) => (
                                        <h2 className="text-xl font-medium mb-6"
                                            {...props} />
                                    ),
                                    h3: (props) => (
                                        <h3 className="text-lg font-medium mb-6"
                                            {...props} />
                                    ),
                                    h4: (props) => (
                                        <h4 className="text-base font-medium mb-6"
                                            {...props} />
                                    ),
                                    p: (props) => (
                                        <p className="mb-6 leading-relaxed"
                                            {...props} />
                                    ),
                                    a: (props) => (
                                        <a className="underline underline-offset-4"
                                            {...props} />
                                    ),
                                    ul: (props) => (
                                        <ul className="list-disc pl-6 mb-6"
                                            {...props} />
                                    ),
                                    ol: (props) => (
                                        <ol className="list-decimal pl-6 mb-6"
                                            {...props} />
                                    ),
                                    li: (props) => (
                                        <li className="mb-2"
                                            {...props} />
                                    ),
                                    blockquote: (props) => (
                                        <blockquote className="border-l-2 border-gray-300 pl-4 mb-6"
                                            {...props} />
                                    ),
                                    img: (props) => (
                                        <img className="max-w-full h-auto"
                                            {...props} />
                                    ),
                                    code: (props) => (
                                        <code className="bg-gray-100 rounded-md px-2 py-1"
                                            {...props} />
                                    ),
                                    pre: (props) => (
                                        <pre className="bg-gray-100 rounded-md px-2 py-1"
                                            {...props} />
                                    ),
                                    table: (props) => (
                                        <table className="table-auto border-collapse border border-gray-300 w-full"
                                            {...props} />
                                    ),
                                    thead: (props) => (
                                        <thead className="bg-gray-100"
                                            {...props} />
                                    ),
                                    tbody: (props) => (
                                        <tbody className="bg-white"
                                            {...props} />
                                    ),
                                    tr: (props) => (
                                        <tr className="border-b border-gray-300"
                                            {...props} />
                                    ),
                                    th: (props) => (
                                        <th className="p-2 text-left"
                                            {...props} />
                                    ),
                                    td: (props) => (
                                        <td className="p-2"
                                            {...props} />
                                    ),
                                    em: (props) => (
                                        <em className="italic"
                                            {...props} />
                                    )
                                }}>
                                    {data.summary}
                                </MarkDown>
                            </div>
                        </div>

                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}