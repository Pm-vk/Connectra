"use client";

import { Badge } from "@/components/ui/badge";

import AddLearningGoal from "@/components/communities/add-learning-goal";
import AIMatching from "@/components/communities/ai-matching";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCommunities, useCommunityGoals } from "@/hooks/use-communities";
import { useCurrentUser } from "@/hooks/use-users";
import { BotIcon, LockIcon, PlusIcon, SparklesIcon, TargetIcon } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { MotionDiv } from "@/components/ui/motion-div";

export default function CommunitiesPage() {
  const [activeTab, setActiveTab] = useState<"goals" | "matches">("goals");
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(
    null
  );
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const {
    data: communities,
    isLoading: isLoadingCommunities,
  } = useCommunities();

  const {
    data: communityGoals,
    isLoading: isLoadingCommunityGoals,
  } = useCommunityGoals(selectedCommunity);

  useEffect(() => {
    if (communities && communities.length > 0 && !selectedCommunity) {
      startTransition(() => {
        setSelectedCommunity(communities[0].community.id);
      });
    }
  }, [communities?.length, selectedCommunity]);

  const numberOfCommunities = communities?.length || 0;

  const { data: user } = useCurrentUser();
  const isPro = user?.isPro;

  const showLockIcon = numberOfCommunities >= 3 && !isPro;

  const allTags = Array.from(new Set(communityGoals?.flatMap((g) => g.tags || []) || []));
  const filteredGoals = selectedTag 
    ? communityGoals?.filter((g) => g.tags?.includes(selectedTag)) 
    : communityGoals;

  return (
    <div className="page-wrapper max-w-7xl mx-auto px-4 space-y-10">
      <MotionDiv 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-heading gradient-text text-4xl mb-2">My Learning Space</h1>
        <p className="text-muted-foreground text-lg">Manage your goals and connect with the right partners.</p>
      </MotionDiv>

      <div className="grid gap-8 lg:grid-cols-3">
        <MotionDiv 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card className="border shadow-lg h-fit sticky top-24 bg-card">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2 text-xl">
                {showLockIcon && (
                  <LockIcon className="size-4 text-primary" />
                )}{" "}
                Communities
              </CardTitle>
              <CardDescription className="font-medium text-primary/70">{communities?.length} joined habitats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-6">
              {communities?.map((c) => (
                <Button
                  key={c.community.id}
                  className={`w-full justify-start h-12 transition-all duration-300 font-semibold ${
                    selectedCommunity === c.community.id 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "bg-muted/50 hover:bg-muted text-foreground border-transparent"
                  }`}
                  onClick={() => {
                    setSelectedCommunity(c.community.id);
                  }}
                  variant={selectedCommunity === c.community.id ? "default" : "outline"}
                >
                  <div className="truncate flex-1 text-left">{c.community.name}</div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </MotionDiv>

        <MotionDiv 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border shadow-lg h-full flex flex-col bg-card">
            <CardHeader className="border-b pb-2">
              <div className="flex flex-wrap gap-3 mb-6 p-1 bg-muted/50 rounded-xl w-fit">
                <Button
                  onClick={() => setActiveTab("goals")}
                  variant="ghost"
                  className={`rounded-lg px-6 h-10 transition-all ${
                    activeTab === "goals" 
                    ? "bg-primary text-black font-bold shadow-md" 
                    : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <TargetIcon className="size-4 mr-2" />
                  My Goals
                </Button>
                <Button
                  onClick={() => setActiveTab("matches")}
                  variant="ghost"
                  className={`rounded-lg px-6 h-10 transition-all ${
                    activeTab === "matches" 
                    ? "bg-primary text-black font-bold shadow-md" 
                    : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <SparklesIcon className="size-4 mr-2" />
                  AI Matching
                </Button>
              </div>
              <CardTitle className="text-2xl gradient-text">
                {activeTab === "goals"
                  ? "Strategic Learning Goals"
                  : "Hyper-Relevant Partners"}
              </CardTitle>
              <CardDescription className="text-base">
                {activeTab === "goals"
                  ? `Focusing on ${communityGoals?.length || 0} core objectives`
                  : "AI-curated experts and explorers matching your trajectory"}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-8 flex-1">
              {activeTab === "goals" ? (
                <div className="space-y-4">
                  {allTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Button
                        variant={selectedTag === null ? "default" : "outline"}
                        size="sm"
                        className="h-7 text-xs rounded-full"
                        onClick={() => setSelectedTag(null)}
                      >
                        All
                      </Button>
                      {allTags.map((tag) => (
                        <Button
                          key={tag}
                          variant={selectedTag === tag ? "default" : "outline"}
                          size="sm"
                          className="h-7 text-xs rounded-full"
                          onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                        >
                          {tag}
                        </Button>
                      ))}
                    </div>
                  )}
                  {filteredGoals?.map((c) => (
                    <MotionDiv
                      key={c.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card className="bg-card border hover:bg-muted/50 transition-all duration-300 shadow-sm group relative">
                        <CardHeader className="p-5">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg group-hover:text-primary transition-colors flex items-center gap-3">
                              <PlusIcon className="size-4 text-primary/50" />
                              {c.title}
                            </CardTitle>
                          </div>
                          <CardDescription className="text-sm italic">{c.description || "No description provided."}</CardDescription>
                          {c.tags && c.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {c.tags.map((tag: string) => (
                                <Badge key={tag} variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </CardHeader>
                      </Card>
                    </MotionDiv>
                  ))}
                  <div className="pt-4">
                    <AddLearningGoal
                      selectedCommunityId={selectedCommunity!}
                      showLockIcon={showLockIcon}
                    />
                  </div>
                </div>
              ) : (
                <AIMatching
                  totalGoals={communityGoals?.length || 0}
                  selectedCommunityId={selectedCommunity!}
                  showLockIcon={showLockIcon}
                />
              )}
            </CardContent>
          </Card>
        </MotionDiv>
      </div>
    </div>
  );
}