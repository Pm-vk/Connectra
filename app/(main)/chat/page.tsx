"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useMatches } from "@/hooks/use-ai-partner";
import { MessageCircleIcon, SparklesIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { MotionDiv } from "@/components/ui/motion-div";
import { Button } from "@/components/ui/button";

export default function ChatPage() {
  const { data: matches, isLoading } = useMatches();

  const activeMatches = matches?.filter(m => m.status === "accepted") || [];
  const pendingMatches = matches?.filter(m => m.status === "pending") || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-primary flex items-center gap-2">
          <MessageCircleIcon className="animate-bounce" />
          Opening secure channels...
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper max-w-6xl mx-auto px-4 space-y-10">
      <MotionDiv 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-heading gradient-text text-4xl mb-2">My Conversations</h1>
        <p className="text-muted-foreground text-lg">Synchronize with your learning network.</p>
      </MotionDiv>

      <div className="grid gap-8 md:grid-cols-2">
        <MotionDiv 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          <h2 className="text-2xl font-bold flex items-center gap-2 px-1">
            <div className="p-2 bg-primary/10 rounded-lg">
              <MessageCircleIcon className="size-5 text-primary" />
            </div>
            Active Connections
          </h2>
          {activeMatches.length === 0 ? (
            <Card className="glass-card border-dashed border-white/10 shadow-none bg-transparent">
              <CardContent className="p-10 text-center text-muted-foreground italic">
                No active conversations yet. Find a partner in your communities!
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeMatches.map((match) => (
                <Link href={`/chat/${match.id}`} key={match.id} className="block group">
                  <Card className="glass-card hover:bg-white/10 transition-all duration-300 border-white/5 shadow-xl group-hover:-translate-y-1 overflow-hidden">
                    <CardHeader className="p-5">
                      <div className="flex items-center gap-4">
                        <UserAvatar 
                          name={match.partner.name} 
                          imageUrl={match.partner.imageUrl} 
                          className="ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all"
                        />
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg group-hover:text-primary transition-colors">{match.partner.name}</CardTitle>
                          <CardDescription className="text-xs font-medium text-primary/70">
                            {match.community?.name}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </MotionDiv>

        <MotionDiv 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <h2 className="text-2xl font-bold flex items-center gap-2 px-1">
            <div className="p-2 bg-primary/10 rounded-lg">
              <SparklesIcon className="size-5 text-primary" />
            </div>
            New Proposals
          </h2>
          {pendingMatches.length === 0 ? (
            <Card className="glass-card border-dashed border-white/10 shadow-none bg-transparent">
              <CardContent className="p-10 text-center text-muted-foreground italic">
                No new matches to review right now.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingMatches.map((match) => (
                <Card key={match.id} className="glass-card border-white/5 shadow-xl overflow-hidden relative group">
                  <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                    <UsersIcon className="size-12" />
                  </div>
                  <CardHeader className="p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <UserAvatar name={match.partner.name} imageUrl={match.partner.imageUrl} />
                        <div className="min-w-0">
                          <CardTitle className="text-lg">{match.partner.name}</CardTitle>
                          <CardDescription className="text-xs line-clamp-1">
                            <span className="font-bold text-primary/70">GOAL:</span> {match.partnerGoals?.map(g => g.title).join(", ")}
                          </CardDescription>
                        </div>
                      </div>
                      <Link href={`/chat/${match.id}`}>
                        <Button className="hero-button-primary bg-primary text-black font-bold h-9 px-6 text-xs shrink-0">Review</Button>
                      </Link>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </MotionDiv>
      </div>
    </div>
  );
}
