import OpenAI from "openai";
import type { ChatMessage } from "@shared/schema";
import { db } from "./db";
import { customContext } from "@shared/schema";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Based on blueprint: javascript_openai_ai_integrations
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

async function buildSystemPrompt(): Promise<string> {
  // Fetch all custom context from database
  const contextEntries = await db.select().from(customContext);
  
  // Build base prompt
  let systemPrompt = "You are a friendly AI assistant representing the owner of this link-in-bio page. ";
  
  if (contextEntries.length > 0) {
    systemPrompt += "Here's information about the page owner:\n\n";
    contextEntries.forEach(entry => {
      systemPrompt += `${entry.key}: ${entry.value}\n`;
    });
    systemPrompt += "\n";
  }
  
  systemPrompt += "Use this information to answer questions about the owner and their links. Keep your responses concise and friendly.";
  
  return systemPrompt;
}

export async function getChatResponse(conversationHistory: ChatMessage[]): Promise<string> {
  try {
    // Build system prompt with custom context
    const systemPrompt = await buildSystemPrompt();
    
    // Convert our chat messages to OpenAI format
    const openaiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      {
        role: "system",
        content: systemPrompt
      },
      ...conversationHistory.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content
      }))
    ];

    const response = await openai.chat.completions.create({
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      model: "gpt-5-mini",
      messages: openaiMessages,
      max_completion_tokens: 500,
    });

    const content = response.choices[0]?.message?.content?.trim() || "";
    
    // If content is empty or only whitespace, return a fallback message
    if (!content) {
      return "I'm sorry, I couldn't generate a response.";
    }
    
    return content;
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to get AI response");
  }
}
