const FAL_QUEUE = "https://queue.fal.run";
const FAL_SYNC = "https://fal.run";

export class FalError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "FalError";
  }
}

function apiKey(): string {
  const key = process.env.FAL_KEY;
  if (!key) throw new FalError("FAL_KEY is not configured");
  return key;
}

async function request(url: string, init: RequestInit = {}): Promise<unknown> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Key ${apiKey()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new FalError(`fal ${res.status} on ${url}: ${text.slice(0, 500)}`, res.status);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new FalError(`fal returned non-JSON on ${url}: ${text.slice(0, 200)}`);
  }
}

interface QueueSubmission {
  request_id: string;
  status_url: string;
  response_url: string;
}

function asQueueSubmission(value: unknown): QueueSubmission {
  const v = value as Partial<QueueSubmission>;
  if (!v || typeof v.status_url !== "string" || typeof v.response_url !== "string") {
    throw new FalError("unexpected fal queue submission payload");
  }
  return { request_id: String(v.request_id ?? ""), status_url: v.status_url, response_url: v.response_url };
}

export interface RunOptions {
  /** Give up after this many milliseconds. */
  timeoutMs?: number;
  /** How often to poll the queue. */
  pollMs?: number;
  onStatus?: (status: string) => void;
}

/** Submit to the fal queue and poll until the request completes. */
export async function runQueued(
  model: string,
  input: Record<string, unknown>,
  options: RunOptions = {},
): Promise<Record<string, unknown>> {
  const { timeoutMs = 5 * 60_000, pollMs = 1_000, onStatus } = options;
  const submission = asQueueSubmission(
    await request(`${FAL_QUEUE}/${model}`, { method: "POST", body: JSON.stringify(input) }),
  );

  const deadline = Date.now() + timeoutMs;
  let lastStatus = "";
  while (Date.now() < deadline) {
    const status = (await request(submission.status_url)) as { status?: string };
    const current = status.status ?? "UNKNOWN";
    if (current !== lastStatus) {
      lastStatus = current;
      onStatus?.(current);
    }
    if (current === "COMPLETED") {
      return (await request(submission.response_url)) as Record<string, unknown>;
    }
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }
  throw new FalError(`fal request ${submission.request_id} timed out after ${timeoutMs}ms`);
}

/** Synchronous call, for fast endpoints such as the LLM router. */
export async function runSync(model: string, input: Record<string, unknown>): Promise<Record<string, unknown>> {
  return (await request(`${FAL_SYNC}/${model}`, {
    method: "POST",
    body: JSON.stringify(input),
  })) as Record<string, unknown>;
}
