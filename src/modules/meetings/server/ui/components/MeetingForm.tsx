import React , { useState} from 'react'

import {  useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useForm } from 'react-hook-form';
import { meetingsInputSchema, meetingUpdateSchema } from "../../schema";
import { z } from 'zod';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { MeetingGetOne } from '../../type';
import { useQuery } from '@tanstack/react-query';
import GeneratedAvatar from '@/components/GeneratedAvatar';
import CommandSelect from './command-select';
import NewAgentDialog from '@/modules/agents/ui/components/NewAgentDialog';






interface Props{
onSuccess?:(id:string)=>void;
onCancel?:()=>void;
initialValues?:MeetingGetOne;
initialAgentId?: string;
}


const MeetingForm = ({ onSuccess, onCancel, initialValues, initialAgentId }: Props) => {

    const [openNewAgentDialog, setOpenNewAgentDialog] = useState(false)
    const trpc=useTRPC();
    const queryClient = useQueryClient();
    const [open, setOpen]=useState(false);
    const [agentSearch, setAgentSearch] = useState("");

    const agents=useQuery(
     trpc.agents.getMany.queryOptions({
         pageSize:100,
         search:agentSearch

     })
    )
    const createMeeting = useMutation(trpc.meetings.create.mutationOptions({
        onSuccess: async(data) =>{
           await queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}));
            if(initialValues?.id){
                await queryClient.invalidateQueries(trpc.meetings.getOne.queryOptions({id:initialValues.id}))
            }
            onSuccess?.(data.id);
        },
        onError: (error) => {
          toast.error(error.message)
            
        }
    }));
    const updateMeeting = useMutation(trpc.meetings.update.mutationOptions({
        onSuccess: async(data) =>{
           await queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}));
           if(initialValues?.id){
               await queryClient.invalidateQueries(trpc.meetings.getOne.queryOptions({id:initialValues.id}))
           }
           onSuccess?.(data.id);
        },
        onError: (error) => {
          toast.error(error.message)
            
        }
    }));
    const form = useForm<z.infer<typeof meetingsInputSchema>>({
       resolver:zodResolver(meetingsInputSchema),
       defaultValues:{
        name:initialValues?.name ?? "",
        instructions:initialValues?.instructions ?? "",
        agentId:initialValues?.agentId ?? initialAgentId ?? ""
       },
    });
    const isEdit=!!initialValues?.id;
    const isPending=createMeeting.isPending || updateMeeting.isPending;

    const onsubmit=(values:z.infer<typeof meetingsInputSchema>)=>{
        if(isEdit){
          updateMeeting.mutate({...values, id:initialValues.id})
        }
        else{
          createMeeting.mutate(values)
        }

    }


  return (
    <div>
    <NewAgentDialog open={openNewAgentDialog} onOpenChange={setOpenNewAgentDialog}/>
    
      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(onsubmit)}>

            <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                            <Input placeholder="ChitChat GPT" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="agentId"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Agent</FormLabel>
                        <FormControl>
                            <CommandSelect
                            options={(agents.data?.items ?? []).map((agent)=>(
                                {id : agent.id,
                                value : agent.id,
                                children:(
                                    <div className='flex items-center gap-x-2'>
                                        <GeneratedAvatar 
                                        seed={agent.name}
                                        variant="botttsNeutral"
                                        className="border size-6"
                                        />
                                        <span>{agent.name}</span>
                                    </div>

                                )}
                           
                            ))}
                            onSelect={field.onChange}
                            onSearch={setAgentSearch}
                            value={field.value}
                            placeholder='Select an agent'
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Instructions</FormLabel>
                        <FormControl>
                            <Input placeholder="Enter meeting instructions" {...field} />
                        </FormControl>
                        <FormDescription>
                        Not found what you&apos;re looking for ? <span> </span> 
                        <button type="button"
                        className='text-primary  hover:underline'
                        onClick={()=>setOpenNewAgentDialog(true)}>
                         Create a new agent
                        </button>
                        </FormDescription>

                        <FormMessage />
                    </FormItem>
                )}
            />

            <div className='flex justify-between'>
                {onCancel && (
                    <Button variant={"outline"} className='text-white bg-red-500' disabled={isPending} type="button" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
                <Button disabled={isPending} type="submit">
                    {isEdit?"Update":"Create"}
                </Button>
            </div>
        </form>

      </Form>
    </div>
  )
}

export default MeetingForm
