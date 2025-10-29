import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Activity, MessageSquare, MousePointerClick, TrendingUp, ArrowLeft, Calendar } from "lucide-react";
import { format, subDays, startOfDay, isAfter, isBefore } from "date-fns";
import { Link } from "wouter";

interface LinkClick {
  id: number;
  linkId: number;
  clickedAt: string;
  referrer: string | null;
  userAgent: string | null;
}

interface ChatMessage {
  id: string;
  conversationId: number;
  role: string;
  content: string;
  timestamp: number; // Unix timestamp in milliseconds
}

interface ChatConversation {
  id: number;
  sessionId: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

interface ChatStats {
  totalConversations: number;
  totalMessages: number;
  conversations: ChatConversation[];
  messages: ChatMessage[];
}

interface Link {
  id: number;
  label: string;
  url: string;
}

type DateRangePreset = "7d" | "30d" | "90d" | "all";

export default function Analytics() {
  const [dateRange, setDateRange] = useState<DateRangePreset>("7d");

  const { data: clicks = [], isLoading: clicksLoading } = useQuery<LinkClick[]>({
    queryKey: ["/api/analytics/link-clicks"],
  });

  const { data: chatStats, isLoading: chatLoading } = useQuery<ChatStats>({
    queryKey: ["/api/analytics/chat-stats"],
  });

  const { data: links = [] } = useQuery<Link[]>({
    queryKey: ["/api/links"],
  });

  // Calculate date range boundaries
  const getDateRangeBoundary = (preset: DateRangePreset): Date | null => {
    const now = new Date();
    switch (preset) {
      case "7d":
        return subDays(now, 7);
      case "30d":
        return subDays(now, 30);
      case "90d":
        return subDays(now, 90);
      case "all":
        return null; // No boundary for all time
      default:
        return subDays(now, 7);
    }
  };

  const dateRangeBoundary = getDateRangeBoundary(dateRange);

  // Filter data by date range (include boundary with >=)
  const filteredClicks = dateRangeBoundary
    ? clicks.filter((click) => new Date(click.clickedAt) >= dateRangeBoundary)
    : clicks;

  const filteredConversations = dateRangeBoundary && chatStats
    ? chatStats.conversations.filter((conv) => new Date(conv.createdAt) >= dateRangeBoundary)
    : chatStats?.conversations || [];

  const filteredMessages = dateRangeBoundary && chatStats
    ? chatStats.messages.filter((msg) => new Date(msg.timestamp) >= dateRangeBoundary)
    : chatStats?.messages || [];

  // Process link clicks by link (filtered)
  const clicksByLink = links.map((link) => ({
    name: link.label,
    clicks: filteredClicks.filter((click) => click.linkId === link.id).length,
  }));

  // Process clicks over time based on selected range
  const getDaysInRange = (preset: DateRangePreset): number => {
    switch (preset) {
      case "7d": return 7;
      case "30d": return 30;
      case "90d": return 90;
      case "all": return 30; // Show last 30 days for "all time" view
      default: return 7;
    }
  };

  const daysToShow = getDaysInRange(dateRange);
  const clicksOverTime = Array.from({ length: daysToShow }, (_, i) => {
    const date = startOfDay(subDays(new Date(), daysToShow - 1 - i));
    return {
      date: format(date, daysToShow > 30 ? "MMM dd" : "MMM dd"),
      clicks: filteredClicks.filter((click) => {
        const clickDate = startOfDay(new Date(click.clickedAt));
        return clickDate.getTime() === date.getTime();
      }).length,
    };
  });

  const COLORS = ["hsl(var(--primary))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

  if (clicksLoading || chatLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold mb-2" data-testid="text-analytics-title">Analytics Dashboard</h1>
              <p className="text-muted-foreground">Track your link performance and chat engagement</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select value={dateRange} onValueChange={(value) => setDateRange(value as DateRangePreset)}>
              <SelectTrigger className="w-[180px]" data-testid="select-date-range">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-clicks">{filteredClicks.length}</div>
              <p className="text-xs text-muted-foreground">
                {dateRange === "all" ? "All time" : `Last ${getDaysInRange(dateRange)} days`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversations</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-conversations">
                {filteredConversations.length}
              </div>
              <p className="text-xs text-muted-foreground">
                {dateRange === "all" ? "All time" : `Last ${getDaysInRange(dateRange)} days`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-messages">
                {filteredMessages.length}
              </div>
              <p className="text-xs text-muted-foreground">
                {dateRange === "all" ? "All time" : `Last ${getDaysInRange(dateRange)} days`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-engagement-rate">
                {filteredConversations.length > 0
                  ? (filteredMessages.length / filteredConversations.length).toFixed(1)
                  : "0"}
              </div>
              <p className="text-xs text-muted-foreground">Avg messages per chat</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Clicks Over Time */}
          <Card>
            <CardHeader>
              <CardTitle>Clicks Over Time</CardTitle>
              <CardDescription>
                {dateRange === "all"
                  ? "Link clicks over time"
                  : `Link clicks in the last ${getDaysInRange(dateRange)} days`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={clicksOverTime}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey="clicks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Clicks by Link */}
          <Card>
            <CardHeader>
              <CardTitle>Clicks by Link</CardTitle>
              <CardDescription>Distribution of clicks across links</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={clicksByLink}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, clicks }) => clicks > 0 ? `${name}: ${clicks}` : ""}
                    outerRadius={100}
                    fill="hsl(var(--primary))"
                    dataKey="clicks"
                  >
                    {clicksByLink.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Clicks Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Clicks</CardTitle>
            <CardDescription>
              {dateRange === "all"
                ? "Last 10 link clicks (all time)"
                : `Last 10 link clicks (${getDaysInRange(dateRange)} days)`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredClicks.slice(0, 10).map((click, index) => {
                const link = links.find((l) => l.id === click.linkId);
                return (
                  <div
                    key={click.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                    data-testid={`click-record-${index}`}
                  >
                    <div>
                      <p className="font-medium">{link?.label || "Unknown Link"}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(click.clickedAt), "MMM dd, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {click.referrer ? new URL(click.referrer).hostname : "Direct"}
                    </div>
                  </div>
                );
              })}
              {clicks.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No clicks recorded yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
