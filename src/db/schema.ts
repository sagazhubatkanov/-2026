import { pgTable, serial, integer, boolean, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const progress = pgTable("progress", {
  id: serial("id").primaryKey(),
  questionId: text("question_id").notNull().unique(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  notes: text("notes").default("").notNull(),
  selfTestScore: integer("self_test_score"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  questionId: text("question_id").notNull(),
  photoUrl: text("photo_url").notNull(),
  caption: text("caption").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const scholars = pgTable("scholars", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  birthYear: integer("birth_year"),
  deathYear: integer("death_year"),
  bio: text("bio").notNull(),
  mainWorks: jsonb("main_works").default([]),
  researchAreas: text("research_areas").array(),
  imageUrl: text("image_url"),
});
