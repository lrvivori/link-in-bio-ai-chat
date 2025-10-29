import { z } from "zod";
import { pgTable, text, serial, timestamp, integer, boolean, bigint } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

// Links table - stores all bio links
export const links = pgTable("links", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  url: text("url").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Custom context for AI responses
export const customContext = pgTable("custom_context", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Chat conversations - groups of messages
export const chatConversations = pgTable("chat_conversations", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  provider: text("provider").notNull().default("openai"), // openai or anthropic
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Chat messages - individual messages in conversations
export const chatMessages = pgTable("chat_messages", {
  id: text("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  timestamp: bigint("timestamp", { mode: "number" }).notNull(),
});

// Link clicks analytics
export const linkClicks = pgTable("link_clicks", {
  id: serial("id").primaryKey(),
  linkId: integer("link_id").notNull().references(() => links.id, { onDelete: "cascade" }),
  clickedAt: timestamp("clicked_at").notNull().defaultNow(),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
});

// Profile settings including theme customization
export const profileSettings = pgTable("profile_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Admin users for authentication
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const linksRelations = relations(links, ({ many }) => ({
  clicks: many(linkClicks),
}));

export const chatConversationsRelations = relations(chatConversations, ({ many }) => ({
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  conversation: one(chatConversations, {
    fields: [chatMessages.conversationId],
    references: [chatConversations.id],
  }),
}));

export const linkClicksRelations = relations(linkClicks, ({ one }) => ({
  link: one(links, {
    fields: [linkClicks.linkId],
    references: [links.id],
  }),
}));

// Zod schemas and types
export const linkSchema = createSelectSchema(links);
export const insertLinkSchema = createInsertSchema(links).omit({ id: true, createdAt: true });

export const customContextSchema = createSelectSchema(customContext);
export const insertCustomContextSchema = createInsertSchema(customContext).omit({ id: true, updatedAt: true });

export const chatConversationSchema = createSelectSchema(chatConversations);
export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  provider: z.enum(["openai", "anthropic"]).optional(), // Optional - defaults to "openai" in database
});

export const chatMessageSchema = createSelectSchema(chatMessages);
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ timestamp: true });

export const linkClickSchema = createSelectSchema(linkClicks);
export const insertLinkClickSchema = createInsertSchema(linkClicks).omit({ id: true, clickedAt: true });

export const profileSettingsSchema = createSelectSchema(profileSettings);
export const insertProfileSettingsSchema = createInsertSchema(profileSettings).omit({ id: true, updatedAt: true });

export const adminUserSchema = createSelectSchema(adminUsers);
export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true, createdAt: true });

// Export types
export type Link = z.infer<typeof linkSchema>;
export type InsertLink = z.infer<typeof insertLinkSchema>;

export type CustomContext = z.infer<typeof customContextSchema>;
export type InsertCustomContext = z.infer<typeof insertCustomContextSchema>;

export type ChatConversation = z.infer<typeof chatConversationSchema>;
export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type LinkClick = z.infer<typeof linkClickSchema>;
export type InsertLinkClick = z.infer<typeof insertLinkClickSchema>;

export type ProfileSettings = z.infer<typeof profileSettingsSchema>;
export type InsertProfileSettings = z.infer<typeof insertProfileSettingsSchema>;

export type AdminUser = z.infer<typeof adminUserSchema>;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
