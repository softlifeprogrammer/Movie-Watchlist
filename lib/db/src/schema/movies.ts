import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const moviesTable = pgTable("movies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  year: integer("year"),
  genre: text("genre"),
  director: text("director"),
  posterUrl: text("poster_url"),
  rating: integer("rating"),
  notes: text("notes"),
  watched: boolean("watched").notNull().default(false),
  watchedAt: timestamp("watched_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMovieSchema = createInsertSchema(moviesTable).omit({ id: true, createdAt: true });
export type InsertMovie = z.infer<typeof insertMovieSchema>;
export type Movie = typeof moviesTable.$inferSelect;
