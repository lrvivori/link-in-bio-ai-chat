import { z } from "zod";

export const linkSchema = z.object({
  label: z.string(),
  url: z.string().url(),
});

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.number(),
});

export const insertChatMessageSchema = chatMessageSchema.omit({ 
  id: true, 
  timestamp: true 
});

export type Link = z.infer<typeof linkSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
