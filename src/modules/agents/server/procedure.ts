import { createTRPCRouter, baseProcedure, protectedProcedure } from "@/trpc/init";
import { db } from "@/db";
import { agents } from "@/db/schema";
import { agentsInputSchema } from "../schema";
import {z} from "zod";
import { and, eq, getTableColumns, ilike } from "drizzle-orm";   
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MIN_PAGE_SIZE } from "@/constants";
import {desc } from "drizzle-orm";
import { count } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { agentUpdateSchema } from "../schema";


export const agentsRouter=createTRPCRouter({
   update:protectedProcedure.input(agentUpdateSchema).mutation(
    async ({input, ctx})=>{
        const [updateAgent]=await db.update(agents).set(input).
        where(and(eq(agents.id,input.id),eq(agents.userId,ctx.auth.user.id))).
        returning();
        if(!updateAgent){
            throw new TRPCError({code:"NOT_FOUND",message:"Agent not found"})
        }
        return updateAgent;
    }
   ),

    remove:protectedProcedure.input(z.object({id:z.string()}))
    .mutation(async({input,ctx})=>{
      const [removeAgent]=  await db.delete(agents)
            .where(and(eq(agents.id, input.id), eq(agents.userId, ctx.auth.user.id)))
            .returning();
            if(!removeAgent){
                throw new TRPCError({code:"NOT_FOUND",message:"Agent not found"})
            }
            return removeAgent;
    }),

    create:protectedProcedure.input(agentsInputSchema).mutation(async({input,ctx})=>{
        const [createdAgent]=await db.insert(agents).values({
            ...input,
            userId:ctx.auth.user.id
        }).returning()
        return createdAgent;
    }),

    getOne:protectedProcedure.input(z.object({id:z.string()})).query(async({input,ctx})=>{
        const [existingAgent]=await db.select({...getTableColumns(agents)}).from(agents).where(and(eq(agents.id,input.id),
    eq(agents.userId, ctx.auth.user.id)))
    if(!existingAgent){
        throw new TRPCError({code:"NOT_FOUND",message:"Agent not found"})
    }
        return existingAgent;
    }),

    getMany:protectedProcedure.input(z.object({
        page:z.number().default(DEFAULT_PAGE),
        pageSize:z.number().min(MIN_PAGE_SIZE).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
        search:z.string().nullish()
    })).query(async({ ctx, input })=>{
        const {search,page,pageSize}=input;
        const data=await db.select().from(agents).where(and(
            eq(agents.userId ,ctx.auth.user.id),
            input?.search ? ilike(agents.name,`%${search}%`):undefined
        ))
        .orderBy(desc(agents.createdAt),desc(agents.id))
        .limit(pageSize).offset((page-1)*pageSize)
        const [totalCount]=await db.select({count:count()}).from(agents).where(and(
            eq(agents.userId ,ctx.auth.user.id),
            input?.search ? ilike(agents.name,`%${search}%`):undefined
        ))
        const totalPages=Math.ceil(totalCount.count/pageSize)
        return {
            items:data,
            total:totalCount.count,
            totalPages,
            pageSize,
        }
    }),
})
