import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { MOVIES, movieById, type Movie } from "./movies.js";
import {
  ASPECT_RATIO,
  RESOLUTION,
  SHOT_COUNT,
  SHOT_SECONDS,
  VIDEO_MODEL,
  startJob,
  subscribe,
  type JobEvent,
} from "./jobs.js";

const PORT = Number(process.env.PORT ?? 3000);
const PICKS_REQUIRED = 3;
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

const app = express();
app.use(express.json({ limit: "16kb" }));
app.use(express.static(publicDir, { maxAge: "1h" }));

app.get("/healthz", (_req, res) => {
  res.json({ ok: true, falConfigured: Boolean(process.env.FAL_KEY) });
});

app.get("/api/config", (_req, res) => {
  res.json({
    picksRequired: PICKS_REQUIRED,
    shotCount: SHOT_COUNT,
    shotSeconds: SHOT_SECONDS,
    totalSeconds: SHOT_COUNT * SHOT_SECONDS,
    resolution: RESOLUTION,
    aspectRatio: ASPECT_RATIO,
    videoModel: VIDEO_MODEL,
    falConfigured: Boolean(process.env.FAL_KEY),
  });
});

app.get("/api/movies", (_req, res) => {
  res.json(
    MOVIES.map((m) => ({
      id: m.id,
      title: m.title,
      year: m.year,
      director: m.director,
      synopsis: m.synopsis,
      vibe: m.vibe,
    })),
  );
});

app.post("/api/mashups", (req, res) => {
  if (!process.env.FAL_KEY) {
    res.status(503).json({ error: "FAL_KEY is not configured on the server" });
    return;
  }
  const body = req.body as { movieIds?: unknown };
  const ids = Array.isArray(body.movieIds) ? body.movieIds.filter((id): id is string => typeof id === "string") : [];
  const unique = [...new Set(ids)];
  if (unique.length !== PICKS_REQUIRED) {
    res.status(400).json({ error: `pick exactly ${PICKS_REQUIRED} movies` });
    return;
  }
  const movies: Movie[] = [];
  for (const id of unique) {
    const movie = movieById(id);
    if (!movie) {
      res.status(400).json({ error: `unknown movie: ${id}` });
      return;
    }
    movies.push(movie);
  }
  res.status(201).json({ jobId: startJob(movies) });
});

app.get("/api/mashups/:id/events", (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const send = (event: JobEvent): void => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
    if (event.type === "phase" && (event.phase === "done" || event.phase === "failed")) res.end();
  };

  const subscription = subscribe(req.params.id, send);
  if (!subscription) {
    res.write(`data: ${JSON.stringify({ type: "error", message: "unknown job" })}\n\n`);
    res.end();
    return;
  }
  for (const event of subscription.replay) send(event);

  const heartbeat = setInterval(() => res.write(": ping\n\n"), 15_000);
  const cleanup = (): void => {
    clearInterval(heartbeat);
    subscription.unsubscribe();
  };
  req.on("close", cleanup);
  res.on("close", cleanup);
});

app.listen(PORT, () => {
  console.log(`movies listening on :${PORT} (model ${VIDEO_MODEL}, ${SHOT_COUNT}x${SHOT_SECONDS}s)`);
});
