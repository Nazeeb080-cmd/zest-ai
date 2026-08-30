"use client";
import React from 'react'
import { useRouter } from 'next/navigation';
import { useTRPC } from '@/trpc/client';
import {useQuery} from '@tanstack/react-query';
import LoadingState from '@/components/loadingState';
import ErrorState from '@/components/errorState';
import { DataTable } from '../components/DataTable';
import { columns } from '../components/Column';
import { useMeetingFilters } from '@/modules/meetings/hooks/use-meetings-fliters';
import { DataPagination } from '../components/data-pagination';


const MeetingView = () => {
    const trpc= useTRPC();
    const router=useRouter()
    const [filters,setFilters] = useMeetingFilters();
    const {data, isLoading, error}= useQuery(trpc.meetings.getMany.queryOptions({
        ...filters
    }))

    if (isLoading) return <MeetingLoadingState />
    if (error) return <ErrorStateBoundary />

  return (
    <div className='p-4 flex-1 px-4 md:px-8 flex flex-col gap-y-4'>
     <DataTable data={data?.items ?? []} columns={columns} onRowClick={(row)=>router.push(`/meetings/${row.id}`)}/>
     <DataPagination
     page={filters.page}
     totalPages={data?.totalPages ?? 0}
     onPageChange={(page)=>setFilters({page})}

     />
    </div>
  )
}
export const MeetingLoadingState=()=>{
  return (
    <LoadingState title="Loading meetings..." description="Please wait while we create your meeting"/>
  )
}
export const ErrorStateBoundary=()=>{
  return (
    <ErrorState title="Error loading meetings" description="Please try again."/>
  )
}

export default MeetingView
