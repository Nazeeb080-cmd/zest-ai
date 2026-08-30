import { z } from "zod";    


export const meetingsInputSchema=z.object({
    name:z.string().min(3,{message:"name is required"}),
    agentId:z.string().min(1,{message:"Agent is required"}),
    instructions:z.string().min(1,{message:"Instructions are required"})
});

export const meetingUpdateSchema=meetingsInputSchema.extend({
id:z.string().min(1,{message:"Id is required"})
})