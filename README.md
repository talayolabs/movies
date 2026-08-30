# movies

Pick three well-known films. An LLM fuses their plots and visual signatures into one original scene, then the scene is rendered as a 30 second mashup — using a video model fast enough that playback starts before generation finishes.

Live: https://movies.talayolabs.com

## How it works

1. **Catalogue** — 20 blockbusters and classics, each with a condensed synopsis and a visual-signature note (`src/movies.ts`). The notes, not raw scripts, are what the LLM is fed: they are already written as prompt material.
2. **Screenplay** — `fal-ai/any-llm` fuses the three picks into a shot list: an invented title, a logline, a shared *style bible* blending all three looks, and one self-contained video prompt per shot (`src/screenplay.ts`).
3. **Render** — every shot goes to `minimax/h3-max/text-to-video` on fal concurrently. H3 Max renders 15s in roughly 9–16s, so shot 1 is playable while shot 2 is still on the GPU (`src/jobs.ts`).
4. **Stream** — the browser subscribes to `/api/mashups/:id/events` (SSE) and starts playing shot 1 the moment its URL arrives, double-buffering the next shot into a second `<video>` so the mashup plays as one continuous 30s scene. The plot beat for the current shot is displayed alongside.

30 seconds = `SHOT_COUNT` × `SHOT_SECONDS` (default 2 × 15s, the model's maximum per request).

## API

| Endpoint | Purpose |
| --- | --- |
| `GET /api/movies` | the 20 selectable films |
| `GET /api/config` | shot layout, model ids, whether `FAL_KEY` is set |
| `POST /api/mashups` | `{ movieIds: [3 ids] }` → `{ jobId }` |
| `GET /api/mashups/:id/events` | SSE: `phase`, `screenplay`, `shot`, `error` |
| `GET /healthz` | container health |

## Local development

```bash
npm install
cp .env.example .env   # add your fal.ai key
npm run dev            # http://localhost:3000
```

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Configuration

`FAL_KEY` is the only required variable — it covers both the LLM and the video model. See `.env.example` for the optional overrides (`VIDEO_MODEL`, `VIDEO_RESOLUTION`, `SHOT_COUNT`, `SHOT_SECONDS`, `LLM_MODEL`).

## Cost

At fal launch pricing, 768p is $0.04/second of video, so a 30 second mashup is about $1.20 (480p is $0.025/second). Set `VIDEO_RESOLUTION=480P` to halve it.

## Deployment

Docker image built from `Dockerfile`, deployed on Coolify to `movies.talayolabs.com` with `FAL_KEY` set as an application environment variable.
