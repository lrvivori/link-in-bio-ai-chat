import { type Link } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface LinkCardProps {
  link: Link;
  index: number;
}

export function LinkCard({ link, index }: LinkCardProps) {
  const handleClick = async () => {
    try {
      // Track link click analytics
      await apiRequest("POST", "/api/analytics/link-click", {
        linkId: link.id,
      });
    } catch (error) {
      // Silently fail - don't block navigation
      console.error("Failed to track click:", error);
    }
  };

  return (
    <a 
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="block transition-all duration-200 ease-out hover:scale-[1.02]"
      data-testid={`link-card-${index}`}
    >
      <Card className="py-5 px-6 shadow-sm hover:shadow-lg border-2 rounded-2xl cursor-pointer hover-elevate active-elevate-2">
        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-medium text-foreground" data-testid={`text-link-label-${index}`}>
            {link.label}
          </span>
          <ExternalLink className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        </div>
      </Card>
    </a>
  );
}
