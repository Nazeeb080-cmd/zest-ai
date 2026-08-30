"use client";
import { useTRPC } from '@/trpc/client';
import{ useSuspenseQuery } from '@tanstack/react-query';
import LoadingState from '@/components/loadingState';
import ErrorState from '@/components/errorState';
import AgentsListHeader from '@/modules/agents/ui/components/AgentsListHeader';
import { DataTable } from "@/modules/agents/ui/components/DataTable";
import { columns } from "@/modules/agents/ui/components/Column";
import { useAgentFilters } from '../../hooks/use-agents-fliters';
import { DataPagination } from "@/modules/agents/ui/components/data-pagination";
import { useRouter } from "next/navigation";

export const Agents = () => {
  const router=useRouter();
  const trpc=useTRPC();
  const [filters,setFilters]=useAgentFilters();

  const {data}=useSuspenseQuery(trpc.agents.getMany.queryOptions({
   ...filters
  }))
  if(data){
    return (
     <div className='flex-1 pb-4 px-4 md:px-8 flex flex-col gap-y-4'>
    <AgentsListHeader/>
     <DataTable  data={data.items} columns={columns} onRowClick={(row)=>router.push(`/agents/${row.id}`)}/>
     <DataPagination
     totalPages={data.totalPages}
     page={filters.page}
     onPageChange={(page)=>setFilters({page})}
     />

     </div>

    )
  }

  return null;
}


export default Agents

export const AgentLoadingState=()=>{
  return (
    <LoadingState title="Loading agents..." description="Please wait while we fetch your agents"/>
  )
}
export const ErrorStateBoundary=()=>{
  return (
    <ErrorState title="Error loading agents" description="Please try again."/>
  )
}
