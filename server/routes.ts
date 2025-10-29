import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { links, customContext, insertCustomContextSchema, chatConversations, chatMessages, insertChatMessageSchema, linkClicks } from "@shared/schema";
import { asc, eq, desc } from "drizzle-orm";
import { getChatResponse as getOpenAIChatResponse } from "./openai";
import { getChatResponse as getAnthropicChatResponse } from "./anthropic";
import { z } from "zod";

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
      const { messages, sessionId, provider = "openai" } = req.body;
      
      // Validate provider
      const providerSchema = z.enum(["openai", "anthropic"]);
      const providerResult = providerSchema.safeParse(provider);
      
      if (!providerResult.success) {
        return res.status(400).json({ error: "Invalid provider. Must be 'openai' or 'anthropic'" });
      }
      
      const validatedProvider = providerResult.data;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      // Route to correct AI provider
      const reply = validatedProvider === "anthropic" 
        ? await getAnthropicChatResponse(messages)
        : await getOpenAIChatResponse(messages);
      
      // Save conversation if sessionId provided
      if (sessionId) {
        try {
          // Get or create conversation
          let [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.sessionId, sessionId));
          
          if (!conversation) {
            [conversation] = await db
              .insert(chatConversations)
              .values({ sessionId, provider: validatedProvider })
              .returning();
          } else {
            // Update conversation timestamp
            [conversation] = await db
              .update(chatConversations)
              .set({ updatedAt: new Date() })
              .where(eq(chatConversations.id, conversation.id))
              .returning();
          }
          
          // Save the latest user message and assistant response
          const latestUserMessage = messages[messages.length - 1];
          if (latestUserMessage) {
            await db.insert(chatMessages).values({
              id: `msg_${Date.now()}_${Math.random().toString(36).substring(7)}`,
              conversationId: conversation.id,
              role: latestUserMessage.role,
              content: latestUserMessage.content,
              timestamp: Date.now(),
            });
          }
          
          await db.insert(chatMessages).values({
            id: `msg_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            conversationId: conversation.id,
            role: "assistant",
            content: reply,
            timestamp: Date.now(),
          });
        } catch (saveError) {
          console.error("Error saving conversation:", saveError);
          // Don't fail the request if saving fails
        }
      }
      
      res.json({ reply });
    } catch (error) {
      console.error("Error in chat endpoint:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // GET /api/conversations/:sessionId - Get conversation history by session ID
  app.get("/api/conversations/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      
      const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.sessionId, sessionId));
      
      if (!conversation) {
        return res.json({ messages: [] });
      }
      
      const messages = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.conversationId, conversation.id))
        .orderBy(asc(chatMessages.timestamp));
      
      res.json({ messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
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

  // POST /api/analytics/link-click - Track link click
  app.post("/api/analytics/link-click", async (req, res) => {
    try {
      const { linkId } = req.body;
      
      if (!linkId || typeof linkId !== "number") {
        return res.status(400).json({ error: "Link ID is required" });
      }

      const referrer = req.get("referer") || req.get("referrer") || null;
      const userAgent = req.get("user-agent") || null;

      await db.insert(linkClicks).values({
        linkId,
        referrer,
        userAgent,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking link click:", error);
      res.status(500).json({ error: "Failed to track click" });
    }
  });

  // GET /api/analytics/link-clicks - Get link click analytics
  app.get("/api/analytics/link-clicks", async (req, res) => {
    try {
      const clicks = await db.select().from(linkClicks).orderBy(desc(linkClicks.clickedAt));
      res.json(clicks);
    } catch (error) {
      console.error("Error fetching link clicks:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // GET /api/analytics/chat-stats - Get chat interaction statistics
  app.get("/api/analytics/chat-stats", async (req, res) => {
    try {
      const conversations = await db.select().from(chatConversations);
      const messages = await db.select().from(chatMessages).orderBy(desc(chatMessages.timestamp));
      
      res.json({
        totalConversations: conversations.length,
        totalMessages: messages.length,
        conversations,
        messages, // Include full message list with timestamps
      });
    } catch (error) {
      console.error("Error fetching chat stats:", error);
      res.status(500).json({ error: "Failed to fetch chat statistics" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
