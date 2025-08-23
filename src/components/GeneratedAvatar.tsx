import {createAvatar} from "@dicebear/core";
import {botttsNeutral , initials} from "@dicebear/collection";
import { cn } from "@/lib/utils";
import {Avatar,AvatarFallback,AvatarImage} from "@/components/ui/avatar";

interface GeneratedAvatarProps{
    seed:string,
    className?:string,
    variant:"botttsNeutral"|"initials"
}

const GeneratedAvatar = ({seed, className,variant}:GeneratedAvatarProps) => {
    const avatar = variant === "botttsNeutral" 
        ? createAvatar(botttsNeutral, { seed })
        : createAvatar(initials, {
            seed,
            fontWeight:500,
            fontSize:42
        });
    
    const dataUri = avatar.toDataUri();
    
  return (
    <Avatar className={cn(className)}>
      <AvatarImage src={dataUri} alt="Avatar"/>
      <AvatarFallback>{seed.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

export default GeneratedAvatar
