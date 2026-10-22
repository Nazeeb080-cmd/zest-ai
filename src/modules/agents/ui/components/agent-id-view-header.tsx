"use client";

import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface Props {
  agentId: string;
  agentName: string;
  onEdit: () => void;
  onRemove: () => void;
}

export const AgentIdViewHeader = ({ agentId, agentName, onEdit, onRemove }: Props) => (
  <div className="flex min-w-0 items-center justify-between gap-3">
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild className="text-sm font-medium text-muted-foreground hover:text-foreground sm:text-base">
            <Link href="/agents">My agents</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator><ChevronRight className="size-4" /></BreadcrumbSeparator>
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbLink asChild className="max-w-[50vw] truncate text-sm font-semibold text-foreground sm:max-w-none sm:text-base">
            <Link href={`/agents/${agentId}`}>{agentName}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Agent actions"><MoreHorizontal className="size-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}><Pencil className="mr-2 size-4" />Edit agent</DropdownMenuItem>
        <DropdownMenuItem onClick={onRemove} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 size-4" />Remove agent</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
