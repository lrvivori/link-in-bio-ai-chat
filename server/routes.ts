import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { links, customContext, insertCustomContextSchema } from "@shared/schema";
import { asc, eq } from "drizzle-orm";
import { getChatResponse } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/links - Fetch all links from database
  app.get("/api/links", async (req, res) => {
    try {
      const allLinks = await db.select().from(links).orderBy(asc(links.order));
      res.json(allLinks);
    } catch (error) {
      console.error("Error reading links:", error);
      res.status(500).json({ error: "Failed to load links" });
    }
  });

  // POST /api/chat - Handle chat messages with conversation history
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const reply = await getChatResponse(messages);
      
      res.json({ reply });
    } catch (error) {
      console.error("Error in chat endpoint:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // GET /api/context - Get all custom context entries
  app.get("/api/context", async (req, res) => {
    try {
      const context = await db.select().from(customContext);
      res.json(context);
    } catch (error) {
      console.error("Error fetching context:", error);
      res.status(500).json({ error: "Failed to fetch context" });
    }
  });

  // PUT /api/context/:key - Update or create a context entry
  app.put("/api/context/:key", async (req, res) => {
    try {
      const { key } = req.params;
      const { value } = req.body;
      
      if (!value || typeof value !== "string") {
        return res.status(400).json({ error: "Value is required and must be a string" });
      }

      const validated = insertCustomContextSchema.parse({ key, value });
      
      // Check if context entry exists
      const [existing] = await db.select().from(customContext).where(eq(customContext.key, key));
      
      if (existing) {
        // Update existing
        const [updated] = await db
          .update(customContext)
          .set({ value, updatedAt: new Date() })
          .where(eq(customContext.key, key))
          .returning();
        res.json(updated);
      } else {
        // Insert new
        const [created] = await db
          .insert(customContext)
          .values(validated)
          .returning();
        res.json(created);
      }
    } catch (error) {
      console.error("Error updating context:", error);
      res.status(500).json({ error: "Failed to update context" });
    }
  });

  // DELETE /api/context/:key - Delete a context entry
  app.delete("/api/context/:key", async (req, res) => {
    try {
      const { key } = req.params;
      
      await db.delete(customContext).where(eq(customContext.key, key));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting context:", error);
      res.status(500).json({ error: "Failed to delete context" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
