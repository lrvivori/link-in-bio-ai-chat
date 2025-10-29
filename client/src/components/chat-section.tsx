import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { type ChatMessage as DBChatMessage } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendHorizontal, Sparkles, Bot } from "lucide-react";
import { ChatMessageBubble } from "@/components/chat-message";
import { TypingIndicator } from "@/components/typing-indicator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SiOpenai, SiAnthropic } from "react-icons/si";

// Frontend message type without conversationId
type ChatMessage = Omit<DBChatMessage, "conversationId">;

// AI Provider types
type AIProvider = "openai" | "anthropic";

// Generate or retrieve session ID from localStorage with provider-specific key
function getSessionId(provider: AIProvider): string {
  const storageKey = `chatSessionId_${provider}`;
  let sessionId = localStorage.getItem(storageKey);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    localStorage.setItem(storageKey, sessionId);
  }
  return sessionId;
}

// Get or set provider preference
function getStoredProvider(): AIProvider {
  const stored = localStorage.getItem("aiProvider");
  return (stored === "anthropic" || stored === "openai") ? stored : "openai";
}

function setStoredProvider(provider: AIProvider) {
  localStorage.setItem("aiProvider", provider);
}

export function ChatSection() {
  const [provider, setProvider] = useState<AIProvider>(getStoredProvider());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(getSessionId(provider));
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Handle provider change
  const handleProviderChange = (newProvider: AIProvider) => {
    setProvider(newProvider);
    setStoredProvider(newProvider);
    setSessionId(getSessionId(newProvider));
    setMessages([]); // Clear messages when switching providers
  };

  // Load previous conversation on mount
  const { data: conversationData } = useQuery({
    queryKey: ["/api/conversations", sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/conversations/${sessionId}`);
      return response.json();
    },
  });

  // Set messages from loaded conversation
  useEffect(() => {
    if (conversationData?.messages && conversationData.messages.length > 0) {
      setMessages(conversationData.messages);
    }
  }, [conversationData]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (conversationHistory: ChatMessage[]) => {
      const response = await apiRequest("POST", "/api/chat", { 
        messages: conversationHistory,
        sessionId,
        provider
      });
      const data = await response.json();
      return data;
    },
    onSuccess: (data: { reply: string }) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Chat Error",
        description: error instanceof Error ? error.message : "Failed to send message. Please try again.",
      });
      // Remove the last user message since it failed
      setMessages((prev) => prev.slice(0, -1));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    chatMutation.mutate(updatedMessages);
    setInput("");
  };

  return (
    <Card className="rounded-3xl border-2 p-6 md:p-8 shadow-sm" data-testid="section-chat">
      {/* Chat Header */}
      <div className="mb-6 pb-6 border-b">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold" data-testid="text-chat-title">
              Ask me anything
            </h2>
          </div>
          
          {/* AI Provider Toggle */}
          <div className="flex items-center gap-2">
            <Button
              variant={provider === "openai" ? "default" : "outline"}
              size="sm"
              onClick={() => handleProviderChange("openai")}
              className="gap-2"
              data-testid="button-provider-openai"
            >
              <SiOpenai className="w-4 h-4" />
              <span>OpenAI</span>
            </Button>
            <Button
              variant={provider === "anthropic" ? "default" : "outline"}
              size="sm"
              onClick={() => handleProviderChange("anthropic")}
              className="gap-2"
              data-testid="button-provider-anthropic"
            >
              <SiAnthropic className="w-4 h-4" />
              <span>Claude</span>
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-chat-subtitle">
          Chat with AI to learn more about me, my links, or anything else you'd like to know.
        </p>
      </div>

      {/* Messages Display */}
      <div className="max-h-96 overflow-y-auto mb-6 space-y-4" data-testid="chat-messages-container">
        {messages.length === 0 && (
          <div className="text-center py-12 text-muted-foreground" data-testid="text-no-messages">
            <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">Start a conversation to get to know me better!</p>
          </div>
        )}
        
        {messages.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}
        
        {chatMutation.isPending && <TypingIndicator />}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="relative">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="pr-12 py-3 px-5 rounded-full border-2 text-base focus-visible:ring-2 focus-visible:ring-offset-2"
          disabled={chatMutation.isPending}
          data-testid="input-chat-message"
        />
        <Button
          type="submit"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full"
          disabled={!input.trim() || chatMutation.isPending}
          data-testid="button-send-message"
        >
          <SendHorizontal className="w-4 h-4" />
        </Button>
      </form>
    </Card>
  );
}
