import { config } from "dotenv";
config({ path: ".env.local" });

import { db } from "./index";
import { users, communities } from "./schema";
import { eq, ilike } from "drizzle-orm";

async function run() {
  console.log("Renaming dummy data...");
  
  // Rename users
  await db.update(users)
    .set({ name: "Alex Chen", email: "alex.chen.pro@email.com" })
    .where(eq(users.name, "Ankita Kulkarni"));
    
  await db.update(users)
    .set({ name: "Sarah Jenkins", email: "sarah.j@email.com" })
    .where(eq(users.name, "Ankita K"));

  // Rename the community
  await db.update(communities)
    .set({ 
      name: "Frontend Masterclass Community", 
      description: "Community for advanced frontend development, coding tips, and career advice" 
    })
    .where(ilike(communities.name, "%Ankita%"));

  console.log("Renaming complete!");
}

run().catch(console.error);
