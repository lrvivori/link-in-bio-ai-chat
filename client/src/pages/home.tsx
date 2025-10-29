import { useQuery } from "@tanstack/react-query";
import { type Link } from "@shared/schema";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LinkCard } from "@/components/link-card";
import { ChatSection } from "@/components/chat-section";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, RefreshCw, BarChart3 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { Link as WouterLink } from "wouter";

export default function Home() {
  const { data: links, isLoading, isError, error } = useQuery<Link[]>({
    queryKey: ["/api/links"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-page" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6" data-testid="error-state">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Failed to load links</h2>
          <p className="text-muted-foreground mb-4">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
        </div>
        <Button
          onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/links"] })}
          data-testid="button-retry"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Analytics Button - Fixed in top right */}
      <WouterLink href="/analytics">
        <Button
          variant="outline"
          size="sm"
          className="fixed top-4 right-4 z-50 shadow-lg"
          data-testid="button-analytics"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Analytics
        </Button>
      </WouterLink>

      <main className="max-w-2xl mx-auto px-6 md:px-8 py-12 md:py-16">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <Avatar className="w-[120px] h-[120px] shadow-md mb-6" data-testid="avatar-profile">
            <AvatarFallback className="text-3xl font-semibold bg-gradient-to-br from-primary/20 to-primary/10 text-primary">
              ME
            </AvatarFallback>
          </Avatar>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4" data-testid="text-name">
            Your Name Here
          </h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-lg" data-testid="text-bio">
            Welcome to my link hub. Explore my curated resources or chat with AI to learn more about me and what I do.
          </p>
        </div>

        {/* Links Section */}
        <div className="flex flex-col gap-4 mb-16" data-testid="section-links">
          {links && links.length > 0 ? (
            links.map((link, index) => (
              <LinkCard key={index} link={link} index={index} />
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-no-links">
              No links available yet.
            </div>
          )}
        </div>

        {/* Chat Section */}
        <ChatSection />
      </main>
    </div>
  );
}
