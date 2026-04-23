import {
  createMatch,
  getGoalsByUserAndCommunity,
  getGoalsByUsersAndCommunity,
  getMembersInCommunity,
  getPartnerUserId,
  getUserMatchesInCommunity,
  getUsersByIds,
} from "./db-helpers";
import { getOrCreateUserByClerkId } from "./user-utils";
import { conversationSummaries, learningGoals, messages } from "@/db/schema";
import { db } from "@/db";
import { desc, eq } from "drizzle-orm";

export const aiMatchUsers = async (
  user: NonNullable<Awaited<ReturnType<typeof getOrCreateUserByClerkId>>>,
  communityId: string
) => {
  try {
    const currentUserGoals = await getGoalsByUserAndCommunity(user.id, communityId);
    const members = await getMembersInCommunity(communityId, user.id);
    const existingMatches = await getUserMatchesInCommunity(user.id, communityId);

    const existingMatchUserIds = new Set(
      existingMatches.map((m) => getPartnerUserId(m, user.id))
    );

    const potentialMemberIds = members
      .filter((m) => !existingMatchUserIds.has(m.user.id))
      .map((m) => m.user.id);

    const goalsMap = await getGoalsByUsersAndCommunity(potentialMemberIds, communityId);

    const scores = potentialMemberIds.map((partnerId) => {
      const partnerGoals = goalsMap.get(partnerId) || [];
      let score = 0;

      for (const userGoal of currentUserGoals) {
        for (const partnerGoal of partnerGoals) {
          // Simple keyword match for mock "AI" matching
          const userWords = userGoal.title.toLowerCase().split(/\s+/);
          const partnerWords = partnerGoal.title.toLowerCase().split(/\s+/);
          const commonWords = userWords.filter((w) => partnerWords.includes(w) && w.length > 3);
          score += commonWords.length;
        }
      }
      return { userId: partnerId, score };
    });

    // Sort by score and take top 3
    const bestMatches = scores
      .filter((s) => s.score > 0 || members.length < 5) // Be generous in small groups
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const createdMatches = [];
    for (const matchInfo of bestMatches) {
      const member = members.find((m) => m.user.id === matchInfo.userId);
      if (member) {
        const match = await createMatch(user.id, member.user.id, communityId);
        createdMatches.push({
          ...match,
          partnerName: member.user.name,
        });
      }
    }

    return {
      matched: createdMatches.length,
      matches: createdMatches,
    };
  } catch (error) {
    console.error("Error matching users", error);
    return {
      matched: 0,
      matches: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const generateAISummaries = async (
  conversationId: string,
  conversationMessages: (typeof messages.$inferSelect)[]
) => {
  try {
    const [summary] = await db
      .insert(conversationSummaries)
      .values({
        conversationId,
        summary: `A conversation with ${conversationMessages.length} messages about learning together.`,
        actionItems: ["Set up a study session", "Share resources"],
        keyPoints: ["Discussed project goals", "Shared previous experience"],
        nextSteps: ["Follow up next week"],
      })
      .returning();

    return summary;
  } catch (error) {
    console.error("Error generating summary", error);
    throw new Error("Error generating summary");
  }
};

export const getLatestConversationSummary = async (conversationId: string) => {
  const [summary] = await db
    .select()
    .from(conversationSummaries)
    .where(eq(conversationSummaries.conversationId, conversationId))
    .orderBy(desc(conversationSummaries.generatedAt))
    .limit(1);

  return summary || null;
};