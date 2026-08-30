"use client";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bot, CalendarPlus, ArrowRight } from "lucide-react";

const HomeView = () => {
  const { data: session } = authClient.useSession();

  const signoutHandler = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          redirect("/sign-in");
        },
      },
    });
  };

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}!
          </h1>
          <p className="text-muted-foreground">
            What would you like to do today?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
          <Link href="/agents" className="group">
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl border bg-card hover:bg-accent/50 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Bot className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold">Manage Agents</h3>
                <p className="text-sm text-muted-foreground">Create or edit your AI agents</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link href="/meetings" className="group">
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl border bg-card hover:bg-accent/50 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <CalendarPlus className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Meetings</h3>
                <p className="text-sm text-muted-foreground">View or start new meetings</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>

        <div className="pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={signoutHandler}
          >
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomeView;
