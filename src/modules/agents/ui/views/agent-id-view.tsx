"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Bot, Pencil, Sparkles, Video } from "lucide-react";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";
import { toast } from "sonner";
import { AgentIdViewHeader } from "@/modules/agents/ui/components/agent-id-view-header";
import UpdateAgentDialog from "@/modules/agents/ui/components/update.agent.dialog";
import NewMeetingDialog from "@/modules/meetings/server/ui/components/NewMeetingDialog";

interface Props {
  agentId: string;
}

export const AgentIdView = ({ agentId }: Props) => {
  const [updateAgentDialogOpen, setUpdateAgentDialogOpen] = useState(false);
  const [newMeetingOpen, setNewMeetingOpen] = useState(false);
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(trpc.agents.getOne.queryOptions({ id: agentId }));
  const removeAgent = useMutation(trpc.agents.remove.mutationOptions({
    onSuccess: async () => {
      await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
      toast.success("Agent removed");
      router.push("/agents");
    },
    onError: (error) => toast.error(error.message),
  }));
  const [RemoveConfirmation, confirmRemove] = useConfirm({
    title: "Remove agent?",
    description: `“${data.name}” will be removed from your agent list.`,
  });

  const handleRemoveAgent = async () => {
    if (await confirmRemove()) await removeAgent.mutateAsync({ id: agentId });
  };

  return (
    <>
      <RemoveConfirmation />
      <UpdateAgentDialog open={updateAgentDialogOpen} onOpenChange={setUpdateAgentDialogOpen} initialValues={data} />
      <NewMeetingDialog open={newMeetingOpen} onOpenChange={setNewMeetingOpen} initialAgentId={agentId} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-8 pt-4 md:px-8">
        <AgentIdViewHeader
          agentName={data.name}
          agentId={agentId}
          onEdit={() => setUpdateAgentDialogOpen(true)}
          onRemove={handleRemoveAgent}
        />

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 p-6 text-white shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 size-72 rounded-full bg-white/5 blur-2xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <GeneratedAvatar seed={data.name} variant="botttsNeutral" className="size-20 shrink-0 rounded-3xl border-2 border-white/20 bg-white shadow-lg sm:size-24" />
              <div className="min-w-0">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-emerald-50">
                  <span className="size-1.5 rounded-full bg-emerald-300" /> Ready for meetings
                </div>
                <h1 className="truncate text-2xl font-semibold capitalize tracking-tight sm:text-3xl">{data.name}</h1>
                <p className="mt-1 text-sm text-emerald-50/80">Your AI meeting assistant</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:w-auto sm:min-w-48">
              <Button onClick={() => setNewMeetingOpen(true)} className="gap-2 bg-emerald-400 text-emerald-950 hover:bg-emerald-300">
                <Video className="size-4" /> Start a meeting
              </Button>
              <Button variant="outline" onClick={() => setUpdateAgentDialogOpen(true)} className="gap-2 border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white">
                <Pencil className="size-4" /> Edit agent
              </Button>
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Sparkles className="size-5" /></span>
              <div>
                <h2 className="font-semibold">Agent instructions</h2>
                <p className="mt-1 text-sm text-muted-foreground">This is the guidance your agent uses during meetings.</p>
              </div>
            </div>
            <div className="mt-5 whitespace-pre-wrap rounded-xl bg-muted/50 p-4 text-sm leading-7 text-foreground/85 sm:p-5">
              {data.instructions}
            </div>
          </section>

          <aside className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-muted p-2.5 text-foreground"><Bot className="size-5" /></span>
              <h2 className="font-semibold">Put your agent to work</h2>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">Start a meeting and this agent will join with the instructions shown here.</p>
            <Button onClick={() => setNewMeetingOpen(true)} className="mt-auto gap-2">
              <Video className="size-4" /> Create a meeting
            </Button>
            <Button variant="ghost" className="gap-2" onClick={() => router.push("/agents")}>
              <ArrowLeft className="size-4" /> Back to all agents
            </Button>
          </aside>
        </div>
      </main>
    </>
  );
};
