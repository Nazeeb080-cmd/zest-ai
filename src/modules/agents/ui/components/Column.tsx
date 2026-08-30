"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AgentGetOne } from "../../type";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { CornerDownRightIcon, VideoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

export const columns: ColumnDef<AgentGetOne>[] = [
  {
    accessorKey: "name",
    header: "Agent Name",
    cell: ({ row }) => (
      <div className="flex justify-between items-center gap-y-1">
        <div className="flex flex-col justify-center gap-y-1">
          <div className="flex items-center gap-x-2">
            <GeneratedAvatar
              seed={row.original.name}
              variant={"botttsNeutral"}
              className="size-6"
            />
            <span className="font-semibold inline capitalize">
              {row.original.name}
            </span>
          </div>

          <div className="pl-2 flex gap-x-3 items-center">
            <CornerDownRightIcon className="size-3 text-muted-foreground" />
            <span className="text-sm text-muted-foreground max-w-[200px] truncate capitalize">
              {row.original.instructions}
            </span>
          </div>
        </div>
        <div className="pr-5 flex flex-col justify-center items-center">
          <Badge
            variant="outline"
            className="flex cursor-pointer items-center gap-x-2 [&>svg]:size-4 ">
            <VideoIcon className="text-blue-700" />
          </Badge>
          <p className="text-muted-foreground">Call now</p>
        </div>
      </div>
    ),
  },

];
