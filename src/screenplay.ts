import { runSync } from "./fal.js";
import type { Movie } from "./movies.js";

export interface Shot {
  /** Beat of the mashup plot shown to the viewer while the shot renders. */
  beat: string;
  /** Prompt handed to the video model, aesthetic instructions included. */
  prompt: string;
  durationSeconds: number;
}

export interface Screenplay {
  title: string;
  logline: string;
  /** Shared visual signature blended from the three picks. */
  styleBible: string;
  shots: Shot[];
}

const LLM_MODEL = process.env.LLM_MODEL ?? "google/gemini-2.5-flash";

function systemPrompt(movies: Movie[], shotCount: number, shotSeconds: number): string {
  const sources = movies
    .map(
      (m, i) => `SOURCE ${i + 1}: ${m.title} (${m.year}, dir. ${m.director})
plot: ${m.synopsis}
visual signature: ${m.aesthetic}`,
    )
    .join("\n\n");

  return `You are a title-sequence director. Fuse the three source films below into ONE original ${shotCount * shotSeconds}-second mashup scene. Do not adapt one film and garnish it with the others: the premise, the setting and the threat must each pull from a different source, and the look must blend all three at once.

${sources}

Write exactly ${shotCount} consecutive shots of ${shotSeconds} seconds each that read as one continuous scene with a single set of characters, escalating across the shots.

Rules for every "prompt" field:
- Self-contained: the video model sees one shot at a time with no memory. Restate the characters by physical description (never by name), the location, and the full visual signature in each prompt.
- Describe only what a camera sees in ${shotSeconds} seconds: one continuous action, one camera move.
- End each prompt with the shared visual signature sentence so all shots grade and cut together.
- Never name the source films, their characters, actors or franchises, and do not reproduce trademarked designs. Describe generic archetypes and looks instead.
- No on-screen text, subtitles, logos or credits.

Reply with JSON only, no markdown fence:
{
  "title": "invented mashup title, max 6 words",
  "logline": "one sentence, max 40 words",
  "styleBible": "one sentence blending the three visual signatures into a single grade, lensing and texture instruction",
  "shots": [
    { "beat": "1-2 sentences of the mashup plot happening in this shot, written for the audience to read", "prompt": "the video model prompt, 60-110 words" }
  ]
}`;
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error(`LLM did not return JSON: ${raw.slice(0, 200)}`);
  return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
}

interface RawScreenplay {
  title?: unknown;
  logline?: unknown;
  styleBible?: unknown;
  shots?: unknown;
}

export async function writeScreenplay(
  movies: Movie[],
  shotCount: number,
  shotSeconds: number,
): Promise<Screenplay> {
  const result = await runSync("fal-ai/any-llm", {
    model: LLM_MODEL,
    prompt: systemPrompt(movies, shotCount, shotSeconds),
    priority: "latency",
  });

  const output = typeof result.output === "string" ? result.output : "";
  const parsed = extractJson(output) as RawScreenplay;
  const shots = Array.isArray(parsed.shots) ? parsed.shots : [];
  if (shots.length === 0) throw new Error("LLM returned no shots");

  const titles = movies.map((m) => m.title).join(" x ");
  return {
    title: typeof parsed.title === "string" && parsed.title ? parsed.title : titles,
    logline: typeof parsed.logline === "string" ? parsed.logline : "",
    styleBible: typeof parsed.styleBible === "string" ? parsed.styleBible : "",
    shots: shots.slice(0, shotCount).map((shot, i) => {
      const s = shot as { beat?: unknown; prompt?: unknown };
      const prompt = typeof s.prompt === "string" ? s.prompt : "";
      if (!prompt) throw new Error(`LLM returned an empty prompt for shot ${i + 1}`);
      return {
        beat: typeof s.beat === "string" ? s.beat : "",
        prompt,
        durationSeconds: shotSeconds,
      };
    }),
  };
}
