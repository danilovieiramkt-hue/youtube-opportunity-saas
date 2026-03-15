import { pgTable, serial, text, integer, jsonb, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  videoId: varchar("video_id").notNull(),
  videoTitle: text("video_title").notNull(),
  channelName: varchar("channel_name").notNull(),
  viewCount: integer("view_count").notNull().default(0),
  likeCount: integer("like_count").notNull().default(0),
  commentCount: integer("comment_count").notNull().default(0),
  publishedAt: varchar("published_at").notNull(),
  description: text("description").notNull().default(""),
  thumbnailUrl: text("thumbnail_url").notNull().default(""),
  potentialScore: jsonb("potential_score").notNull(),
  validationScore: jsonb("validation_score").notNull().default({}),
  copyTriggers: jsonb("copy_triggers").notNull().default([]),
  productIdeas: jsonb("product_ideas").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, createdAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
