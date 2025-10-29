import { db } from "../server/db";
import { customContext } from "@shared/schema";

async function seedContext() {
  try {
    console.log("Seeding custom context...");
    
    const contextData = [
      {
        key: "Bio",
        value: "A passionate entrepreneur and creator focused on wellness, investing, AI innovation, and writing."
      },
      {
        key: "Wellness Link",
        value: "My wellness journey and health tips. I share insights on mindfulness, nutrition, and mental health."
      },
      {
        key: "Investing Link",
        value: "Investment strategies and financial wisdom. I write about long-term investing, portfolio management, and financial independence."
      },
      {
        key: "AI Builds Link",
        value: "My AI projects and experiments. I build innovative AI applications and share tutorials on modern AI development."
      },
      {
        key: "Book Link",
        value: "My published book and writing. I write about entrepreneurship, personal growth, and technology."
      }
    ];
    
    for (const context of contextData) {
      await db.insert(customContext).values(context).onConflictDoNothing();
      console.log(`✓ Added context: ${context.key}`);
    }
    
    console.log("✅ Successfully seeded custom context");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedContext();
