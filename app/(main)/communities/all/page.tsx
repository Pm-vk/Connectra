"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { ArrowLeftIcon, CheckIcon, LockIcon, PlusIcon, SearchIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import {
  useAllCommunities,
  useCommunities,
  useJoinCommunity,
} from "@/hooks/use-communities";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-users";
import { MotionDiv } from "@/components/ui/motion-div";

export default function AllCommunitiesPage() {
  const {
    data: allCommunities,
    isLoading: isLoadingAllCommunities,
  } = useAllCommunities();

  const { data: user } = useCurrentUser();
  const isPro = user?.isPro;

  const { data: userCommunities } = useCommunities();
  const numberOfCommunities = userCommunities?.length || 0;

  const isJoined = (communityId: string) => {
    return userCommunities?.some(
      (community) => community.community.id === communityId
    );
  };

  const showLockIcon = numberOfCommunities >= 3 && !isPro;

  const joinCommunityMutation = useJoinCommunity();

  const handleJoinCommunity = async (communityId: string) => {
    try {
      await joinCommunityMutation.mutateAsync(communityId);
      toast.success("Welcome to the community!");
    } catch (error) {
      toast.error("Failed to join. Please try again.");
    }
  };

  if (isLoadingAllCommunities) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-primary flex items-center gap-2">
          <SearchIcon className="animate-bounce" />
          Scouting global hubs...
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper max-w-7xl mx-auto px-4 space-y-10">
      <MotionDiv 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-1">
          <Link href="/communities" className="group mb-4 inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeftIcon className="size-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Return to My Hives
          </Link>
          <h1 className="page-heading gradient-text text-4xl md:text-5xl">Global Ecosystems</h1>
          <p className="text-muted-foreground text-lg italic">Find your niche, connect with experts, and scale your potential.</p>
        </div>
      </MotionDiv>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {allCommunities?.map((community, index) => {
          const joined = isJoined(community.id);
          return (
            <MotionDiv 
              key={community.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="glass-card hover:bg-white/10 transition-all duration-300 border-white/5 shadow-xl group overflow-hidden h-full flex flex-col">
                <CardHeader className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <SparklesIcon className="size-5 text-primary" />
                    </div>
                    {joined && (
                      <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 bg-primary text-black rounded-full shadow-lg shadow-primary/20">
                        Joined
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">{community.name}</CardTitle>
                  <CardDescription className="text-sm line-clamp-3 mt-2">{community.description}</CardDescription>
                </CardHeader>
                <CardFooter className="pt-0 p-6">
                  <Button
                    className={`w-full h-11 font-bold transition-all ${
                      joined 
                      ? "bg-white/10 text-muted-foreground border-white/5 cursor-default" 
                      : joinedCommunityMutation.isPending 
                        ? "animate-pulse" 
                        : "hero-button-primary bg-primary text-black"
                    }`}
                    disabled={joined || showLockIcon || joinCommunityMutation.isPending}
                    onClick={() => handleJoinCommunity(community.id)}
                  >
                    {showLockIcon && !joined ? (
                      <div className="flex items-center gap-2">
                        <LockIcon className="size-4" />
                        Upgrade to Pro
                      </div>
                    ) : joined ? (
                      <div className="flex items-center gap-2">
                        <CheckIcon className="size-4" />
                        Member
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <PlusIcon className="size-4" />
                        Join Hive
                      </div>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </MotionDiv>
          );
        })}
      </div>
    </div>
  );
}