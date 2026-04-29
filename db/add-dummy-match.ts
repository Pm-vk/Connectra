import { config } from "dotenv";
config({ path: ".env.local" });

import { db } from "./index";
import { users, communities, communityMembers, learningGoals, matches, conversations, messages } from "./schema";
import { eq, ne } from "drizzle-orm";

async function run() {
  const allUsers = await db.select().from(users);
  
  // Find "real" users (ones not created by the seed script. Seed users have emails like 'free1@email.com' or '... (Pro)')
  const realUsers = allUsers.filter(u => !u.email.includes("free") && !u.email.includes("pro") && !u.name.includes("Pro"));
  
  console.log("Found potential real users:", realUsers.map(u => u.name));

  if (realUsers.length === 0) {
    console.log("No real users found.");
    return;
  }

  const allCommunities = await db.select().from(communities);
  if (allCommunities.length === 0) return;
  const firstCommunity = allCommunities[0];

  // Pick a dummy partner
  const dummyPartner = allUsers.find(u => u.name === "Ankita Kulkarni" || u.name === "Emma Chen (Pro)");
  if (!dummyPartner) return;

  for (const user of realUsers) {
    console.log(`Adding dummy data for ${user.name}...`);
    
    // Ensure they are in the community
    const [existingMember] = await db.select().from(communityMembers).where(eq(communityMembers.userId, user.id));
    if (!existingMember) {
      await db.insert(communityMembers).values({ userId: user.id, communityId: firstCommunity.id });
    }

    // Add a goal
    const [existingGoal] = await db.select().from(learningGoals).where(eq(learningGoals.userId, user.id));
    if (!existingGoal) {
      await db.insert(learningGoals).values({
        userId: user.id,
        communityId: firstCommunity.id,
        title: "Mastering Next.js and AI",
        description: "I want to build cool AI applications.",
        tags: ["ai", "nextjs"]
      });
    }

    // Create a match
    let matchId;
    const existingMatch = await db.select().from(matches).where(eq(matches.user1Id, user.id));
    if (existingMatch.length === 0) {
      const [newMatch] = await db.insert(matches).values({
        user1Id: user.id,
        user2Id: dummyPartner.id,
        communityId: firstCommunity.id,
        status: "accepted"
      }).returning();
      matchId = newMatch.id;
    } else {
      matchId = existingMatch[0].id;
      // Ensure it's accepted
      await db.update(matches).set({ status: "accepted" }).where(eq(matches.id, matchId));
    }

    // Create a conversation
    let convId;
    const existingConv = await db.select().from(conversations).where(eq(conversations.matchId, matchId));
    if (existingConv.length === 0) {
      const [newConv] = await db.insert(conversations).values({ matchId }).returning();
      convId = newConv.id;
    } else {
      convId = existingConv[0].id;
    }

    // Add messages
    const existingMsgs = await db.select().from(messages).where(eq(messages.conversationId, convId));
    if (existingMsgs.length === 0) {
      await db.insert(messages).values([
        { conversationId: convId, senderId: dummyPartner.id, content: "Hi there! I saw we matched. I'm really excited to learn Next.js together." },
        { conversationId: convId, senderId: user.id, content: "Hey! Yes, absolutely. Have you worked with AI SDKs yet?" },
        { conversationId: convId, senderId: dummyPartner.id, content: "A bit! I'm trying to figure out how to stream responses properly." }
      ]);
    }
  }
  
  console.log("Done adding dummy matches and conversations for real users!");
}

run().catch(console.error);
