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
    /* ─── Page wrapper: full-width on mobile, centred + padded on larger screens ─── */
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-10">

      {/* ── Hero heading ── */}
      <MotionDiv
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight gradient-text">
          Dashboard
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Welcome back,{" "}
          <span className="text-foreground font-semibold">
            {user?.firstName || "Explorer"}
          </span>! Ready to grow today?
        </p>
      </MotionDiv>

      {/* ── Pending-match banner ── */}
      <MotionDiv
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        {pendingMatchesData.length > 0 && (
          <Card className="border-primary/20 bg-primary/5 shadow-xl relative overflow-hidden group">
            {/* decorative sparkle – hidden on very small screens */}
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity hidden sm:block">
              <SparklesIcon className="size-20 -rotate-12" />
            </div>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg sm:text-2xl flex items-center gap-2">
                <span className="animate-bounce">🎉</span>
                You have {pendingMatchesData.length} new{" "}
                {pendingMatchesData.length === 1 ? "match" : "matches"}!
              </CardTitle>
              <CardDescription className="text-sm sm:text-base text-muted-foreground">
                These learners share your goals. Connect and accelerate your group wisdom.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
              <Link href="/chat">
                {/* full-width button on mobile, auto on larger */}
                <Button className="hero-button-primary bg-primary text-black font-bold h-11 w-full sm:w-auto px-6 sm:px-8">
                  Review Potential Partners
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </MotionDiv>

      {/* ── Stats grid: 2 cols on mobile, 4 on large ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatsCard title="Communities"    value={userCommunities?.length || 0} index={0} />
        <StatsCard title="Learning Goals" value={learningGoals?.length || 0}   index={1} />
        <StatsCard title="Active Matches" value={activeMatchesData.length}      index={2} />
        <StatsCard title="Pending"        value={pendingMatchesData.length}     index={3} />
      </div>

      {/* ── Two-column section: stacks on mobile, side-by-side on large ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">

        {/* Active Partners card */}
        <MotionDiv initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <Card className="h-full border shadow-lg bg-card">
            <CardHeader className="flex flex-row items-center justify-between border-b pb-4 p-4 sm:p-6">
              <div className="space-y-1 min-w-0 flex-1">
                <CardTitle className="text-base sm:text-xl flex items-center gap-2">
                  <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg shrink-0">
                    <MessageCircleIcon className="size-4 sm:size-5 text-primary" />
                  </div>
                  Active Partners
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Peers you are actively learning with
                </CardDescription>
              </div>
              <Link href="/chat">
                <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary text-xs sm:text-sm shrink-0 ml-2">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-4 sm:pt-6">
              <div className="flex flex-col gap-3">
                {activeMatchesData.length === 0 ? (
                  <div className="text-center py-8 px-4 border-2 border-dashed border-border rounded-2xl">
                    <p className="text-muted-foreground italic mb-4 text-sm">
                      No active learning circles yet.
                    </p>
                    <Link href="/communities">
                      <Button variant="outline" className="w-full sm:w-auto">
                        Find a Community
                      </Button>
                    </Link>
                  </div>
                ) : (
                  activeMatchesData.map((match) => (
                    <Link href={`/chat/${match.id}`} key={match.id} className="group">
                      <Card className="bg-muted/30 hover:bg-muted/60 transition-all duration-300 border shadow-sm group-hover:-translate-y-0.5">
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={match.partner.name}
                              imageUrl={match.partner.imageUrl || undefined}
                              size="default"
                              className="ring-2 ring-primary/20 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                                {match.partner.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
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

        {/* My Communities card */}
        <MotionDiv initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Card className="h-full border shadow-lg bg-card">
            <CardHeader className="flex flex-row items-center justify-between border-b pb-4 p-4 sm:p-6">
              <div className="space-y-1 min-w-0 flex-1">
                <CardTitle className="text-base sm:text-xl flex items-center gap-2">
                  <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg shrink-0">
                    <UsersIcon className="size-4 sm:size-5 text-primary" />
                  </div>
                  My Communities
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Academic &amp; skill-based ecosystems
                </CardDescription>
              </div>
              <Link href="/communities">
                <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary text-xs sm:text-sm shrink-0 ml-2">
                  Manage
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-4 sm:pt-6">
              <div className="space-y-3">
                {userCommunities?.length === 0 ? (
                  <div className="text-center py-8 px-4 border-2 border-dashed border-border rounded-2xl">
                    <p className="text-muted-foreground italic mb-4 text-sm">
                      You haven&apos;t joined any ecosystems.
                    </p>
                    <Link href="/communities/all">
                      <Button variant="outline" className="w-full sm:w-auto">
                        Explore Communities
                      </Button>
                    </Link>
                  </div>
                ) : (
                  userCommunities?.map((community) => (
                    <Link href="/communities" key={community.id} className="group block">
                      <Card className="bg-muted/30 hover:bg-muted/60 transition-all duration-300 border shadow-sm group-hover:-translate-y-0.5">
                        <CardContent className="p-3 sm:p-4">
                          <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                            {community.community.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">
                            {community.community.description}
                          </p>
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
