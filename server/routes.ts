import type { Express } from "express";
import { createServer, type Server } from "http";
import { readFile } from "fs/promises";
import { join } from "path";
import { z } from "zod";
import { linkSchema } from "@shared/schema";
import { getChatResponse } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/links - Fetch all links from links.json
  app.get("/api/links", async (req, res) => {
    try {
      const linksPath = join(process.cwd(), "links.json");
      const linksData = await readFile(linksPath, "utf-8");
      const links = JSON.parse(linksData);
      
      // Validate links against schema
      const validatedLinks = z.array(linkSchema).parse(links);
      
      res.json(validatedLinks);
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

  const httpServer = createServer(app);

  return httpServer;
}
