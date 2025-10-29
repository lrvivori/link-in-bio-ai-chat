import { db } from "../server/db";
import { links } from "@shared/schema";
import * as fs from "fs";
import * as path from "path";

async function migrateLinks() {
  try {
    const linksFilePath = path.join(process.cwd(), "links.json");
    const linksData = JSON.parse(fs.readFileSync(linksFilePath, "utf-8"));
    
    console.log(`Migrating ${linksData.length} links to database...`);
    
    for (let i = 0; i < linksData.length; i++) {
      const link = linksData[i];
      await db.insert(links).values({
        label: link.label,
        url: link.url,
        order: i,
      });
      console.log(`✓ Migrated: ${link.label}`);
    }
    
    console.log("✅ Successfully migrated all links to database");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

migrateLinks();
