"use client";

import { useState } from "react";
import Link from "next/link";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Bot, SearchX, Sparkles, Video } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import LoadingState from "@/components/loadingState";
import ErrorState from "@/components/errorState";
import GeneratedAvatar from "@/components/GeneratedAvatar";
import { Button } from "@/components/ui/button";
import { useAgentFilters } from "../../hooks/use-agents-fliters";
import { AgentsListHeader } from "../components/AgentsListHeader";
import NewAgentDialog from "../components/NewAgentDialog";
import NewMeetingDialog from "@/modules/meetings/server/ui/components/NewMeetingDialog";
import { DataPagination } from "../components/data-pagination";
import type { AgentGetOne } from "../../type";

function AgentCard({ agent }: { agent: AgentGetOne }) {
  const [meetingDialogOpen, setMeetingDialogOpen] = useState(false);

  return (
    <article className="group flex h-full flex-col rounded-2xl border bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-6">
      <NewMeetingDialog
        open={meetingDialogOpen}
        onOpenChange={setMeetingDialogOpen}
        initialAgentId={agent.id}
      />
      <div className="flex items-start justify-between gap-3">
        <Link href={`/agents/${agent.id}`} className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <GeneratedAvatar seed={agent.name} variant="botttsNeutral" className="size-14 shrink-0 rounded-2xl border bg-muted" />
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold capitalize">{agent.name}</span>
            <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500" />
              Ready for meetings
            </span>
          </span>
        </Link>
        <span className="rounded-full bg-primary/10 p-2 text-primary" aria-hidden="true">
          <Bot className="size-4" />
        </span>
      </div>
      <div className="mt-5 flex-1 rounded-xl bg-muted/50 p-4">
        <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Sparkles className="size-3.5" /> Agent instructions
        </p>
        <p className="line-clamp-3 text-sm leading-6 text-foreground/80">
          {agent.instructions}
        </p>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" className="justify-between sm:justify-center" asChild>
          <Link href={`/agents/${agent.id}`}>View agent <ArrowRight className="size-4" /></Link>
        </Button>
        <Button className="gap-2" onClick={() => setMeetingDialogOpen(true)}>
          <Video className="size-4" /> Start a meeting
        </Button>
      </div>
    </article>
  );
}

export const Agents = () => {
  const trpc = useTRPC();
  const [filters, setFilters] = useAgentFilters();
  const [newAgentOpen, setNewAgentOpen] = useState(false);
  const { data } = useSuspenseQuery(trpc.agents.getMany.queryOptions({ ...filters }));
  const hasSearch = Boolean(filters.search?.trim());

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pb-8 pt-5 md:px-8">
      <NewAgentDialog open={newAgentOpen} onOpenChange={setNewAgentOpen} />
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 px-5 py-6 text-white shadow-sm sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-emerald-50">
              <Sparkles className="size-3.5" /> Your AI meeting team
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Meet your agents</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
              Give each agent a role, then bring it into a meeting whenever you need help.
            </p>
          </div>
          <Button onClick={() => setNewAgentOpen(true)} className="shrink-0 gap-2 bg-white text-emerald-950 hover:bg-emerald-50">
            <span className="text-lg leading-none">+</span> Create an agent
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Your agents</h2>
          <p className="mt-1 text-sm text-muted-foreground">Search, customize, or start a meeting with an agent.</p>
        </div>
        <AgentsListHeader
          resultCount={data.total}
          onClear={() => setFilters({ search: "", page: 1 })}
        />
      </section>

      {data.items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
        </div>
      ) : hasSearch ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
          <span className="mb-4 rounded-2xl bg-muted p-3 text-muted-foreground"><SearchX className="size-6" /></span>
          <h3 className="font-semibold">No agents match “{filters.search}”</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">Try a different name or clear your search to see all your agents.</p>
          <Button variant="outline" className="mt-4" onClick={() => setFilters({ search: "", page: 1 })}>Clear search</Button>
        </div>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
          <span className="mb-4 rounded-2xl bg-primary/10 p-3 text-primary"><Bot className="size-7" /></span>
          <h3 className="text-lg font-semibold">Create your first agent</h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Set an agent’s name and instructions. It can join a meeting and help the group stay focused on the work.</p>
          <Button className="mt-5" onClick={() => setNewAgentOpen(true)}>Create an agent</Button>
        </div>
      )}

      {data.totalPages > 1 && (
        <DataPagination
          totalPages={data.totalPages}
          page={filters.page}
          onPageChange={(page) => setFilters({ page })}
        />
      )}
    </div>
  );
};

export default Agents;

export const AgentLoadingState = () => <LoadingState title="Loading agents..." description="Please wait while we fetch your agents" />;
export const ErrorStateBoundary = () => <ErrorState title="Error loading agents" description="Please try again." />;
