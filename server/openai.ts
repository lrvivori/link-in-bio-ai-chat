import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Based on blueprint: javascript_openai_ai_integrations
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export async function getChatResponse(userMessage: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are a friendly AI assistant representing the owner of this link-in-bio page. You can answer questions about the links, provide information, and have helpful conversations. Keep your responses concise and friendly."
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to get AI response");
  }
}
