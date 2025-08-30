"use client";
import { useTRPC } from '@/trpc/client';
import{ useSuspenseQuery } from '@tanstack/react-query';
import LoadingState from '@/components/loadingState';
import ErrorState from '@/components/errorState';
import AgentsListHeader from '@/modules/agents/ui/components/AgentsListHeader';



const agents = () => {
  const trpc=useTRPC();
  const {data}=useSuspenseQuery(trpc.agents.getMany.queryOptions())
  if(data){
    return (
     <div>
    <AgentsListHeader/>
      <ul>
        {data.map((agent)=>{
          return <li key={agent.id}>{agent.name}</li>
        })}
      </ul>
     </div>
  
    )
  }
}


export default agents

export const AgentLoadingState=()=>{
  return (
    <LoadingState title="Loading agents..." description="Please wait while we fetch your agents"/>
  )
}
export const ErrorStateBoundary=()=>{
  return (
    <ErrorState title="Error loading agents" description="Please try again later"/>
  )
}
