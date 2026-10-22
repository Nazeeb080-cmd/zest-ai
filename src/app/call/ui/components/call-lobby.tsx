import { LogInIcon,} from "lucide-react";
import { LogOutIcon } from "lucide-react";
import {
    ToggleAudioPreviewButton,
    ToggleVideoPreviewButton,
    useCallStateHooks,
    VideoPreview,
} from "@stream-io/video-react-sdk";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";


interface Props {
    onJoin: () => void;
    isJoining: boolean;
    joinError?: string;
}
 const disabledVideoPreview=()=>{
    const {data}=authClient.useSession()
    return(
        <div className="w-full h-full flex items-center justify-center">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center shadow-lg">
                {data?.user.image ? (
                    <img
                        src={data.user.image}
                        alt={data.user.name || "User"}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-2xl">
                        {data?.user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                )}
            </div>
        </div>
    )
 }

 const AllowBrowserPermission=()=>{
    return(
        <p className="text-sm">
            Please grant your browser a permission to access your camera and microphone.
        </p>
    )
 }

export const CallLobby=({onJoin, isJoining, joinError}:Props)=>{ 

  const { useCameraState, useMicrophoneState } = useCallStateHooks();
  const { hasBrowserPermission: hasMicPermission } = useMicrophoneState();
  const { hasBrowserPermission: hasCameraPermission } = useCameraState();

  
   const hasBrowserMediaPermission = hasCameraPermission && hasMicPermission;

   return(
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sidebar-accent to-sidebar p-4">
        <div className="w-full max-w-md bg-background rounded-lg shadow-lg p-6">
            <div className="flex flex-col items-center gap-y-6">
                <div className="flex flex-col gap-y-2 text-center">
                    <h6 className="text-lg font-medium">Ready to join?</h6>
                    <p className="text-sm text-muted-foreground">Set up your call before joining</p>
                </div>
                <div className="aspect-video rounded-lg w-full flex items-center justify-center bg-black">
                        <VideoPreview DisabledVideoPreview={hasBrowserMediaPermission ? disabledVideoPreview : AllowBrowserPermission} />
                </div>
                <div className="flex justify-center items-center gap-x-4">
                   <ToggleAudioPreviewButton/>
                   <ToggleVideoPreviewButton/>
                </div>
                {joinError && (
                    <p role="alert" className="w-full text-sm text-destructive">{joinError}</p>
                )}
                <div className="flex justify-between items-center w-full">
                  <Button variant="ghost" size="sm" className="flex items-center justify-center">
                    <Link className="flex items-center justify-center" href="/meetings">
                     <LogOutIcon className="w-4 h-4 mr-2" />
                       Cancel
                    </Link>
                  </Button>
                  <Button onClick={onJoin} size="sm" disabled={!hasBrowserMediaPermission || isJoining}>
                    <LogInIcon className="w-4 h-4 mr-2" />
                      {isJoining ? "Joining..." : "Join Meeting"}
                  </Button>
             </div>
            </div>
        </div>
    </div>
   )
}