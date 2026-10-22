import { useState } from "react";
import { StreamTheme, useCall } from "@stream-io/video-react-sdk";
import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
    meetingName: string;
}

export const CallUi = ({ meetingName }: Props) => {
    const call = useCall()
    const [show, setShow] = useState<"lobby" | "call" | "end">("lobby")
    const [isJoining, setIsJoining] = useState(false)
    const [joinError, setJoinError] = useState<string>()

    const handleJoin = async () => {
        if (!call || isJoining) return;
        setIsJoining(true);
        setJoinError(undefined);
        try {
            await call.join();
            setShow("call");
        } catch (error) {
            console.error("Failed to join Stream call:", error);
            setJoinError(error instanceof Error ? error.message : "Could not join the call. Please try again.");
        } finally {
            setIsJoining(false);
        }
    }

    const handleLeave = async () => {
        if (!call) return;
        await call.endCall();
        setShow("end");
    }

    return (
        <StreamTheme className="flex h-full min-h-0 w-full flex-col">
            {show === "lobby" && <CallLobby onJoin={handleJoin} isJoining={isJoining} joinError={joinError} />}
            {show === "call" && <CallActive onLeave={handleLeave} meetingName={meetingName} />}
            {show === "end" && <CallEnded />}
        </StreamTheme>
    )
}