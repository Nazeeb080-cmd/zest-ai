import { z } from "zod";    


export const agentsInputSchema=z.object({
    name:z.string().min(3,{message:"name is required"}),
    instructions:z.string().min(3,{message:"Instruction is required"})
});

export const agentUpdateSchema=agentsInputSchema.extend({
id:z.string().min(1,{message:"Id is required"})
})