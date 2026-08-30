import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronRightIcon,TrashIcon, PencilIcon, MoreVerticalIcon, Ghost, } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Props {
  meetingid: string;
  meetingName: string;
  onEdit: () => void;
  onRemove: () => void;
}

export const MeetingIdViewHeader = ({
  meetingid,
  meetingName,
  onEdit,
  onRemove,
}: Props) => {
  return (
    <div className="flex flex-center justify-between">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild className="font-medium text-xl">
              <Link href="/meetings">My Meetings</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="text-foreground text-xl font-medium [&>svg]:size-4 " >
           <ChevronRightIcon/>
          </BreadcrumbSeparator>
           <BreadcrumbItem>
            <BreadcrumbLink asChild className="font-medium text-xl text-foreground">
              <Link href={`/meetings/${meetingid}`}>{meetingName}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <DropdownMenu modal={false}>
       <DropdownMenuTrigger asChild>
         <Button variant="ghost">
            <MoreVerticalIcon/>
         </Button>
       </DropdownMenuTrigger>
       <DropdownMenuContent>
        <DropdownMenuItem onClick={onEdit}>
            <PencilIcon className="size-4 text-black"/>
           Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRemove}>
            <TrashIcon className="size-4 text-black"/>
           Delete
        </DropdownMenuItem>
       </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
