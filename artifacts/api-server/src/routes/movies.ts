import { Router } from "express";
import { db, moviesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  ListMoviesQueryParams,
  AddMovieBody,
  GetMovieParams,
  UpdateMovieParams,
  UpdateMovieBody,
  DeleteMovieParams,
  ToggleWatchedParams,
  ToggleWatchedBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/movies/stats", async (req, res) => {
  const rows = await db.select().from(moviesTable);
  const total = rows.length;
  const watched = rows.filter((m) => m.watched).length;
  const unwatched = total - watched;
  const rated = rows.filter((m) => m.rating !== null && m.rating !== undefined);
  const averageRating =
    rated.length > 0
      ? rated.reduce((sum, m) => sum + (m.rating ?? 0), 0) / rated.length
      : null;

  const genreMap: Record<string, number> = {};
  for (const m of rows) {
    const g = m.genre ?? "Unknown";
    genreMap[g] = (genreMap[g] ?? 0) + 1;
  }
  const byGenre = Object.entries(genreMap).map(([genre, count]) => ({ genre, count }));

  res.json({ total, watched, unwatched, averageRating, byGenre });
});

router.get("/movies/genres", async (req, res) => {
  const rows = await db
    .selectDistinct({ genre: moviesTable.genre })
    .from(moviesTable)
    .where(sql`${moviesTable.genre} is not null`);
  res.json(rows.map((r) => r.genre).filter(Boolean));
});

router.get("/movies/recent", async (req, res) => {
  const rows = await db
    .select()
    .from(moviesTable)
    .where(eq(moviesTable.watched, true))
    .orderBy(desc(moviesTable.watchedAt))
    .limit(10);
  res.json(rows.map(toApiMovie));
});

router.get("/movies", async (req, res) => {
  const parsed = ListMoviesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { status, genre } = parsed.data;

  let query = db.select().from(moviesTable).$dynamic();

  const conditions = [];
  if (status === "watched") {
    conditions.push(eq(moviesTable.watched, true));
  } else if (status === "unwatched") {
    conditions.push(eq(moviesTable.watched, false));
  }
  if (genre) {
    conditions.push(eq(moviesTable.genre, genre));
  }

  if (conditions.length > 0) {
    const { and } = await import("drizzle-orm");
    query = query.where(and(...conditions));
  }

  const rows = await query.orderBy(desc(moviesTable.createdAt));
  res.json(rows.map(toApiMovie));
});

router.post("/movies", async (req, res) => {
  const parsed = AddMovieBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const { title, year, genre, director, posterUrl, rating, notes, watched } = parsed.data;
  const [row] = await db
    .insert(moviesTable)
    .values({
      title,
      year: year ?? null,
      genre: genre ?? null,
      director: director ?? null,
      posterUrl: posterUrl ?? null,
      rating: rating ?? null,
      notes: notes ?? null,
      watched: watched ?? false,
      watchedAt: watched ? new Date() : null,
    })
    .returning();
  res.status(201).json(toApiMovie(row));
});

router.get("/movies/:id", async (req, res) => {
  const parsed = GetMovieParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(moviesTable).where(eq(moviesTable.id, parsed.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApiMovie(row));
});

router.patch("/movies/:id/watch", async (req, res) => {
  const paramsParsed = ToggleWatchedParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = ToggleWatchedBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { id } = paramsParsed.data;
  const { watched } = bodyParsed.data;
  const [row] = await db
    .update(moviesTable)
    .set({ watched, watchedAt: watched ? new Date() : null })
    .where(eq(moviesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApiMovie(row));
});

router.patch("/movies/:id", async (req, res) => {
  const paramsParsed = UpdateMovieParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateMovieBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { id } = paramsParsed.data;
  const updates = bodyParsed.data;
  const [row] = await db
    .update(moviesTable)
    .set(updates)
    .where(eq(moviesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApiMovie(row));
});

router.delete("/movies/:id", async (req, res) => {
  const parsed = DeleteMovieParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(moviesTable).where(eq(moviesTable.id, parsed.data.id));
  res.status(204).send();
});

function toApiMovie(m: typeof moviesTable.$inferSelect) {
  return {
    id: m.id,
    title: m.title,
    year: m.year ?? null,
    genre: m.genre ?? null,
    director: m.director ?? null,
    posterUrl: m.posterUrl ?? null,
    rating: m.rating ?? null,
    notes: m.notes ?? null,
    watched: m.watched,
    watchedAt: m.watchedAt?.toISOString() ?? null,
    createdAt: m.createdAt.toISOString(),
  };
}

export default router;
