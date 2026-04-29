"use client";
import StatsCard from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useMatches } from "@/hooks/use-ai-partner";
import { client } from "@/lib/api-client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { MessageCircleIcon, UsersIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import { MotionDiv } from "@/components/ui/motion-div";

export default function DashboardPage() {
  const { user } = useUser();
  
  const {
    data: userCommunities,
    isLoading: isLoadingUserCommunities,
  } = useQuery({
    queryKey: ["communities"],
    queryFn: async () => {
      const res = await client.api.communities.$get();
      if (!res.ok) throw new Error("Failed to fetch communities");
      return res.json();
    },
  });

  const { data: allMatches, isLoading: isLoadingMatches } = useMatches();

  const pendingMatchesData = allMatches?.filter((match) => match.status === "pending") || [];
  const activeMatchesData = allMatches?.filter((match) => match.status === "accepted") || [];

  const { data: learningGoals } = useQuery({
    queryKey: ["communityGoals"],
    queryFn: async () => {
      const res = await client.api.communities.goals.$get();
      if (!res.ok) throw new Error("Failed to fetch learning goals");
      return res.json();
    },
    enabled: !!userCommunities?.length,
  });

  if (isLoadingUserCommunities || isLoadingMatches) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-primary font-medium flex items-center gap-2">
          <SparklesIcon className="animate-spin duration-3000" />
          Preparing your learning space...
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <MotionDiv 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <h1 className="page-heading gradient-text text-4xl md:text-5xl lg:text-3xl mb-2">Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Welcome back, <span className="text-foreground font-semibold">{user?.firstName || "Explorer"}</span>! Ready to grow today?
          </p>
        </div>
      </MotionDiv>

      <MotionDiv 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        {pendingMatchesData.length > 0 && (
          <Card className="border-primary/20 bg-primary/5 backdrop-blur-sm shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <SparklesIcon className="size-24 -rotate-12" />
            </div>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <span className="animate-bounce">🎉</span> 
                You have {pendingMatchesData.length} new{" "}
                {pendingMatchesData.length === 1 ? "match" : "matches"}!
              </CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                These learners share your goals. Connect and accelerate your group wisdom.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/chat">
                <Button className="hero-button-primary bg-primary text-black font-bold h-11 px-8">
                  Review Potential Partners
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </MotionDiv>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Communities" value={userCommunities?.length || 0} index={0} />
        <StatsCard title="Learning Goals" value={learningGoals?.length || 0} index={1} />
        <StatsCard title="Active Matches" value={activeMatchesData.length} index={2} />
        <StatsCard title="Pending Matches" value={pendingMatchesData.length} index={3} />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <MotionDiv initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass-card h-full border-white/5 shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <MessageCircleIcon className="size-5 text-primary" />
                  </div>
                  Active Partners
                </CardTitle>
                <CardDescription>Peers you are actively learning with</CardDescription>
              </div>
              <Link href="/chat">
                <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4">
                {activeMatchesData.length === 0 ? (
                  <div className="text-center py-12 px-4 border-2 border-dashed border-white/5 rounded-2xl">
                    <p className="text-muted-foreground italic mb-4">No active learning circles yet.</p>
                    <Link href="/communities">
                      <Button variant="outline" className="hero-button-outline">Find a Community</Button>
                    </Link>
                  </div>
                ) : (
                  activeMatchesData.map((match) => (
                    <Link href={`/chat/${match.id}`} key={match.id} className="group">
                      <Card className="bg-white/5 hover:bg-white/10 transition-all duration-300 border-white/5 shadow-lg group-hover:shadow-primary/5 group-hover:-translate-y-1 overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <UserAvatar
                              name={match.partner.name}
                              imageUrl={match.partner.imageUrl || undefined}
                              size="default"
                              className="ring-2 ring-primary/20 ring-offset-2 ring-offset-background group-hover:ring-primary/50 transition-all"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{match.partner.name}</p>
                              <p className="text-xs text-muted-foreground font-medium truncate mt-0.5">
                                {match.partnerGoals?.map(g => g.title).join(", ") || "Exploring broad topics"}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </MotionDiv>

        <MotionDiv initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Card className="glass-card h-full border-white/5 shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <UsersIcon className="size-5 text-primary" />
                  </div>
                  My Communities
                </CardTitle>
                <CardDescription>Academic & skill-based ecosystems</CardDescription>
              </div>
              <Link href="/communities">
                <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary">Manage</Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {userCommunities?.length === 0 ? (
                  <div className="text-center py-12 px-4 border-2 border-dashed border-white/5 rounded-2xl">
                    <p className="text-muted-foreground italic mb-4">You haven&apos;t joined any ecosystems.</p>
                    <Link href="/communities/all">
                      <Button variant="outline" className="hero-button-outline">Explore Communities</Button>
                    </Link>
                  </div>
                ) : (
                  userCommunities?.map((community) => (
                    <Link href="/communities" key={community.id} className="group block">
                      <Card className="bg-white/5 hover:bg-white/10 transition-all duration-300 border-white/5 shadow-lg group-hover:shadow-primary/5 group-hover:-translate-y-1">
                        <CardContent className="p-4">
                          <p className="font-bold text-foreground group-hover:text-primary transition-colors text-sm">{community.community.name}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">{community.community.description}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </MotionDiv>
      </div>
    </div>
  );
}