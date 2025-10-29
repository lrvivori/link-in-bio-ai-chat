import OpenAI from "openai";
import type { ChatMessage } from "@shared/schema";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Based on blueprint: javascript_openai_ai_integrations
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export async function getChatResponse(conversationHistory: ChatMessage[]): Promise<string> {
  try {
    // Convert our chat messages to OpenAI format
    const openaiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      {
        role: "system",
        content: "You are a friendly AI assistant representing the owner of this link-in-bio page. You can answer questions about the links (Wellness, Investing, AI Builds, and Book), provide information, and have helpful conversations. Keep your responses concise and friendly."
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
