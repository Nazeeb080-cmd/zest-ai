import EmptyState from "@/components/EmptyState"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { VideoIcon } from "lucide-react"

interface Props {
    meetingid: string;
    transcriptReady: boolean;
}

export const ProcessingState = ({ meetingid, transcriptReady }: Props) => {
    return (
        <div className="bg-white rounded-lg px-4 py-5 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState
                image="/processing.svg"
                title="Preparing your meeting"
                description={transcriptReady
                    ? "Transcript received. The summary and Ask AI are being prepared."
                    : "Waiting for the call transcription. This page will update when it is ready."}
            />
            <div className="flex flex-col-reverse lg:flex-row lg:justify-center items-center gap-2 w-full ">
                <Button  asChild className="w-full lg:w-auto">
                    <Link href={`/call/${meetingid}`}>
                    <VideoIcon/>
            
                    </Link>
                </Button>
            </div>
        </div>
    )
}