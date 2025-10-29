import { type ChatMessage } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";

interface ChatMessageBubbleProps {
  message: ChatMessage;
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const isUser = message.role === "user";
  const time = new Date(message.timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <div
      className={cn(
        "flex gap-3 items-start",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
      data-testid={`chat-message-${message.role}`}
    >
      {/* Avatar Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser 
            ? "bg-primary text-primary-foreground" 
            : "bg-muted text-muted-foreground"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "flex flex-col gap-1 max-w-[85%]",
          isUser ? "items-end" : "items-start"
        )}
      >
        <div
          className={cn(
            "py-3 px-4 break-words",
            isUser
              ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
              : "bg-muted text-muted-foreground rounded-2xl rounded-tl-sm"
          )}
          data-testid={`text-message-content-${message.role}`}
        >
          {message.content}
        </div>
        <span className="text-xs text-muted-foreground px-1" data-testid={`text-message-time-${message.role}`}>
          {time}
        </span>
      </div>
    </div>
  );
}
