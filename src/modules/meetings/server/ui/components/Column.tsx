"use client";

import { ColumnDef } from "@tanstack/react-table";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { CornerDownRightIcon, VideoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MeetingGetMany } from "../../type";
import { formatDuration } from "@/lib/utils";
import {
  CircleCheckIcon,
  CircleXIcon,
  ClockArrowUpIcon,
  ClockFadingIcon,
  LoaderIcon,
  CornerRightDownIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.


const statusIconMap = {
  upcoming: ClockArrowUpIcon,
  active: LoaderIcon,
  completed: CircleCheckIcon,
  cancelled: CircleXIcon,
  processing: LoaderIcon,
};

const statusColorMap = {
  upcoming: "bg-yellow-500/20 text-yellow-800 border-yellow-800/5",
  active: "bg-blue-500/20 text-blue-800 border-blue-800/5",
  completed: "bg-emerald-500/20 text-emerald-800 border-emerald-800/5",
  processing: "bg-gray-500/20 text-gray-800 border-gray-800/5",
  cancelled: "bg-rose-500/20 text-rose-800 border-rose-800/5",
};

export const columns: ColumnDef<MeetingGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Meeting Name",
    cell: ({ row }) => (
      <div className="flex items-center gap-x-4">
        <div className="flex flex-col gap-y-1 flex-1 min-w-0">
          <span className="font-semibold capitalize truncate">
            {row.original.name}
          </span>
          <div className="flex items-center gap-x-1">
            <CornerDownRightIcon className="size-3 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground truncate capitalize flex items-center gap-x-1">
              <GeneratedAvatar
                seed={row.original.agent.name}
                variant="botttsNeutral"
                className="size-4 shrink-0"
              />
              {row.original.agent.name}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-y-1 shrink-0">
          <Badge
            variant="outline"
            className="flex cursor-pointer items-center gap-x-2 [&>svg]:size-4"
          >
            <VideoIcon className="text-blue-700" />
          </Badge>
          <p className="text-xs text-muted-foreground">Call now</p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const Icon =
        statusIconMap[row.original.status as keyof typeof statusColorMap];

      return (
        <Badge
          variant="outline"
          className={cn(
            "capitalize [&>svg]:size-4 text-muted-foreground",
            statusColorMap[row.original.status as keyof typeof statusColorMap]
          )}
        >
          <Icon
            className={cn(
              row.original.status === "processing" && "animate-spin"
            )}
          />
          {row.original.status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ row }) => {
      return (
        <Badge
          variant="outline"
          className="capitalize [&>svg]:size-4 flex items-center gap-x-2"
        >
          <ClockFadingIcon className="text-blue-700" />
          {row.original.duration
            ? formatDuration(row.original.duration)
            : "No duration"}
        </Badge>
      );
    },
  },
];
