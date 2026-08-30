import React from 'react'
import { AgentGetOne } from "@/modules/agents/type";
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useForm } from 'react-hook-form';
import { agentsInputSchema } from "@/modules/agents/schema";
import { z } from 'zod';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { zodResolver } from '@hookform/resolvers/zod';
import GeneratedAvatar from '@/components/GeneratedAvatar';
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';



interface Props{
onSuccess?:()=>void;
onCancel?:()=>void;
initialValues?:AgentGetOne;
}


const AgentsForm = ({ onSuccess, onCancel,initialValues }: Props) => {

    const trpc=useTRPC()
    const queryClient = useQueryClient();
    const createAgent = useMutation(trpc.agents.create.mutationOptions({
        onSuccess: async() =>{
           await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
            if(initialValues?.id){
                trpc.agents.getOne.queryOptions({id:initialValues.id})
            }
            onSuccess?.();
        },
        onError: (error) => {
          toast.error(error.message)
            
        }
    }));
    const updateAgent = useMutation(trpc.agents.update.mutationOptions({
        onSuccess: async() =>{
           await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
            onSuccess?.();
        },
        onError: (error) => {
          toast.error(error.message)
            
        }
    }));
    const form = useForm<z.infer<typeof agentsInputSchema>>({
       resolver:zodResolver(agentsInputSchema),
       defaultValues:{
        name:initialValues?.name ?? "",
        instructions:initialValues?.instructions ??""
       },
    });
    const isEdit=!!initialValues?.id;
    const isPending=createAgent.isPending || updateAgent.isPending;

    const onsubmit=(values:z.infer<typeof agentsInputSchema>)=>{
        if(isEdit){
          updateAgent.mutate({...values, id:initialValues.id})
        }
        else{
            createAgent.mutate(values)
        }

    }


  return (
    <div>
      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(onsubmit)}>
            <GeneratedAvatar seed={form.watch("name")}
            variant="botttsNeutral"
            className="size-20 mx-auto"/>
            <FormField 
            name="name"
            control={form.control}
            render={({field})=>{
                return (
                    <FormItem>
                        
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                            <Input {...field} placeholder='Mr. John' />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                );
            }}/>
            <FormField 
            name="instructions"
            control={form.control}
            render={({field})=>{
                return (
                    <FormItem>

                        <FormLabel>Instructions</FormLabel>
                        <FormControl>
                            <Input {...field} placeholder='Just write what you want to do with your agent' />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                );
            }}/>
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

export default AgentsForm
