import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "@shared/schema";
import { db } from "./db";
import { customContext } from "@shared/schema";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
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
    
    // Convert our chat messages to Anthropic format
    const anthropicMessages: Array<{ role: "user" | "assistant"; content: string }> = 
      conversationHistory.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content
      }));

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 500,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    const content = response.content[0];
    
    if (content.type === "text") {
      const text = content.text.trim();
      // If content is empty or only whitespace, return a fallback message
      if (!text) {
        return "I'm sorry, I couldn't generate a response.";
      }
      return text;
    }
    
    return "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Anthropic API error:", error);
    throw new Error("Failed to get AI response");
  }
}
