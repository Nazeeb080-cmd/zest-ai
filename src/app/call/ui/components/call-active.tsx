import Link from "next/link";
import Image from "next/image";
import { CallControls, SpeakerLayout } from "@stream-io/video-react-sdk";

interface Props{
    onLeave:()=>void;
    meetingName:string;
}

export const CallActive=({onLeave,meetingName}:Props)=>{

    return (
        <div className="flex h-full min-h-0 flex-col gap-3 p-3 text-white sm:gap-4 sm:p-4">
            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-[#101213] px-4 py-3">
                <Link href="/" className="flex w-fit items-center justify-center rounded-full bg-white/10 p-2">
                    <Image src="/logo.svg" width={22} height={22} alt="logo" />
                </Link>
                <h1 className="min-w-0 truncate text-sm font-medium sm:text-base">{meetingName}</h1>
            </div>
            <div className="call-video-stage min-h-0 flex-1 overflow-hidden rounded-2xl">
                <SpeakerLayout />
            </div>
            <div className="mx-auto flex w-full max-w-3xl shrink-0 justify-center rounded-full bg-[#101213] px-3 sm:px-4">
                <CallControls onLeave={onLeave} />
            </div>
        </div>
    )
}