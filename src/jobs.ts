import { randomUUID } from "node:crypto";
import { runQueued } from "./fal.js";
import type { Movie } from "./movies.js";
import { writeScreenplay, type Screenplay } from "./screenplay.js";

export const VIDEO_MODEL = process.env.VIDEO_MODEL ?? "minimax/h3-max/text-to-video";
export const SHOT_SECONDS = Number(process.env.SHOT_SECONDS ?? 15);
export const SHOT_COUNT = Number(process.env.SHOT_COUNT ?? 2);
export const RESOLUTION = process.env.VIDEO_RESOLUTION ?? "768P";
export const ASPECT_RATIO = process.env.VIDEO_ASPECT_RATIO ?? "16:9";

export type JobEvent =
  | { type: "phase"; phase: "writing" | "rendering" | "done" | "failed"; message: string }
  | { type: "screenplay"; screenplay: Screenplay; movies: { title: string; year: number }[] }
  | { type: "shot"; index: number; status: "queued" | "rendering" | "ready"; url?: string; renderMs?: number }
  | { type: "error"; message: string };

type Listener = (event: JobEvent) => void;

interface Job {
  id: string;
  createdAt: number;
  events: JobEvent[];
  listeners: Set<Listener>;
  finished: boolean;
}

const jobs = new Map<string, Job>();
const JOB_TTL_MS = 30 * 60_000;

function emit(job: Job, event: JobEvent): void {
  job.events.push(event);
  for (const listener of job.listeners) listener(event);
}

function sweep(): void {
  const cutoff = Date.now() - JOB_TTL_MS;
  for (const [id, job] of jobs) {
    if (job.createdAt < cutoff && job.listeners.size === 0) jobs.delete(id);
  }
}

function videoUrl(result: Record<string, unknown>): string {
  const video = result.video as { url?: unknown } | undefined;
  if (!video || typeof video.url !== "string") {
    throw new Error("video model returned no url");
  }
  return video.url;
}

async function renderShot(job: Job, index: number, prompt: string): Promise<void> {
  const startedAt = Date.now();
  emit(job, { type: "shot", index, status: "queued" });
  const result = await runQueued(
    VIDEO_MODEL,
    {
      prompt,
      duration: SHOT_SECONDS,
      resolution: RESOLUTION,
      aspect_ratio: ASPECT_RATIO,
      prompt_expansion_mode: "balanced",
    },
    {
      onStatus: (status) => {
        if (status === "IN_PROGRESS") emit(job, { type: "shot", index, status: "rendering" });
      },
    },
  );
  emit(job, {
    type: "shot",
    index,
    status: "ready",
    url: videoUrl(result),
    renderMs: Date.now() - startedAt,
  });
}

async function run(job: Job, movies: Movie[]): Promise<void> {
  try {
    emit(job, { type: "phase", phase: "writing", message: "Fusing the three plots into one scene" });
    const screenplay = await writeScreenplay(movies, SHOT_COUNT, SHOT_SECONDS);
    emit(job, {
      type: "screenplay",
      screenplay,
      movies: movies.map((m) => ({ title: m.title, year: m.year })),
    });

    emit(job, {
      type: "phase",
      phase: "rendering",
      message: `Rendering ${screenplay.shots.length} shots of ${SHOT_SECONDS}s`,
    });

    // All shots render concurrently: shot 1 lands while the rest are still on the
    // GPU, so playback starts before the mashup finishes generating.
    await Promise.all(screenplay.shots.map((shot, i) => renderShot(job, i, shot.prompt)));
    emit(job, { type: "phase", phase: "done", message: "Mashup complete" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    emit(job, { type: "error", message });
    emit(job, { type: "phase", phase: "failed", message });
  } finally {
    job.finished = true;
  }
}

export function startJob(movies: Movie[]): string {
  sweep();
  const job: Job = {
    id: randomUUID(),
    createdAt: Date.now(),
    events: [],
    listeners: new Set(),
    finished: false,
  };
  jobs.set(job.id, job);
  void run(job, movies);
  return job.id;
}

export interface Subscription {
  replay: JobEvent[];
  finished: boolean;
  unsubscribe: () => void;
}

export function subscribe(jobId: string, listener: Listener): Subscription | undefined {
  const job = jobs.get(jobId);
  if (!job) return undefined;
  job.listeners.add(listener);
  return {
    replay: [...job.events],
    finished: job.finished,
    unsubscribe: () => job.listeners.delete(listener),
  };
}

export function isFinished(jobId: string): boolean {
  return jobs.get(jobId)?.finished ?? false;
}
