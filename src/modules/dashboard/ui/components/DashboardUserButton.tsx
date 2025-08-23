import { authClient } from "@/lib/auth-client";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { redirect } from "next/navigation";
import { useRouter } from "next/navigation";

import {
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@radix-ui/react-dropdown-menu";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { ChevronDownIcon, CreditCardIcon, LogOutIcon } from "lucide-react";


const DashboardUserButton = () => {
    const router=useRouter()
    const logoutHandler=async()=>{
        await authClient.signOut({
            fetchOptions:{
                onSuccess:()=>{
                    router.push("/sign-in")
                }
            }
        })

        
    }
  const { data, isPending } = authClient.useSession();
  if (isPending || !data?.user) {
    return null;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-lg border border-border/10 p-3 w-full flex items-center justify-between bg-white/5 hover:bg-white/10 overflow-hidden">
        {data?.user.image ? (
          <Avatar>
            <AvatarImage src={data.user.image} />
          </Avatar>
        ) : (
          <GeneratedAvatar
            seed={data.user.name}
            variant="initials"
            className="size-9 mr-3"
          />
        )}
        <div className="flex flex-col gap-0.5 text-left overflow-hidden flex-1 min-w-0">
          <p className="text-xs truncate w-full">{data.user.name}</p>
          <p className="text-xs truncate w-full">{data.user.email}</p>
        </div>
        <ChevronDownIcon className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="right" className="w-72">
        <div className="flex flex-col gap-1 shadow-xl text-black bg-white rounded-lg border border-border p-2 overflow-hidden">
        <DropdownMenuLabel>   
          <div className="flex flex-col gap-1 shadow-xl text-black bg-[#06C13D]/10 rounded-lg border border-border p-2 overflow-hidden">
            <span className="font-medium truncate">{data.user.name}</span>
            <span className="font-sm font-normal  truncate">
              {data.user.email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer flex items-center justify-between">
          Billing
          <CreditCardIcon className="size-4" />
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer flex items-center justify-between" onClick={logoutHandler}>
          Logout
          <LogOutIcon className="size-4" />
        </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DashboardUserButton;
