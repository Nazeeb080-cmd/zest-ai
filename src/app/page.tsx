import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bot, Mic, FileText, MessageSquare, Sparkles, Zap, Shield, Clock } from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const metadata = {
    title: "Zest AI — AI-Powered Meeting Agents",
    description: "Transform your meetings with intelligent AI agents that join calls, take notes, generate summaries, and answer follow-up questions.",
};

export default async function LandingPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    return (
        <div className="min-h-screen bg-[#0a0a0b] text-white overflow-hidden relative">
            {/* Ambient background gradient */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[#06c13e]/10 rounded-full blur-[128px]" />
                <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />
            </div>

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between max-w-6xl mx-auto px-6 py-6">
                <Link href="/" className="flex items-center gap-3">
                    <div className="bg-white/10 rounded-xl p-2 backdrop-blur-sm border border-white/5">
                        <Image src="/logo.svg" width={28} height={28} alt="Zest AI" />
                    </div>
                    <span className="text-xl font-semibold tracking-tight">Zest AI</span>
                </Link>
                <div className="flex items-center gap-4">
                    {session ? (
                        <>
                            <div className="flex items-center gap-3 border border-white/10 rounded-full pl-1.5 pr-4 py-1.5 backdrop-blur-sm">
                                {session.user.image ? (
                                    <img
                                        src={session.user.image}
                                        alt={session.user.name || "User"}
                                        className="w-8 h-8 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#06c13e]/20 flex items-center justify-center text-[#06c13e] text-sm font-semibold">
                                        {session.user.name?.charAt(0)?.toUpperCase() || "U"}
                                    </div>
                                )}
                                <span className="text-sm text-white/80">{session.user.name}</span>
                            </div>
                            <Link
                                href="/meetings"
                                className="text-sm bg-[#06c13e] hover:bg-[#05a835] text-black font-medium px-5 py-2.5 rounded-lg transition-all hover:shadow-lg hover:shadow-[#06c13e]/20"
                            >
                                Go to Dashboard
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/sign-in"
                                className="text-sm text-white/60 hover:text-white transition-colors px-4 py-2"
                            >
                                Sign in
                            </Link>
                            <Link
                                href="/sign-up"
                                className="text-sm bg-[#06c13e] hover:bg-[#05a835] text-black font-medium px-5 py-2.5 rounded-lg transition-all hover:shadow-lg hover:shadow-[#06c13e]/20"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32">
                <div className="flex flex-col items-center text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
                        <Sparkles className="w-3.5 h-3.5 text-[#06c13e]" />
                        <span className="text-xs text-white/70 font-medium">AI-Powered Meeting Intelligence</span>
                    </div>

                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] max-w-4xl">
                        Your meetings,{" "}
                        <span className="bg-gradient-to-r from-[#06c13e] via-emerald-400 to-teal-400 bg-clip-text text-transparent">
                            supercharged
                        </span>{" "}
                        with AI
                    </h1>

                    <p className="mt-6 text-lg sm:text-xl text-white/50 max-w-2xl leading-relaxed">
                        Create custom AI agents that join your calls in real-time, capture every detail,
                        generate intelligent summaries, and answer your questions long after the meeting ends.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-4 mt-10">
                        {session ? (
                            <Link
                                href="/meetings"
                                className="group flex items-center gap-2 bg-[#06c13e] hover:bg-[#05a835] text-black font-semibold px-8 py-3.5 rounded-xl transition-all hover:shadow-xl hover:shadow-[#06c13e]/25 text-base"
                            >
                                Go to Dashboard
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/sign-up"
                                    className="group flex items-center gap-2 bg-[#06c13e] hover:bg-[#05a835] text-black font-semibold px-8 py-3.5 rounded-xl transition-all hover:shadow-xl hover:shadow-[#06c13e]/25 text-base"
                                >
                                    Start for free
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                                <Link
                                    href="/sign-in"
                                    className="flex items-center gap-2 text-white/60 hover:text-white border border-white/10 hover:border-white/20 px-8 py-3.5 rounded-xl transition-all text-base backdrop-blur-sm"
                                >
                                    Sign in to dashboard
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Floating visual element */}
                <div className="relative mt-20 mx-auto max-w-4xl">
                    <div className="relative bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/10 rounded-2xl p-1 backdrop-blur-sm">
                        <div className="bg-[#111113] rounded-xl p-8 sm:p-12">
                            <div className="flex items-start gap-6">
                                {/* Agent avatar */}
                                <div className="shrink-0">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#06c13e] to-emerald-600 flex items-center justify-center shadow-lg shadow-[#06c13e]/20">
                                        <Bot className="w-7 h-7 text-black" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h3 className="font-semibold text-white">Meeting Agent</h3>
                                        <span className="text-[10px] font-medium bg-[#06c13e]/15 text-[#06c13e] px-2 py-0.5 rounded-full">LIVE</span>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="bg-white/5 rounded-lg px-4 py-3 border border-white/5">
                                            <p className="text-sm text-white/70 leading-relaxed">
                                                &ldquo;The team discussed the Q4 roadmap priorities. Key decisions: migrate the auth system by end of month,
                                                launch the new dashboard by December 15th, and schedule user testing for the onboarding flow.&rdquo;
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-[#06c13e] animate-pulse" />
                                                <span className="text-[11px] text-white/40">Recording &amp; transcribing</span>
                                            </div>
                                            <span className="text-[11px] text-white/30">•</span>
                                            <span className="text-[11px] text-white/40">12:34 elapsed</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Glow effect */}
                    <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-[#06c13e]/20 to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
            </section>

            {/* Features Grid */}
            <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
                <div className="text-center mb-16">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Everything you need for{" "}
                        <span className="text-[#06c13e]">smarter meetings</span>
                    </h2>
                    <p className="mt-4 text-white/40 text-lg max-w-xl mx-auto">
                        From real-time transcription to intelligent post-meeting chat — Zest AI handles it all.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[
                        {
                            icon: Bot,
                            title: "Custom AI Agents",
                            description: "Create personalized agents with custom instructions tailored to your meeting style and needs.",
                            color: "#06c13e",
                        },
                        {
                            icon: Mic,
                            title: "Real-time Voice AI",
                            description: "AI agents join your calls with voice capabilities, participating naturally in the conversation.",
                            color: "#10b981",
                        },
                        {
                            icon: FileText,
                            title: "Auto Summaries",
                            description: "Get structured, intelligent summaries generated automatically when your meeting ends.",
                            color: "#34d399",
                        },
                        {
                            icon: MessageSquare,
                            title: "Post-Meeting Chat",
                            description: "Ask your AI agent questions about the meeting long after it's over. It remembers everything.",
                            color: "#6ee7b7",
                        },
                        {
                            icon: Clock,
                            title: "Full Transcripts",
                            description: "Searchable, speaker-tagged transcriptions with timestamps for every meeting.",
                            color: "#a7f3d0",
                        },
                        {
                            icon: Shield,
                            title: "Secure & Private",
                            description: "Your meeting data is encrypted and processed securely. You're always in control.",
                            color: "#d1fae5",
                        },
                    ].map((feature, i) => (
                        <div
                            key={i}
                            className="group relative bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-white/10 rounded-2xl p-6 transition-all duration-300"
                        >
                            <div
                                className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                                style={{ backgroundColor: `${feature.color}15` }}
                            >
                                <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
                            </div>
                            <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                            <p className="text-sm text-white/40 leading-relaxed">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How it works */}
            <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
                <div className="text-center mb-16">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Three steps to{" "}
                        <span className="text-[#06c13e]">better meetings</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        {
                            step: "01",
                            title: "Create an Agent",
                            description: "Set up your AI agent with custom instructions and personality for your meetings.",
                        },
                        {
                            step: "02",
                            title: "Start a Meeting",
                            description: "Schedule or jump into a call. Your AI agent joins automatically and starts listening.",
                        },
                        {
                            step: "03",
                            title: "Get Insights",
                            description: "Receive summaries, browse transcripts, and chat with your agent about what was discussed.",
                        },
                    ].map((item, i) => (
                        <div key={i} className="relative">
                            <div className="text-[80px] font-black text-white/[0.03] leading-none mb-2">
                                {item.step}
                            </div>
                            <h3 className="text-lg font-semibold text-white -mt-6 ml-1">{item.title}</h3>
                            <p className="mt-2 text-sm text-white/40 leading-relaxed ml-1">{item.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative z-10 max-w-6xl mx-auto px-6 pb-20">
                <div className="relative bg-gradient-to-br from-[#06c13e]/10 to-emerald-900/10 border border-[#06c13e]/20 rounded-3xl p-12 sm:p-16 text-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#06c13e]/5 via-transparent to-[#06c13e]/5 pointer-events-none" />
                    <div className="relative">
                        <Zap className="w-10 h-10 text-[#06c13e] mx-auto mb-6" />
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                            Ready to transform your meetings?
                        </h2>
                        <p className="text-white/50 text-lg max-w-lg mx-auto mb-8">
                            Join now and let AI handle the heavy lifting while you focus on what matters.
                        </p>
                        <Link
                            href="/sign-up"
                            className="inline-flex items-center gap-2 bg-[#06c13e] hover:bg-[#05a835] text-black font-semibold px-8 py-3.5 rounded-xl transition-all hover:shadow-xl hover:shadow-[#06c13e]/25 text-base"
                        >
                            Get started for free
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/5 mt-10">
                <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Image src="/logo.svg" width={20} height={20} alt="Zest AI" />
                        <span className="text-sm text-white/30">Zest AI © {new Date().getFullYear()}</span>
                    </div>
                    <div className="flex items-center gap-6">
                        {session ? (
                            <Link href="/meetings" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/sign-in" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                                    Sign in
                                </Link>
                                <Link href="/sign-up" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}
