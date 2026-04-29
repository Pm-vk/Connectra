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
import { LockIcon, PlusIcon, SparklesIcon, TargetIcon } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { MotionDiv } from "@/components/ui/motion-div";

export default function CommunitiesPage() {
  const [activeTab, setActiveTab] = useState<"goals" | "matches">("goals");
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const { data: communities } = useCommunities();
  const { data: communityGoals } = useCommunityGoals(selectedCommunity);
  const { data: user } = useCurrentUser();

  useEffect(() => {
    if (communities && communities.length > 0 && !selectedCommunity) {
      startTransition(() => {
        setSelectedCommunity(communities[0].community.id);
      });
    }
  }, [communities?.length, selectedCommunity]);

  const numberOfCommunities = communities?.length || 0;
  const isPro = user?.isPro;
  const showLockIcon = numberOfCommunities >= 3 && !isPro;

  const allTags = Array.from(
    new Set(communityGoals?.flatMap((g) => g.tags || []) || [])
  );
  const filteredGoals = selectedTag
    ? communityGoals?.filter((g) => g.tags?.includes(selectedTag))
    : communityGoals;

  return (
    /* ── Page wrapper: responsive padding & max-width ── */
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5 sm:space-y-8">

      {/* ── Heading ── */}
      <MotionDiv initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight gradient-text mb-1">
          My Learning Space
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Manage your goals and connect with the right partners.
        </p>
      </MotionDiv>

      {/*
        Layout strategy:
        – Mobile  : single column; communities shown as horizontal scrollable chips
        – Desktop : 1/3 sidebar + 2/3 main content (side-by-side)
      */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8 items-start">

        {/* ────── Community selector ────── */}
        <MotionDiv
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          {/* Mobile-only: horizontal chip scroller */}
          <div className="lg:hidden">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              {showLockIcon && <LockIcon className="size-3 text-primary" />}
              Communities ({numberOfCommunities})
            </p>
            <div
              className="flex gap-2 overflow-x-auto pb-2"
              style={{ scrollbarWidth: "none" }}
            >
              {communities?.map((c) => (
                <button
                  key={c.community.id}
                  onClick={() => setSelectedCommunity(c.community.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
                    selectedCommunity === c.community.id
                      ? "bg-primary text-primary-foreground border-primary shadow"
                      : "bg-muted/50 text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {c.community.name}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop-only: sticky sidebar card */}
          <Card className="hidden lg:block border shadow-lg h-fit sticky top-24 bg-card">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2 text-xl">
                {showLockIcon && <LockIcon className="size-4 text-primary" />}
                Communities
              </CardTitle>
              <CardDescription className="font-medium text-primary/70">
                {numberOfCommunities} joined habitats
              </CardDescription>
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
                  onClick={() => setSelectedCommunity(c.community.id)}
                  variant={selectedCommunity === c.community.id ? "default" : "outline"}
                >
                  <div className="truncate flex-1 text-left text-sm">
                    {c.community.name}
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </MotionDiv>

        {/* ────── Main content ────── */}
        <MotionDiv
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border shadow-lg bg-card flex flex-col">

            {/* Tab bar + section title */}
            <CardHeader className="border-b p-4 sm:p-6 pb-3 sm:pb-4">
              {/* Tabs fill the full width evenly */}
              <div className="flex w-full gap-1 sm:gap-2 mb-4 p-1 bg-muted/50 rounded-xl">
                <Button
                  onClick={() => setActiveTab("goals")}
                  variant="ghost"
                  className={`flex-1 rounded-lg h-9 sm:h-10 transition-all text-xs sm:text-sm ${
                    activeTab === "goals"
                      ? "bg-primary text-primary-foreground font-bold shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <TargetIcon className="size-3.5 sm:size-4 mr-1 sm:mr-2 shrink-0" />
                  My Goals
                </Button>
                <Button
                  onClick={() => setActiveTab("matches")}
                  variant="ghost"
                  className={`flex-1 rounded-lg h-9 sm:h-10 transition-all text-xs sm:text-sm ${
                    activeTab === "matches"
                      ? "bg-primary text-primary-foreground font-bold shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <SparklesIcon className="size-3.5 sm:size-4 mr-1 sm:mr-2 shrink-0" />
                  AI Matching
                </Button>
              </div>

              <CardTitle className="text-lg sm:text-2xl gradient-text">
                {activeTab === "goals" ? "Strategic Learning Goals" : "Hyper-Relevant Partners"}
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-1">
                {activeTab === "goals"
                  ? `Focusing on ${communityGoals?.length || 0} core objectives`
                  : "AI-curated experts and explorers matching your trajectory"}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 flex-1">
              {activeTab === "goals" ? (
                <div className="space-y-4">

                  {/* Tag filter chips */}
                  {allTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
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
                          onClick={() =>
                            setSelectedTag(tag === selectedTag ? null : tag)
                          }
                        >
                          {tag}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Goal cards */}
                  {filteredGoals?.map((c) => (
                    <MotionDiv
                      key={c.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card className="bg-card border hover:bg-muted/50 transition-all duration-300 shadow-sm group">
                        <CardHeader className="p-4 sm:p-5">
                          <CardTitle className="text-sm sm:text-base group-hover:text-primary transition-colors flex items-start gap-2">
                            <PlusIcon className="size-4 text-primary/50 shrink-0 mt-0.5" />
                            <span className="break-words">{c.title}</span>
                          </CardTitle>
                          <CardDescription className="text-xs sm:text-sm italic pl-6">
                            {c.description || "No description provided."}
                          </CardDescription>
                          {c.tags && c.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2 pl-6">
                              {c.tags.map((tag: string) => (
                                <Badge
                                  key={tag}
                                  variant="secondary"
                                  className="text-[10px] bg-primary/10 text-primary border-primary/20"
                                >
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </CardHeader>
                      </Card>
                    </MotionDiv>
                  ))}

                  <div className="pt-2">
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